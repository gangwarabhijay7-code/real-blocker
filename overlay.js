/*
 * Nightmare Reels Blocker — overlay renderer
 * Shared by the Instagram content script and the preview page.
 *
 * The overlay lives inside a closed shadow root so Instagram's styles
 * cannot leak in (and ours cannot leak out).
 */
(() => {
  "use strict";

  const MESSAGES = [
    "THEY SEE YOU SCROLLING",
    "GET OUT",
    "NO MORE REELS FOR YOU",
    "IT KNOWS YOU'RE HERE",
    "TURN BACK NOW",
    "YOUR TIME IS UP"
  ];

  const SHORTS_MESSAGES = [
    "THE ALGORITHM SEES YOU",
    "GET OUT",
    "NO MORE SHORTS FOR YOU",
    "IT KNOWS YOU'RE HERE",
    "TURN BACK NOW",
    "YOUR TIME IS UP"
  ];

  const IMAGES = [
    "images/scare1.jpg",
    "images/scare2.jpg",
    "images/scare3.png"
  ];

  const SOUNDS = {
    heartbeat: "audio/heartbeat.mp3",
    scream: "audio/scream.mp3",
    laugh: "audio/laugh.mp3",
    auraWarning: "audio/aura-warning.mp3"
  };

  const BETRAYAL_MESSAGE = [
    "you fuckass retared monky brainedead",
    "HOW CAN YOU LOSE TO THIS",
    "YOU HAVE TO FIGHT BACK COMRADE",
    "THIS ISNT OVER YET",
    "YOU HAVE GOAL",
    "YOU HAVE TO ACHIVE",
    "THE MOSSAD WANTS YOU SCROLLING",
    "YOU CANT LOSE TO MOSSAD"
  ].join("\n");

  const CSS = `
    :host {
      all: initial;
    }

    * {
      box-sizing: border-box;
    }

    .overlay {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #000;
      overflow: hidden;
      animation: nightmare-fade 180ms steps(2, end);
      -webkit-tap-highlight-color: transparent;
    }

    .overlay::after {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      box-shadow: inset 0 0 180px 60px rgba(130, 0, 0, 0.38);
      z-index: 3;
    }

    .image {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      opacity: 0.85;
      user-select: none;
      pointer-events: none;
      animation: nightmare-creep 24s ease-out both;
    }

    .scrim {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(ellipse at center, rgba(0, 0, 0, 0.25) 0%, rgba(0, 0, 0, 0.82) 100%),
        linear-gradient(rgba(0, 0, 0, 0.25), rgba(0, 0, 0, 0.25));
      z-index: 1;
    }

    .content {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 100%;
      max-width: 980px;
      padding: 32px;
      text-align: center;
    }

    .message {
      margin: 0;
      max-width: 100%;
      color: #f4efe6;
      font-family: Impact, Haettenschweiler, "Arial Narrow Bold", "Arial Black", sans-serif;
      font-size: clamp(38px, 8vw, 96px);
      font-weight: 900;
      line-height: 1.02;
      letter-spacing: 0.045em;
      text-align: center;
      text-transform: uppercase;
      text-wrap: balance;
      text-shadow:
        0 0 16px rgba(255, 0, 0, 0.9),
        0 0 52px rgba(255, 0, 0, 0.6);
      animation: nightmare-flicker 2.2s ease-in-out infinite;
    }

    .escape {
      margin-top: 34px;
      padding: 15px 38px;
      border: 2px solid #c40000;
      border-radius: 2px;
      background: rgba(5, 5, 5, 0.82);
      color: #f4efe6;
      font-family: "Courier New", Courier, monospace;
      font-size: 15px;
      font-weight: 700;
      letter-spacing: 0.32em;
      text-indent: 0.32em;
      text-transform: uppercase;
      cursor: pointer;
      box-shadow: 0 0 22px rgba(196, 0, 0, 0.5);
      transition: background 120ms linear, color 120ms linear, transform 120ms linear;
    }

    .escape:hover,
    .escape:focus-visible {
      background: #c40000;
      color: #fff;
      transform: scale(1.03);
      outline: none;
    }

    .secondary {
      margin-top: 14px;
      padding: 4px 8px;
      border: 0;
      background: transparent;
      color: rgba(244, 239, 230, 0.45);
      font-family: "Courier New", Courier, monospace;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      text-decoration: underline;
      text-underline-offset: 4px;
      cursor: pointer;
    }

    .secondary:hover,
    .secondary:focus-visible {
      color: #fff;
      outline: none;
    }

    .hint {
      margin: 20px 0 0;
      color: rgba(244, 239, 230, 0.45);
      font-family: "Courier New", Courier, monospace;
      font-size: 11px;
      letter-spacing: 0.22em;
      text-transform: uppercase;
    }

    .overlay.betrayal .image {
      opacity: 0.42;
      filter: saturate(0.7) contrast(1.15);
    }

    .overlay.betrayal::after {
      box-shadow: inset 0 0 240px 70px rgba(130, 0, 0, 0.62);
    }

    .overlay.betrayal .content {
      max-width: 1120px;
    }

    .overlay.betrayal .message {
      font-size: clamp(16px, 3.2vw, 42px);
      line-height: 1.16;
      letter-spacing: 0.02em;
      white-space: pre-line;
      text-wrap: balance;
    }

    .sound {
      position: absolute;
      bottom: 22px;
      left: 50%;
      z-index: 4;
      transform: translateX(-50%);
      padding: 9px 16px;
      border: 1px solid rgba(244, 239, 230, 0.3);
      border-radius: 999px;
      background: rgba(0, 0, 0, 0.55);
      color: rgba(244, 239, 230, 0.7);
      font-family: "Courier New", Courier, monospace;
      font-size: 10px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      cursor: pointer;
    }

    .sound:hover,
    .sound:focus-visible {
      border-color: rgba(244, 239, 230, 0.8);
      color: #fff;
      outline: none;
    }

    @keyframes nightmare-flicker {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    @keyframes nightmare-creep {
      from { transform: scale(1.02); }
      to { transform: scale(1.14); }
    }

    @keyframes nightmare-fade {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @media (prefers-reduced-motion: reduce) {
      .message,
      .image,
      .overlay {
        animation: none;
      }
    }
  `;

  let active = null;

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function showScare(options) {
    const opts = options || {};
    if (active) return active.api;

    const map = window.NIGHTMARE_ASSETS || {};
    const resolve = typeof opts.assetURL === "function"
      ? opts.assetURL
      : (path) => map[path] || path;

    const host = document.createElement("div");
    host.id = "__nightmare_reels_root";
    host.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:block;";

    const shadow = host.attachShadow({ mode: "closed" });

    const style = document.createElement("style");
    style.textContent = CSS;

    const overlay = document.createElement("div");
    overlay.className = "overlay" + (opts.variant ? " " + opts.variant : "");
    overlay.tabIndex = -1;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", opts.ariaLabel || "Nightmare Reels Blocker");

    const image = document.createElement("img");
    image.className = "image";
    image.alt = "";
    image.draggable = false;
    image.src = resolve(typeof opts.image === "string" ? opts.image : pick(IMAGES));

    const scrim = document.createElement("div");
    scrim.className = "scrim";

    const content = document.createElement("div");
    content.className = "content";

    const message = document.createElement("p");
    message.className = "message";
    const messageList = Array.isArray(opts.messages) && opts.messages.length ? opts.messages : MESSAGES;
    message.textContent = typeof opts.message === "string" ? opts.message : pick(messageList);

    const primaryButton = document.createElement("button");
    primaryButton.type = "button";
    primaryButton.className = "escape";
    primaryButton.textContent = opts.primaryLabel || "Escape";

    let secondaryButton = null;
    if (typeof opts.secondaryLabel === "string" && opts.secondaryLabel) {
      secondaryButton = document.createElement("button");
      secondaryButton.type = "button";
      secondaryButton.className = "secondary";
      secondaryButton.textContent = opts.secondaryLabel;
    }

    const hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = opts.hint || "or press Esc";

    const soundButton = document.createElement("button");
    soundButton.type = "button";
    soundButton.className = "sound";
    soundButton.textContent = "enable sound";
    soundButton.hidden = true;

    content.append(message, primaryButton);
    if (secondaryButton) content.append(secondaryButton);
    content.append(hint);

    overlay.append(image, scrim, content, soundButton);
    shadow.append(style, overlay);

    const documentElement = document.documentElement;
    const body = document.body;
    const previousDocOverflow = documentElement.style.overflow;
    const previousBodyOverflow = body ? body.style.overflow : "";

    let closed = false;
    let laughTimer = null;
    let soundTimer = null;
    let soundUnlocked = false;
    const players = [];

    function makePlayer(path, settings) {
      const config = settings || {};
      try {
        const player = new Audio(resolve(path));
        player.loop = config.loop === true;
        player.volume = typeof config.volume === "number" ? config.volume : 1;
        players.push(player);
        return player;
      } catch (error) {
        return null;
      }
    }

    function playPlayer(player) {
      if (!player) return;
      try {
        const result = player.play();
        if (result && typeof result.then === "function") {
          result.then(() => {
            soundUnlocked = true;
            soundButton.hidden = true;
          }).catch(() => {
            /* Autoplay blocked: the sound button will appear. */
          });
        } else {
          soundUnlocked = true;
          soundButton.hidden = true;
        }
      } catch (error) {
        /* Autoplay blocked or audio unavailable. */
      }
    }

    function startSounds() {
      if (opts.playSound === false) return;

      if (typeof opts.track === "string" && opts.track) {
        playPlayer(makePlayer(opts.track, {
          loop: opts.trackLoop !== false,
          volume: typeof opts.volume === "number" ? opts.volume : 0.85
        }));

        soundTimer = window.setTimeout(() => {
          if (!closed && !soundUnlocked) soundButton.hidden = false;
        }, 1400);
        return;
      }

      playPlayer(makePlayer(SOUNDS.heartbeat, { loop: true, volume: 0.55 }));
      playPlayer(makePlayer(SOUNDS.scream, { volume: 1 }));

      laughTimer = window.setTimeout(() => {
        if (closed) return;
        playPlayer(makePlayer(SOUNDS.laugh, { volume: 0.9 }));
      }, 600);

      soundTimer = window.setTimeout(() => {
        if (!closed && !soundUnlocked) soundButton.hidden = false;
      }, 1400);
    }

    function retrySounds() {
      if (closed) return;
      for (const player of players) playPlayer(player);
      soundButton.hidden = true;
    }

    function destroy() {
      if (closed) return;
      closed = true;
      if (laughTimer !== null) window.clearTimeout(laughTimer);
      if (soundTimer !== null) window.clearTimeout(soundTimer);
      for (const player of players) {
        try {
          player.pause();
          player.removeAttribute("src");
          player.load();
        } catch (error) {
          /* ignore */
        }
      }
      players.length = 0;
      document.removeEventListener("keydown", onKeyDown, true);
      documentElement.style.overflow = previousDocOverflow;
      if (body) body.style.overflow = previousBodyOverflow;
      host.remove();
      if (active && active.host === host) active = null;
    }

    const primaryAction = typeof opts.onPrimary === "function" ? opts.onPrimary : opts.onEscape;
    const escapeAction = typeof opts.onEscape === "function" ? opts.onEscape : primaryAction;
    const secondaryAction = typeof opts.onSecondary === "function" ? opts.onSecondary : null;

    function runAction(action) {
      if (closed) return;
      destroy();
      if (typeof action === "function") {
        try {
          action();
        } catch (error) {
          /* ignore */
        }
      }
    }

    function escape() {
      runAction(escapeAction);
    }

    function onKeyDown(event) {
      if (event.key === "Escape" || event.key === "Esc") {
        event.preventDefault();
        event.stopPropagation();
        escape();
      }
    }

    function stopScroll(event) {
      event.preventDefault();
      event.stopPropagation();
    }

    primaryButton.addEventListener("click", () => runAction(primaryAction));
    if (secondaryButton) {
      secondaryButton.addEventListener("click", () => runAction(secondaryAction || escapeAction));
    }
    soundButton.addEventListener("click", retrySounds);
    overlay.addEventListener("wheel", stopScroll, { passive: false });
    overlay.addEventListener("touchmove", stopScroll, { passive: false });
    document.addEventListener("keydown", onKeyDown, true);

    documentElement.style.overflow = "hidden";
    if (body) body.style.overflow = "hidden";

    documentElement.appendChild(host);
    overlay.focus({ preventScroll: true });

    // Let the nightmare (and the AURA excerpt) have the stage.
    try {
      for (const media of document.querySelectorAll("video, audio")) {
        if (!media.paused && !media.ended) {
          try {
            media.pause();
          } catch (error) {
            /* ignore */
          }
        }
      }
    } catch (error) {
      /* ignore */
    }

    startSounds();

    try {
      if (navigator.vibrate) navigator.vibrate([130, 60, 220, 60, 320]);
    } catch (error) {
      /* ignore */
    }

    const api = { destroy, escape, element: overlay };
    active = { host, api };
    return api;
  }

  function showBetrayal(options) {
    const opts = options || {};
    return showScare(Object.assign({}, opts, {
      variant: "betrayal",
      ariaLabel: "Nightmare Reels Blocker — fight back",
      message: BETRAYAL_MESSAGE,
      primaryLabel: typeof opts.primaryLabel === "string" ? opts.primaryLabel : "Fight back",
      secondaryLabel: typeof opts.secondaryLabel === "string" ? opts.secondaryLabel : "I surrender",
      hint: typeof opts.hint === "string" ? opts.hint : "or press Esc to surrender",
      track: typeof opts.track === "string" ? opts.track : SOUNDS.auraWarning,
      trackLoop: true,
      volume: typeof opts.volume === "number" ? opts.volume : 0.85
    }));
  }

  window.NightmareOverlay = Object.freeze({
    showScare,
    showBetrayal,
    MESSAGES: MESSAGES.slice(),
    SHORTS_MESSAGES: SHORTS_MESSAGES.slice()
  });
})();
