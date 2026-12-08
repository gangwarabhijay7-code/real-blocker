/* Nightmare Reels Blocker — Instagram Reels + YouTube Shorts content script */
(() => {
  "use strict";

  if (window.__nightmareReelsContentLoaded) return;
  window.__nightmareReelsContentLoaded = true;

  const DEFAULT_ENABLED = true;
  const SUPPRESS_MS = 15000;
  const CHECK_MS = 800;
  const OBSERVER_DELAY_MS = 250;

  const hasChromeStorage = (() => {
    try {
      return typeof chrome !== "undefined" && Boolean(chrome.storage && chrome.storage.local);
    } catch (error) {
      return false;
    }
  })();

  let enabled = DEFAULT_ENABLED;
  let stateLoaded = false;
  let active = null;
  let activeKind = null;
  let activeOnFeed = false;
  let suppressedUntil = 0;
  let queueTimer = null;

  function storageGet(defaults, callback) {
    if (hasChromeStorage) {
      try {
        chrome.storage.local.get(defaults, (values) => {
          if (chrome.runtime && chrome.runtime.lastError) {
            callback(Object.assign({}, defaults));
            return;
          }
          callback(Object.assign({}, defaults, values));
        });
        return;
      } catch (error) {
        /* fall through to defaults */
      }
    }
    const values = Object.assign({}, defaults);
    for (const key of Object.keys(defaults)) {
      try {
        const raw = localStorage.getItem("nightmare:" + key);
        if (raw !== null) values[key] = JSON.parse(raw);
      } catch (error) {
        /* ignore */
      }
    }
    callback(values);
  }

  function storageSet(values) {
    if (hasChromeStorage) {
      try {
        chrome.storage.local.set(values);
        return;
      } catch (error) {
        /* fall through */
      }
    }
    for (const key of Object.keys(values)) {
      try {
        localStorage.setItem("nightmare:" + key, JSON.stringify(values[key]));
      } catch (error) {
        /* ignore */
      }
    }
  }

  function bumpScareCount() {
    if (hasChromeStorage) {
      try {
        chrome.storage.local.get({ scareCount: 0 }, (values) => {
          if (chrome.runtime && chrome.runtime.lastError) return;
          const next = (Number(values.scareCount) || 0) + 1;
          chrome.storage.local.set({ scareCount: next });
        });
        return;
      } catch (error) {
        /* fall through */
      }
    }
    try {
      const key = "nightmare:scareCount";
      const current = Number(JSON.parse(localStorage.getItem(key))) || 0;
      localStorage.setItem(key, JSON.stringify(current + 1));
    } catch (error) {
      /* ignore */
    }
  }

  function isInstagramReelsOpen() {
    // instagram.com/reels/… and instagram.com/reel/…
    if (/^\/reels?(?:\/|$)/.test(location.pathname)) return true;

    // Fallback for Reels opened in a fullscreen dialog without a URL change.
    try {
      if (!/(^|\.)instagram\.com$/.test(location.hostname)) return false;
      return Boolean(document.querySelector('[role="dialog"][aria-label*="reel" i] video'));
    } catch (error) {
      return false;
    }
  }

  function isYouTubeShortsOpen() {
    // youtube.com/shorts/… and youtube.com/shorts
    return /^\/shorts(?:\/|$)/.test(location.pathname);
  }

  function isFeedOpen() {
    return isInstagramReelsOpen() || isYouTubeShortsOpen();
  }

  function goHome() {
    const onYouTube = isYouTubeShortsOpen() || /(^|\.)youtube\.com$/.test(location.hostname);
    const home = onYouTube ? "https://www.youtube.com/" : "https://www.instagram.com/";
    try {
      location.assign(home);
    } catch (error) {
      /* ignore */
    }
  }

  function assetURL(path) {
    const map = window.NIGHTMARE_ASSETS;
    return map && map[path] ? map[path] : path;
  }

  function hideScare() {
    if (!active) return;
    const handle = active;
    active = null;
    activeKind = null;
    activeOnFeed = false;
    try {
      handle.destroy();
    } catch (error) {
      /* ignore */
    }
  }

  function showScare() {
    if (active || !enabled || Date.now() < suppressedUntil || !isFeedOpen()) return;
    if (!window.NightmareOverlay) return;

    let handle = null;
    const overlayApi = window.NightmareOverlay;
    handle = overlayApi.showScare({
      assetURL,
      messages: isYouTubeShortsOpen() ? overlayApi.SHORTS_MESSAGES : undefined,
      onEscape: () => {
        if (active === handle) active = null;
        activeKind = null;
        activeOnFeed = false;
        suppressedUntil = Date.now() + SUPPRESS_MS;
        goHome();
      }
    });

    if (!handle) return;
    active = handle;
    activeKind = "scare";
    activeOnFeed = true;
    bumpScareCount();
  }

  function showBetrayal(options) {
    const opts = options || {};
    const forced = opts.force === true;
    if (active) return;
    if (!forced && (enabled || Date.now() < suppressedUntil || !isFeedOpen())) return;
    if (!window.NightmareOverlay || typeof window.NightmareOverlay.showBetrayal !== "function") return;

    const startedOnFeed = isFeedOpen();
    let handle = null;

    const finish = (navigateHome) => {
      if (active === handle) {
        active = null;
        activeKind = null;
        activeOnFeed = false;
      }
      suppressedUntil = Date.now() + SUPPRESS_MS;
      // A lecture triggered from a non-feed page (the toggle) should not
      // hijack the tab; feed lectures still send the victim home.
      if (navigateHome && startedOnFeed) goHome();
    };

    const surrender = () => finish(true);

    handle = window.NightmareOverlay.showBetrayal({
      assetURL,
      onPrimary: () => {
        enabled = true;
        storageSet({ enabled: true });
        finish(true);
      },
      onEscape: surrender,
      onSecondary: surrender
    });

    if (!handle) return;
    active = handle;
    activeKind = "betrayal";
    activeOnFeed = startedOnFeed;
    bumpScareCount();
  }

  function forceBetrayal() {
    stateLoaded = true;
    enabled = false;
    suppressedUntil = 0;

    // The storage watcher may have already shown the lecture for a feed.
    if (activeKind === "betrayal") return;

    if (active) hideScare();
    showBetrayal({ force: true });
  }

  function scan() {
    if (!stateLoaded) return;

    if (active) {
      // A feed overlay should disappear if the user navigates off the feed.
      if (activeOnFeed && !isFeedOpen()) hideScare();
      return;
    }

    if (!isFeedOpen()) return;
    if (Date.now() < suppressedUntil) return;
    if (enabled) {
      showScare();
    } else {
      showBetrayal();
    }
  }

  function applyEnabledState(next) {
    const changed = enabled !== next;
    enabled = next;

    if (!changed) {
      scan();
      return;
    }

    if (active) hideScare();
    suppressedUntil = 0;
    scan();
  }

  function queueScan() {
    if (queueTimer !== null) return;
    queueTimer = window.setTimeout(() => {
      queueTimer = null;
      scan();
    }, OBSERVER_DELAY_MS);
  }

  function startWatchdog() {
    window.setInterval(scan, CHECK_MS);

    const observer = new MutationObserver(queueScan);

    try {
      observer.observe(document.documentElement, { childList: true, subtree: true });
    } catch (error) {
      /* ignore */
    }

    window.addEventListener("popstate", scan);
    window.addEventListener("hashchange", scan);
    window.addEventListener("yt-navigate-finish", scan);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) scan();
    });

    if (hasChromeStorage) {
      try {
        chrome.storage.onChanged.addListener((changes, area) => {
          if (area !== "local" || !changes.enabled) return;
          applyEnabledState(changes.enabled.newValue !== false);
        });
      } catch (error) {
        /* ignore */
      }
    }

    if (hasChromeStorage && chrome.runtime && chrome.runtime.onMessage) {
      try {
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
          if (!message || message.type !== "nightmare:play-betrayal") return;
          forceBetrayal();
          if (typeof sendResponse === "function") sendResponse({ ok: true });
        });
      } catch (error) {
        /* ignore */
      }
    }
  }

  storageGet({ enabled: DEFAULT_ENABLED }, (values) => {
    enabled = values.enabled !== false;
    stateLoaded = true;
    scan();
  });

  startWatchdog();
})();
