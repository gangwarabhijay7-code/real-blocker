/* Nightmare Reels Blocker — popup logic */
(() => {
  "use strict";

  const DEFAULTS = { enabled: true, scareCount: 0 };

  const toggle = document.getElementById("toggle");
  const stateLabel = document.getElementById("state");
  const countLabel = document.getElementById("count");
  const resetButton = document.getElementById("reset");
  const previewButton = document.getElementById("preview");
  const lectureButton = document.getElementById("preview-betrayal");

  const hasChrome = (() => {
    try {
      return typeof chrome !== "undefined" && Boolean(chrome.storage && chrome.storage.local);
    } catch (error) {
      return false;
    }
  })();

  let state = { enabled: true, scareCount: 0 };

  function storageGet(defaults, callback) {
    if (hasChrome) {
      chrome.storage.local.get(defaults, callback);
    } else {
      callback(Object.assign({}, defaults));
    }
  }

  function storageSet(values, callback) {
    if (hasChrome) {
      chrome.storage.local.set(values, callback);
    } else if (callback) {
      callback();
    }
  }

  function render() {
    document.body.dataset.enabled = state.enabled ? "1" : "0";
    toggle.setAttribute("aria-checked", state.enabled ? "true" : "false");
    stateLabel.textContent = state.enabled ? "ACTIVE" : "COMPROMISED";
    countLabel.textContent = String(state.scareCount);
  }

  function readState() {
    storageGet(DEFAULTS, (values) => {
      state = {
        enabled: values.enabled !== false,
        scareCount: Number(values.scareCount) || 0
      };
      render();
    });
  }

  toggle.addEventListener("click", () => {
    const wasEnabled = state.enabled;
    state.enabled = !state.enabled;
    render();
    storageSet({ enabled: state.enabled }, () => {
      if (wasEnabled && !state.enabled) triggerLecture();
    });
  });

  resetButton.addEventListener("click", () => {
    state.scareCount = 0;
    render();
    storageSet({ scareCount: 0 });
  });

  function openPreview(query) {
    const url = hasChrome && chrome.runtime
      ? chrome.runtime.getURL("preview/preview.html" + query)
      : "../preview/preview.html" + query;
    if (hasChrome && chrome.tabs) {
      chrome.tabs.create({ url });
      window.close();
    } else {
      window.open(url, "_blank", "noopener");
    }
  }

  function triggerLecture() {
    const fallback = () => openPreview("?betrayal=1&auto=1");

    if (!hasChrome || !chrome.tabs) {
      fallback();
      return;
    }

    try {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tab = tabs && tabs[0];
        if (!tab || typeof tab.id !== "number") {
          fallback();
          return;
        }

        try {
          chrome.tabs.sendMessage(tab.id, { type: "nightmare:play-betrayal" }, () => {
            if (chrome.runtime && chrome.runtime.lastError) {
              fallback();
              return;
            }
            window.close();
          });
        } catch (error) {
          fallback();
        }
      });
    } catch (error) {
      fallback();
    }
  }

  previewButton.addEventListener("click", () => openPreview("?auto=1"));
  lectureButton.addEventListener("click", () => openPreview("?betrayal=1&auto=1"));

  if (hasChrome && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local") return;
      let changed = false;
      if (changes.enabled) {
        state.enabled = changes.enabled.newValue !== false;
        changed = true;
      }
      if (changes.scareCount) {
        state.scareCount = Number(changes.scareCount.newValue) || 0;
        changed = true;
      }
      if (changed) render();
    });
  }

  readState();
})();
