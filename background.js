/* Nightmare Reels Blocker — service worker */
const DEFAULTS = { enabled: true, scareCount: 0 };

function updateBadge() {
  try {
    chrome.storage.local.get({ scareCount: 0 }, (values) => {
      if (chrome.runtime.lastError) return;
      const count = Number(values.scareCount) || 0;
      chrome.action.setBadgeBackgroundColor({ color: "#b00000" });
      chrome.action.setBadgeText({ text: count > 0 ? String(count) : "" });
      chrome.action.setTitle({
        title: count > 0
          ? `Nightmare Reels Blocker — ${count} jumpscare${count === 1 ? "" : "s"} triggered`
          : "Nightmare Reels Blocker"
      });
    });
  } catch (error) {
    /* ignore */
  }
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(DEFAULTS, (values) => {
    chrome.storage.local.set({
      enabled: values.enabled !== false,
      scareCount: Number(values.scareCount) || 0
    }, updateBadge);
  });
});

chrome.runtime.onStartup.addListener(updateBadge);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.scareCount) updateBadge();
});

updateBadge();
