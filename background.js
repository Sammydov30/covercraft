// The background service worker. In Manifest V3 this runs on demand (not always).
// Its only job here: add a right-click menu item that captures the selected text.

// Create the context-menu entry once, when the extension is installed/updated.
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "covercraft-generate",
    title: "Generate cover letter from selection",
    contexts: ["selection"], // only show when text is highlighted
  });
});

// When the menu item is clicked, stash the highlighted text so the popup can
// pick it up, then try to open the popup (supported in newer Chrome).
chrome.contextMenus.onClicked.addListener(async (info) => {
  if (info.menuItemId !== "covercraft-generate" || !info.selectionText) return;

  await chrome.storage.local.set({ pendingJD: info.selectionText });

  try {
    await chrome.action.openPopup();
  } catch {
    // Older browsers can't open the popup programmatically — the user just
    // clicks the toolbar icon, and the popup reads the saved selection.
  }
});
