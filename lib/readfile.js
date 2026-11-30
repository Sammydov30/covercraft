// Reads CV text from an uploaded File.
//   .txt / .md  -> read directly as text
//   .pdf        -> extract text with pdf.js (lazily loaded; shipped in vendor/)
// Used by the options page, the toolbar popup, and the in-page panel so all
// three accept the same file types.

import { cleanText } from "./clean.js";

/** Read a CV file and return its plain text. Throws a friendly Error on failure. */
export async function readCvFile(file) {
  const name = (file.name || "").toLowerCase();
  const isPdf = file.type === "application/pdf" || name.endsWith(".pdf");
  const raw = isPdf ? await extractPdfText(file) : await readTextFile(file);
  return cleanText(raw);
}

function readTextFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? "").trim());
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsText(file);
  });
}

// Load pdf.js once, on first PDF, so the popup stays fast when no PDF is used.
let pdfjsPromise;
function loadPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import(chrome.runtime.getURL("vendor/pdf.min.mjs")).then((lib) => {
      lib.GlobalWorkerOptions.workerSrc = chrome.runtime.getURL("vendor/pdf.worker.min.mjs");
      return lib;
    });
  }
  return pdfjsPromise;
}

async function extractPdfText(file) {
  let pdfjs;
  try {
    pdfjs = await loadPdfjs();
  } catch {
    throw new Error("Couldn't load the PDF reader.");
  }

  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;

  const pages = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    const content = await page.getTextContent();

    const lines = [];
    let line = [];
    for (const item of content.items) {
      if (item.str) line.push(item.str);
      if (item.hasEOL) {
        lines.push(line.join(" ").trim());
        line = [];
      }
    }
    if (line.length) lines.push(line.join(" ").trim());
    pages.push(lines.filter(Boolean).join("\n"));
  }

  if (typeof pdf.destroy === "function") await pdf.destroy();

  const text = pages
    .join("\n\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!text) {
    throw new Error("No selectable text in this PDF — it looks like a scan/image.");
  }
  return text;
}
