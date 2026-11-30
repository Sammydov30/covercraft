// Logic for the in-page panel (the iframe opened by the floating pill).
// Like the popup, but the job description comes from the saved selection
// instead of re-reading the active tab, and Close talks to the host page.

import { generateCoverLetter } from "./lib/ai.js";
import { cleanText } from "./lib/clean.js";
import { systemPrompt, userPrompt } from "./lib/prompt.js";
import { readCvFile } from "./lib/readfile.js";
import { getAll, patchSettings, setCv, takePendingJD } from "./lib/storage.js";

const $ = (id) => document.getElementById(id);
const jdEl = $("jd");
const cvEl = $("cv");
const toneEl = $("tone");
const outputEl = $("output");
const outputWrap = $("outputWrap");
const statusEl = $("status");

let state = { settings: null, profile: null };

function setStatus(message, kind = "info") {
  if (!message) {
    statusEl.hidden = true;
    return;
  }
  statusEl.hidden = false;
  statusEl.textContent = message;
  statusEl.className = `status status--${kind}`;
}

async function generate() {
  const jobDescription = jdEl.value.trim();
  const cv = cvEl.value.trim();

  if (!jobDescription) return setStatus("No job description to work from.", "error");
  if (!cv) return setStatus("Add your CV (paste, upload, or save one in Settings).", "error");
  if (!state.settings.apiKey) {
    return setStatus("No API key yet — open ⚙ Settings to add one.", "error");
  }

  setStatus("Writing your cover letter…", "info");
  $("generate").disabled = true;
  $("regenerate").disabled = true;

  try {
    const text = await generateCoverLetter(
      state.settings,
      systemPrompt(toneEl.value),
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

function closePanel() {
  window.parent.postMessage({ type: "covercraft-close" }, "*");
}

async function init() {
  const data = await getAll();
  state.settings = data.settings;
  state.profile = data.profile;

  cvEl.value = data.cv;
  toneEl.value = data.settings.tone;
  $("cvSource").textContent = data.cv ? "saved CV" : "none saved";

  jdEl.value = await takePendingJD();

  if (!data.settings.apiKey) {
    setStatus("Add your API key in ⚙ Settings to start generating.", "info");
  }

  $("generate").addEventListener("click", generate);
  $("regenerate").addEventListener("click", generate);
  $("copyBtn").addEventListener("click", copyOutput);
  $("closePanel").addEventListener("click", closePanel);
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

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePanel();
  });
}

init();
