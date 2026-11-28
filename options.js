// Options page: load current settings into the form, and save on click.

import { getAll, patchProfile, patchSettings, setCv } from "./lib/storage.js";

const $ = (id) => document.getElementById(id);

async function load() {
  const { settings, cv, profile } = await getAll();
  $("apiKey").value = settings.apiKey;
  $("baseUrl").value = settings.baseUrl;
  $("model").value = settings.model;
  $("tone").value = settings.tone;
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

$("save").addEventListener("click", save);
load();
