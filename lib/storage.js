// Thin wrappers around chrome.storage.local, with sensible defaults so the rest
// of the code never has to deal with missing values.

export const DEFAULTS = {
  settings: {
    apiKey: "",
    baseUrl: "https://api.groq.com/openai/v1",
    model: "llama-3.3-70b-versatile",
    tone: "professional",
    inlineButton: true, // show the floating "write cover letter" button on selection
  },
  cv: "",
  profile: { name: "", email: "", phone: "", notes: "" },
};

/** Read everything the extension stores, merged over the defaults. */
export async function getAll() {
  const data = await chrome.storage.local.get(["settings", "cv", "profile"]);
  return {
    settings: { ...DEFAULTS.settings, ...(data.settings ?? {}) },
    cv: data.cv ?? DEFAULTS.cv,
    profile: { ...DEFAULTS.profile, ...(data.profile ?? {}) },
  };
}

export async function patchSettings(patch) {
  const current = (await chrome.storage.local.get("settings")).settings ?? {};
  await chrome.storage.local.set({
    settings: { ...DEFAULTS.settings, ...current, ...patch },
  });
}

export async function setCv(cv) {
  await chrome.storage.local.set({ cv });
}

export async function patchProfile(patch) {
  const current = (await chrome.storage.local.get("profile")).profile ?? {};
  await chrome.storage.local.set({
    profile: { ...DEFAULTS.profile, ...current, ...patch },
  });
}

/** Read and clear the job description saved by the context menu, if any. */
export async function takePendingJD() {
  const { pendingJD } = await chrome.storage.local.get("pendingJD");
  if (pendingJD) await chrome.storage.local.remove("pendingJD");
  return pendingJD ?? "";
}
