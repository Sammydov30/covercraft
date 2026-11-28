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

- 🖱️ **Reads your highlighted text** on any page (or right-click → "Generate cover letter from selection")
- 📄 **Your CV, your way** — save a default CV, or upload a `.txt` / paste one on the go
- 🎚️ **Tone control** — professional, enthusiastic, concise, or warm
- 🛟 **Grounded** — the prompt forbids inventing experience not in your CV
- 📋 **One-click copy** · ↻ regenerate
- 🔒 Your API key and CV are stored **only in your browser**

## 🧩 How It's Built

```
manifest.json      declares the MV3 extension, permissions, icons
background.js      service worker → right-click context menu
popup.html / .js   main UI: job description + CV + Generate + Copy
options.html / .js settings: API key, default CV, personal details
lib/
  storage.js       chrome.storage helpers (+ defaults)
  prompt.js        builds the cover-letter prompt   (pure, unit-tested)
  ai.js            calls an OpenAI-compatible API
```

The popup reads the page selection with `chrome.scripting`, merges it with your
saved CV, and sends a carefully-constrained prompt to the model.

## 🚀 Install (load unpacked)

1. Get a free API key from **https://console.groq.com/keys**.
2. Open **`chrome://extensions`** (or `edge://extensions`).
3. Turn on **Developer mode** (top-right).
4. Click **Load unpacked** and select this `covercraft/` folder.
5. Click the CoverCraft icon → **⚙ Settings** → paste your API key and your CV → **Save**.

## 🧑‍💻 Use It

1. On any job posting, **highlight the job description**.
2. Click the **CoverCraft** toolbar icon (the selection is picked up automatically).
3. Pick a tone and click **Generate cover letter**.
4. **Copy** the result. Done. ✍️

## 🧪 Development

```bash
npm run lint   # validate manifest.json + syntax-check all JS
npm test       # run unit tests (node --test)
```

Both run in CI on every push.

## 🔭 Roadmap

- PDF/DOCX CV upload (bundle pdf.js for in-browser text extraction)
- Streaming output
- Save a history of generated letters

## 📄 License

MIT
