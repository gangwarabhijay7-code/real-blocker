# Nightmare Reels Blocker — browser extension

A Chrome/Edge (Manifest V3) version of the **Nightmare Reels Blocker** Android app.
It covers both **Instagram Reels** and **YouTube Shorts**: opening either feed brings
up a full-screen horror overlay with creepy art, a flickering message,
heartbeat/scream/laugh audio, and a single **ESCAPE** button that sends you home.

If you disable protection, the comrade lecture starts **immediately**: flipping the
toggle off on Instagram or YouTube shows the overlay right on that page, whatever
you were doing, backed by the **AURA** track from
<https://youtu.be/_Xrt0b2ou0A>.

> Unofficial fan project. Not affiliated with Instagram, YouTube, Meta, or Google.
> Contains loud audio, jumpscares, flashing text, and profanity. Use it on yourself
> or on a willing victim — not on people with heart conditions or photosensitivity.

## Install (unpacked)

1. Open `chrome://extensions/` (or `edge://extensions/`).
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select this folder (`nightmare-reels-blocker-extension`).
5. Open <https://www.instagram.com/reels/> or <https://www.youtube.com/shorts/>.
   The overlay should appear within a second.

The toolbar popup lets you turn protection on/off, see how many jumpscares have
fired, reset the count, preview the normal scare, and preview the lecture.

Audio may start muted because browsers block autoplay until you interact with the
page. If that happens, the overlay shows a small **enable sound** button — one click
unlocks it.

## How it works

- `content.js` runs on `instagram.com` and `youtube.com` and checks for:
  - Instagram: `/reels/…` and `/reel/…`
  - YouTube: `/shorts/…` and `/shorts`
  - a fullscreen Instagram dialog labelled as a reel that contains a video (fallback)
- It watches SPA navigation with `popstate`, `hashchange`, YouTube's
  `yt-navigate-finish`, a URL interval, and a `MutationObserver`.
- The overlay is rendered in a closed shadow root so the host page's CSS can't touch it.
- Art and audio are embedded as **data URIs** in `assets.js`, so page CSPs cannot
  block them and no network request is needed.
- **Enabled:** Escape sends you to the platform's home feed and suppresses the
  scare for 15 seconds.
- **Disabled:** switching the toggle off plays the lecture on the current Instagram
  or YouTube tab immediately. On other sites it opens the lecture preview in a new
  tab. **FIGHT BACK** re-enables protection; **I SURRENDER** (or Esc) closes the
  lecture and keeps protection off. On a Reels/Shorts feed both choices also send
  you home; on other pages the tab is left alone. Opening a feed while protection
  is off shows the lecture again.
- Scare count and the on/off toggle live in `chrome.storage.local`. The count is
  also shown as a red badge on the toolbar icon.

No network requests, no analytics, no remote code. Everything is in this folder.

## Files

| File | Purpose |
| --- | --- |
| `manifest.json` | MV3 manifest |
| `background.js` | Defaults on install + badge counter |
| `content.js` | Reels/Shorts detection, normal scare, lecture lifecycle |
| `overlay.js` | Shadow-DOM overlay, sounds, flicker, lecture variant |
| `assets.js` | Generated data URIs for art and audio |
| `popup/` | Toolbar popup (toggle, counter, both previews) |
| `preview/` | Standalone preview page (`?betrayal=1` for the lecture) |
| `test/` | Local test harness (not used by the extension) |
| `images/`, `audio/` | Original APK assets + AURA warning excerpt |
| `tools/build-assets.py` | Rebuilds `assets.js` after changing assets |

## Customize

- **Messages:** edit `MESSAGES` / `SHORTS_MESSAGES` / `BETRAYAL_MESSAGE` in `overlay.js`.
- **Images / sounds:** replace files in `images/` and `audio/`, then run
  `python tools/build-assets.py` from this folder and reload the extension.
  Keep the same file names (or update the `IMAGES` / `SOUNDS` lists).
- **Icon:** replace `icons/icon*.png`.

## Test locally

Run a static server from this folder and open the harness:

```powershell
python -m http.server 8777
# then open http://127.0.0.1:8777/test/instagram-mock.html
```

The harness loads the real `content.js` and `overlay.js`. Use the buttons to switch
to `/reels/` or `/shorts/`, or to test the disabled-state lecture. Direct URLs:

- `?auto=1` — trigger the normal scare
- `?off=1&auto=1&feed=reels` — disabled, then open Reels (lecture)
- `?off=1&auto=1&feed=shorts` — disabled, then open Shorts (lecture)

In the real extension, flipping the toolbar toggle off plays the lecture immediately
on the current Instagram/YouTube tab; on any other site it opens the preview page in
a new tab.

## Credits

- Horror art and heartbeat/scream/laugh sounds: from the original
  **Nightmare Reels Blocker** APK.
- Warning track: a 26-second excerpt of **MVSTAFA x ANIZYZ x Mqx — AURA (Dragon Ball
  AMV)**, from <https://youtu.be/_Xrt0b2ou0A>. All rights belong to the original
  artists. Included here for personal, non-commercial use at the user's request.

## Notes

- Chromium only (Chrome, Edge, Brave, Opera). Firefox's MV3 background model differs.
- The extension only injects on `instagram.com` and `youtube.com`; other sites are untouched.
- The lecture catches the popup toggle being switched off. Disabling or removing the
  extension in the browser's extension manager bypasses it entirely.
- Instagram and YouTube change their web apps often. If a feed stops triggering, the
  URL checks are the most reliable part; update the fallback selector if needed.
