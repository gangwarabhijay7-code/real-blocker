/* Nightmare Reels Blocker — preview page logic */
(() => {
  "use strict";

  const trigger = document.getElementById("trigger");
  const note = document.getElementById("note");
  const params = new URLSearchParams(location.search);
  const lecture = params.get("betrayal") === "1";

  if (lecture) {
    document.querySelector(".copy").textContent =
      "This is what appears if you turn protection off and open Instagram Reels or YouTube Shorts.";
    trigger.textContent = "Trigger the lecture";
  }

  function fire() {
    trigger.textContent = lecture ? "Trigger it again" : "Trigger again";
    note.textContent = "Sound needs one click on the page before your browser will allow it.";

    if (lecture) {
      window.NightmareOverlay.showBetrayal({
        onPrimary: () => {
          note.textContent = "Protection re-enabled. The Mossad is disappointed.";
        },
        onEscape: () => {
          note.textContent = "You surrendered. It will remember that.";
        },
        onSecondary: () => {
          note.textContent = "You surrendered. It will remember that.";
        }
      });
      return;
    }

    window.NightmareOverlay.showScare({
      onEscape: () => {
        note.textContent = "You escaped. It will be waiting on instagram.com/reels.";
      }
    });
  }

  trigger.addEventListener("click", fire);

  if (params.get("auto") === "1") {
    window.setTimeout(fire, 450);
  }
})();
