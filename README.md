# ✉️ CoverCraft — AI Cover Letter Generator (Browser Extension)

[![CI](https://github.com/Sammydov30/covercraft/actions/workflows/ci.yml/badge.svg)](https://github.com/Sammydov30/covercraft/actions/workflows/ci.yml)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-4f46e5)
![Chrome](https://img.shields.io/badge/Chrome%20%7C%20Edge%20%7C%20Brave-supported-brightgreen)
![License](https://img.shields.io/badge/License-MIT-green)

**Highlight a job description on any webpage → get a tailored cover letter in
seconds.** CoverCraft combines the selected job text with your CV (saved once, or
uploaded/pasted on the spot) and an LLM to write a cover letter you can copy and use.

A **Manifest V3** browser extension — no build step, just load it unpacked.

## ✨ Features

- ✨ **Floating button** — highlight a job description and a "Write cover letter"
  pill appears right next to it (Grammarly-style), opening an in-page panel. No
  need to hunt for the toolbar icon. (Toggle it off in Settings if you prefer.)
- 🖱️ Also works from the **toolbar icon** or right-click → "Generate cover letter from selection"
- 📄 **Your CV, your way** — save a default CV, or upload a **PDF** or `.txt`
  (or paste one) on the spot. PDF text is extracted in your browser.
- 🎚️ **Tone control** — professional, enthusiastic, concise, or warm
- 🛟 **Grounded** — the prompt forbids inventing experience not in your CV
- 📋 **One-click copy** · ↻ regenerate
- 🔒 Your API key and CV are stored **only in your browser**

## 🧩 How It's Built

```
manifest.json      declares the MV3 extension, permissions, icons
background.js      service worker → right-click context menu
content.js/.css    injects the floating pill + the in-page panel iframe
panel.html / .js   the in-page panel (Grammarly-style) opened by the pill
popup.html / .js   toolbar UI: job description + CV + Generate + Copy
options.html / .js settings: API key, default CV, personal details, toggles
lib/
  storage.js       chrome.storage helpers (+ defaults)
  prompt.js        builds the cover-letter prompt   (pure, unit-tested)
  ai.js            calls an OpenAI-compatible API
  readfile.js      reads a CV from PDF (pdf.js) or text
vendor/            pinned pdf.js build (bundled — MV3 forbids remote code)
```

The popup reads the page selection with `chrome.scripting`; the content script
watches your selection directly and shows the pill. Both merge the job text with
your saved CV and send a carefully-constrained prompt to the model.

## 🚀 Install (load unpacked)

1. Get a free API key from **https://console.groq.com/keys**.
2. Open **`chrome://extensions`** (or `edge://extensions`).
3. Turn on **Developer mode** (top-right).
4. Click **Load unpacked** and select this `covercraft/` folder.
5. Click the CoverCraft icon → **⚙ Settings** → paste your API key and your CV → **Save**.

## 🧑‍💻 Use It

1. On any job posting, **highlight the job description**.
2. Click the **✉️ Write cover letter** pill that pops up next to your selection
   (or the toolbar icon). A panel opens with the job text already filled in.
3. Pick a tone and click **Generate cover letter**.
4. **Copy** the result. Done. ✍️

## 🤝 Share it with others

Each person installs their own copy and uses their **own** free API key, so the
usage cost is never on you. Two ways to share:

- **Quick (friends / testers):** zip the folder and send it — they unzip and
  "Load unpacked" (steps above). Good for a handful of people.
- **Public (anyone):** publish to the **Chrome Web Store** (one-time \$5 developer
  registration) so people install with one click and get auto-updates.

## 🧪 Development

```bash
npm run lint   # validate manifest.json + syntax-check all JS
npm test       # run unit tests (node --test)
```

Both run in CI on every push.

## 🔭 Roadmap

- DOCX CV upload (PDF + text already supported)
- Streaming output
- Save a history of generated letters

## 📄 License

MIT
