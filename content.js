// Runs on every page. When the user highlights a chunk of text, it shows a
// floating "✉️ Write cover letter" pill near the selection (Grammarly-style).
// Clicking it opens the CoverCraft panel in an iframe, pre-filled with the
// selected job description — no need to find the toolbar icon.

(() => {
  const MIN_CHARS = 40; // ignore tiny selections (stray clicks, single words)
  let pill = null;
  let frame = null;
  let enabled = true;

  // Respect the user's setting; update live if they toggle it.
  chrome.storage.local.get("settings").then(({ settings }) => {
    if (settings && settings.inlineButton === false) enabled = false;
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.settings) {
      enabled = changes.settings.newValue?.inlineButton !== false;
      if (!enabled) removePill();
    }
  });

  function currentSelection() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
    const text = sel.toString().trim();
    if (text.length < MIN_CHARS) return null;
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) return null;
    return { text, rect };
  }

  function showPill(text, rect) {
    if (!pill) {
      pill = document.createElement("button");
      pill.id = "covercraft-pill";
      pill.type = "button";
      pill.textContent = "✉️ Write cover letter";
      pill.addEventListener("mousedown", (e) => e.preventDefault()); // keep selection
      pill.addEventListener("click", (e) => {
        e.preventDefault();
        openPanel(pill.dataset.jd || "");
      });
      document.body.appendChild(pill);
    }
    pill.dataset.jd = text;

    // Position just below the end of the selection, kept inside the viewport.
    const top = window.scrollY + rect.bottom + 8;
    let left = window.scrollX + rect.left;
    const maxLeft = window.scrollX + document.documentElement.clientWidth - 220;
    if (left > maxLeft) left = Math.max(window.scrollX + 8, maxLeft);
    pill.style.top = `${top}px`;
    pill.style.left = `${left}px`;
    pill.style.display = "inline-flex";
  }

  function removePill() {
    if (pill) {
      pill.remove();
      pill = null;
    }
  }

  async function openPanel(jd) {
    removePill();
    await chrome.storage.local.set({ pendingJD: jd });
    if (frame) frame.remove();
    frame = document.createElement("iframe");
    frame.id = "covercraft-frame";
    frame.src = chrome.runtime.getURL("panel.html");
    frame.setAttribute("allow", "clipboard-write");
    document.body.appendChild(frame);
  }

  function closePanel() {
    if (frame) {
      frame.remove();
      frame = null;
    }
  }

  // The panel asks to close itself via postMessage.
  window.addEventListener("message", (e) => {
    if (e.data && e.data.type === "covercraft-close") closePanel();
  });

  // Update the pill as the selection changes.
  let timer = null;
  function onSelectionMaybeChanged() {
    if (!enabled) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      const found = currentSelection();
      if (found) showPill(found.text, found.rect);
      else removePill();
    }, 120);
  }

  document.addEventListener("mouseup", onSelectionMaybeChanged);
  document.addEventListener("keyup", onSelectionMaybeChanged);
  document.addEventListener("scroll", removePill, { passive: true });
  document.addEventListener("mousedown", (e) => {
    // Clicking away (not on the pill) dismisses it.
    if (pill && e.target !== pill) removePill();
  });
})();
