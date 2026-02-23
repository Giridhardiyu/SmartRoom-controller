import type { Theme } from "./components/interfaces";
import { setVisible, now, notify } from "./components/handlers";
import { els } from "./components/elements";
import { state, saveSoon } from "./scripts/localStorage";
import { updateClock, wakePanel, touchAware } from "./components/handlers";
import { playPause, playSong, wrap, songs, playerState, updateSongInfo} from "./components/musicController";
import { getPrimaryTouch, activateScene, openSettings, setGuestMode, openSceneHub, closeSceneHub, openAudioSwitcher, applyGuestModeUI } from "./components/renderLightAndMusic";
import { renderRooms } from "./components/roomLists";
import { closeRoom } from "./components/roomConfigure";

console.log("I have been linked");

setInterval(updateClock, 1000);
updateClock();

["click","touchstart"].forEach(evt => 
  document.body.addEventListener(
    evt, 
      () => {
        console.log("Touched");
        if (els.home.classList.contains("hidden")) { wakePanel(); }
        state.lastInteractionTs = now();
      
    }, { passive: true }
  )
);

setInterval(() => {
  if (now() - state.lastInteractionTs > state.idleTimeoutMs) {
    setVisible(els.home, false);
    setVisible(els.roomView, false);
    setVisible(els.sceneHub, false);
    setVisible(els.audioSwitcher, false);
    setVisible(els.quickStrip, false);
    setVisible(els.settingsPanel, false);
    setVisible(els.idle, true);
    notify("Returning to idle");
  }
}, 5000);


//-- Music --//

els.song.addEventListener("timeupdate", function () {
  if (!els.song.paused) {
    els.progress.value = String(els.song.currentTime);
  }
});

els.song.addEventListener("loadedmetadata", function () {
  els.progress.max = String(els.song.duration);
  els.progress.value = String(els.song.currentTime);
});

els.playPauseButton.addEventListener("click", playPause);

els.progress.addEventListener("input", function () {
  els.song.currentTime = Number(els.progress.value);
});

els.progress.addEventListener("change", function () {
  playSong();
});

els.forwardButton.addEventListener("click", function () {
  if (songs.length === 0) return;
  playerState.currentSongIndex = wrap(playerState.currentSongIndex + 1, songs.length);
  updateSongInfo(),
  playSong();
});

els.backwardButton.addEventListener("click", function () {
  if (songs.length === 0) return;
  playerState.currentSongIndex = wrap(playerState.currentSongIndex - 1, songs.length);
  updateSongInfo();
  playSong();
});

updateSongInfo();

// --- Render Light and Music --- //

let bottomTouchStartY: number | null = null;

document.addEventListener(
  "touchstart",
  (e) => {
    const t = getPrimaryTouch(e as TouchEvent);
    if (!t) return;
    if (t.clientY > window.innerHeight - 60) {
      bottomTouchStartY = t.clientY;
    }
  },
  { passive: true }
);

document.addEventListener(
  "touchmove",
  (e) => {
    if (bottomTouchStartY !== null) {
      const t = getPrimaryTouch(e as TouchEvent);
      if (!t) return;
      const dy = bottomTouchStartY - t.clientY;
      if (dy > 20) {
        setVisible(els.quickStrip, true);
        bottomTouchStartY = null;
      }
    }
  },
  { passive: true }
);

document.addEventListener(
  "touchend",
  () => {
    bottomTouchStartY = null;
  },
  { passive: true }
);

touchAware(els.masterVolumeDown, () => {
  state.masterVolume = Math.max(0, state.masterVolume - 10);
  notify(`Master Volume: ${state.masterVolume}`);
  setTimeout(() => setVisible(els.quickStrip, false), 1500);
  saveSoon();
});

touchAware(els.masterVolumeUp, () => {
  state.masterVolume = Math.min(100, state.masterVolume + 10);
  notify(`Master Volume: ${state.masterVolume}`);
  setTimeout(() => setVisible(els.quickStrip, false), 1500);
  saveSoon();
});

touchAware(els.lightsOffAll, () => {
  state.rooms.forEach((r) => (r.lightsOn = false));
  renderRooms();
  notify("All lights OFF");
  setTimeout(() => setVisible(els.quickStrip, false), 1500);
  saveSoon();
});

touchAware(els.muteAll, () => {
  state.rooms.forEach((r) => (r.volume = 0));
  notify("All rooms muted");
  setTimeout(() => setVisible(els.quickStrip, false), 1500);
  saveSoon();
});

touchAware(els.sleepScene, () => {
  activateScene("Sleep");
  setTimeout(() => setVisible(els.quickStrip, false), 1500);
});

let logoPressTimer: number | null = null;
els.logo.addEventListener("mousedown", () => {
  logoPressTimer = window.setTimeout(openSettings, 3000);
});
els.logo.addEventListener("mouseup", () => {
  if (logoPressTimer !== null) clearTimeout(logoPressTimer);
});
els.logo.addEventListener(
  "touchstart",
  () => {
    logoPressTimer = window.setTimeout(openSettings, 3000);
  },
  { passive: true }
);
els.logo.addEventListener(
  "touchend",
  () => {
    if (logoPressTimer !== null) clearTimeout(logoPressTimer);
  },
  { passive: true }
);
touchAware(els.closeSettings, () => {
  setVisible(els.settingsPanel, false);
  els.overlay.classList.remove("show");
});

els.panelBrightness.addEventListener("input", () => {
  const pct = Number(els.panelBrightness.value);
  document.body.style.filter = `brightness(${pct}%)`;
});

els.themeSelect.addEventListener("change", () => {
  state.theme = els.themeSelect.value as Theme;
  if (state.theme === "light") document.body.classList.add("light");
  else document.body.classList.remove("light");
  saveSoon();
});

els.guestToggle.addEventListener("change", () => setGuestMode(els.guestToggle.checked));

touchAware(els.gestureGuide, () => {
  notify("Gestures: Swipe left for Quick Actions, Swipe up for Global Strip, Long press for Settings/Favorites.");
});

touchAware(els.roomBack, closeRoom);

els.roomView.addEventListener("click", (e) => {
  if (e.target === els.roomView) closeRoom();
});

let roomStartY: number | null = null;
els.roomView.addEventListener(
  "touchstart",
  (e) => {
    const t = getPrimaryTouch(e as TouchEvent);
    if (!t) return;
    roomStartY = t.clientY;
  },
  { passive: true }
);
els.roomView.addEventListener(
  "touchmove",
  (e) => {
    if (roomStartY !== null) {
      const t = getPrimaryTouch(e as TouchEvent);
      if (!t) return;
      const dy = t.clientY - roomStartY;
      if (dy > 20) {
        closeRoom();
        roomStartY = null;
      }
    }
  },
  { passive: true }
);
els.roomView.addEventListener(
  "touchend",
  () => {
    roomStartY = null;
  },
  { passive: true }
);

touchAware(els.openSceneHub, openSceneHub);
touchAware(els.closeSceneHub, closeSceneHub);

touchAware(els.refreshState, () => {
  renderRooms();
  notify("State refreshed");
});

touchAware(els.openAudioSwitcher, () => openAudioSwitcher());


// -- reserveMeetings -- //

els.btnClose.addEventListener("click", () => {
  els.modal.classList.add("hidden");
});

applyGuestModeUI()
renderRooms()
