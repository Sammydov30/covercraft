// Options page: load current settings into the form, and save on click.

import { readCvFile } from "./lib/readfile.js";
import { getAll, patchProfile, patchSettings, setCv } from "./lib/storage.js";

const $ = (id) => document.getElementById(id);

async function load() {
  const { settings, cv, profile } = await getAll();
  $("apiKey").value = settings.apiKey;
  $("baseUrl").value = settings.baseUrl;
  $("model").value = settings.model;
  $("tone").value = settings.tone;
  $("inlineButton").checked = settings.inlineButton !== false;
  $("name").value = profile.name;
  $("email").value = profile.email;
  $("phone").value = profile.phone;
  $("notes").value = profile.notes;
  $("cv").value = cv;
}

async function save() {
  await patchSettings({
    apiKey: $("apiKey").value.trim(),
    baseUrl: $("baseUrl").value.trim(),
    model: $("model").value.trim(),
    tone: $("tone").value,
    inlineButton: $("inlineButton").checked,
  });
  await patchProfile({
    name: $("name").value.trim(),
    email: $("email").value.trim(),
    phone: $("phone").value.trim(),
    notes: $("notes").value.trim(),
  });
  await setCv($("cv").value.trim());

  const status = $("status");
  status.hidden = false;
  status.textContent = "✓ Saved";
  status.className = "status status--success";
  setTimeout(() => (status.hidden = true), 1600);
}

$("toggleKey").addEventListener("click", () => {
  const input = $("apiKey");
  const showing = input.type === "text";
  input.type = showing ? "password" : "text";
  $("toggleKey").textContent = showing ? "Show" : "Hide";
});

// Upload a CV file (PDF or text) straight into the default-CV box.
$("uploadBtn").addEventListener("click", () => $("cvFile").click());
$("cvFile").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  const note = $("cvNote");
  note.textContent = "Reading file…";
  try {
    $("cv").value = await readCvFile(file);
    note.textContent = `Loaded ${file.name} — remember to Save.`;
  } catch (err) {
    note.textContent = `⚠️ ${err.message}`;
  }
});

$("save").addEventListener("click", save);
load();
