// Popup logic: read the page selection + saved CV, then generate a cover letter.

import { generateCoverLetter } from "./lib/ai.js";
import { cleanText } from "./lib/clean.js";
import { systemPrompt, userPrompt } from "./lib/prompt.js";
import { readCvFile } from "./lib/readfile.js";
import { getAll, patchSettings, setCv, takePendingJD } from "./lib/storage.js";

// Grab elements once.
const $ = (id) => document.getElementById(id);
const jdEl = $("jd");
const cvEl = $("cv");
const toneEl = $("tone");
const outputEl = $("output");
const outputWrap = $("outputWrap");
const statusEl = $("status");

let state = { settings: null, profile: null };

// --- Helpers ----------------------------------------------------------------

function setStatus(message, kind = "info") {
  if (!message) {
    statusEl.hidden = true;
    return;
  }
  statusEl.hidden = false;
  statusEl.textContent = message;
  statusEl.className = `status status--${kind}`;
}

/** Read the text the user highlighted in the active tab. */
async function readSelection() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return "";
  try {
    const [res] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => (window.getSelection()?.toString() ?? "").trim(),
    });
    return res?.result ?? "";
  } catch {
    // e.g. chrome:// pages or the web store, where scripts can't run.
    return "";
  }
}

// --- Actions ----------------------------------------------------------------

async function generate() {
  const jobDescription = jdEl.value.trim();
  const cv = cvEl.value.trim();

  if (!jobDescription) return setStatus("Add or highlight a job description first.", "error");
  if (!cv) return setStatus("Add your CV (paste, upload, or save one in Settings).", "error");
  if (!state.settings.apiKey) {
    return setStatus("No API key yet — open ⚙ Settings to add one.", "error");
  }

  setStatus("Writing your cover letter…", "info");
  $("generate").disabled = true;
  $("regenerate").disabled = true;

  try {
    const tone = toneEl.value;
    const text = await generateCoverLetter(
      state.settings,
      systemPrompt(tone),
      userPrompt({ cv, jobDescription, profile: state.profile })
    );
    outputEl.value = cleanText(text);
    outputWrap.hidden = false;
    setStatus("");
  } catch (err) {
    setStatus(`⚠️ ${err.message}`, "error");
  } finally {
    $("generate").disabled = false;
    $("regenerate").disabled = false;
  }
}

async function copyOutput() {
  try {
    await navigator.clipboard.writeText(outputEl.value);
    const btn = $("copyBtn");
    btn.textContent = "✓ Copied";
    setTimeout(() => (btn.textContent = "⧉ Copy"), 1500);
  } catch {
    setStatus("Couldn't copy — select the text and copy manually.", "error");
  }
}

async function uploadCv(file) {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  setStatus(isPdf ? "Reading your PDF…" : "Reading your file…", "info");
  try {
    cvEl.value = await readCvFile(file);
    $("cvSource").textContent = `uploaded ${file.name}`;
    setStatus("CV loaded — click “Save as default” to keep it.", "success");
    setTimeout(() => setStatus(""), 2500);
  } catch (err) {
    setStatus(`⚠️ ${err.message}`, "error");
  }
}

// --- Wire up ----------------------------------------------------------------

async function init() {
  const data = await getAll();
  state.settings = data.settings;
  state.profile = data.profile;

  cvEl.value = data.cv;
  toneEl.value = data.settings.tone;
  $("cvSource").textContent = data.cv ? "saved CV" : "none saved";

  // Prefer the live page selection; fall back to a right-click saved selection.
  const selection = (await readSelection()) || (await takePendingJD());
  if (selection) jdEl.value = selection;

  if (!data.settings.apiKey) {
    setStatus("Tip: add your API key in ⚙ Settings to start generating.", "info");
  }

  $("generate").addEventListener("click", generate);
  $("regenerate").addEventListener("click", generate);
  $("copyBtn").addEventListener("click", copyOutput);
  $("reread").addEventListener("click", async () => {
    const sel = await readSelection();
    if (sel) {
      jdEl.value = sel;
      setStatus("");
    } else {
      setStatus("No text is highlighted on the page.", "error");
    }
  });
  $("openOptions").addEventListener("click", () => chrome.runtime.openOptionsPage());
  $("uploadBtn").addEventListener("click", () => $("cvFile").click());
  $("cvFile").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) void uploadCv(file);
    e.target.value = "";
  });
  toneEl.addEventListener("change", () => patchSettings({ tone: toneEl.value }));
  $("saveCvBtn").addEventListener("click", async () => {
    await setCv(cvEl.value.trim());
    $("cvSource").textContent = "saved CV";
    setStatus("CV saved as your default.", "success");
    setTimeout(() => setStatus(""), 1500);
  });
}

init();
