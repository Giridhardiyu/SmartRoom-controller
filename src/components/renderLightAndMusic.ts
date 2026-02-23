import type { Room } from "./interfaces";
import { els } from "./elements";
import { renderRooms } from "./roomLists";
import { saveSoon, state } from "../scripts/localStorage";
import { touchAware, notify, setVisible } from "./handlers";

function getPrimaryTouch(e: TouchEvent): Touch | null {
  const t = e.touches[0] ?? e.changedTouches[0];
  return t ?? null;
}

function openAudioSwitcher() {
  setVisible(els.audioSwitcher, true);
  els.overlay.classList.add("show");
  els.audioRooms.innerHTML = "";

  state.rooms.forEach((r) => {
    const row = document.createElement("div");
    row.className = "big-card";
    row.innerHTML = `
      <div class="big-card-header">
        <strong>${r.name}</strong>
        <label><input type="checkbox" ${state.groupedRooms.has(r.id) ? "checked" : ""} /> Group</label>
      </div>
      <div style="display:flex;align-items:center;gap:12px;">
        <label>Volume</label>
        <input type="range" min="0" max="100" value="${r.volume}" class="audio-vol">
        <button class="ghost mute">Mute</button>
        <span class="muted">${r.musicPlaying ? "Playing" : "Paused"}</span>
      </div>
    `;

    const checkbox = row.querySelector<HTMLInputElement>("input[type=checkbox]")!;
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) state.groupedRooms.add(r.id);
      else state.groupedRooms.delete(r.id);
      saveSoon();
    });

    const vol = row.querySelector<HTMLInputElement>(".audio-vol")!;
    vol.addEventListener("input", () => {
      r.volume = parseInt(vol.value, 10);
      saveSoon();
    });

    row.querySelector<HTMLButtonElement>(".mute")!.addEventListener("click", () => {
      r.volume = 0;
      notify(`${r.name}: Muted`);
      vol.value = "0";
      saveSoon();
    });

    els.audioRooms.appendChild(row);
  });

  touchAware(els.closeAudioSwitcher, closeAudioSwitcher);
  touchAware(els.audioDone, () => {
    notify("Audio routing updated");
    closeAudioSwitcher();
  });
}

function closeAudioSwitcher() {
  setVisible(els.audioSwitcher, false);
  els.overlay.classList.remove("show");
}

function renderLighting(room: Room) {
  els.brightnessFill.style.width = room.brightness + "%";
  els.tempFill.style.width = room.colorTemp + "%";

  function setBrightnessFromClientX(clientX: number) {
    const rect = els.brightnessSlider.getBoundingClientRect();
    let pct = Math.round(((clientX - rect.left) / rect.width) * 100);
    pct = Math.max(0, Math.min(100, pct));
    room.brightness = pct;
    els.brightnessFill.style.width = pct + "%";
    room.lightsOn = pct > 0;
    renderRooms();
    saveSoon();
  }
  els.brightnessSlider.addEventListener("mousedown", (e) =>
    setBrightnessFromClientX((e as MouseEvent).clientX)
  );
  els.brightnessSlider.addEventListener("mousemove", (e) => {
    if ((e as MouseEvent).buttons === 1) setBrightnessFromClientX((e as MouseEvent).clientX);
  });
  els.brightnessSlider.addEventListener(
    "touchmove",
    (e) => {
        const t = getPrimaryTouch(e as TouchEvent);
        if (!t) return;
        setBrightnessFromClientX(t.clientX);
    },
    { passive: true }
  );

  function setTempFromClientX(clientX: number) {
    const rect = els.tempSlider.getBoundingClientRect();
    let pct = Math.round(((clientX - rect.left) / rect.width) * 100);
    pct = Math.max(0, Math.min(100, pct));
    room.colorTemp = pct;
    els.tempFill.style.width = pct + "%";
    saveSoon();
  }
  els.tempSlider.addEventListener("mousedown", (e) =>
    setTempFromClientX((e as MouseEvent).clientX)
  );
  els.tempSlider.addEventListener("mousemove", (e) => {
    if ((e as MouseEvent).buttons === 1) setTempFromClientX((e as MouseEvent).clientX);
  });
  els.tempSlider.addEventListener(
    "touchmove",
    (e) => {
        const t = getPrimaryTouch(e as TouchEvent);
        if (!t) return;
        setTempFromClientX(t.clientX)
    },
    { passive: true }
  );

  els.roomScenes.innerHTML = "";
  room.scenes.forEach((scene) => {
    const bubble = document.createElement("button");
    bubble.className = "scene-bubble";
    bubble.textContent = scene;
    touchAware(bubble, () => activateScene(scene, room));
    bubble.addEventListener("mousedown", () => {
      const t = window.setTimeout(() => {
        if (state.guestMode) {
          notify("Guest Mode: Scene editing disabled");
          return;
        }
        notify(`Edit Scene: ${scene} (placeholder)`);
      }, 600);
      bubble.addEventListener(
        "mouseup",
        () => {
          clearTimeout(t);
        },
        { once: true }
      );
    });
    els.roomScenes.appendChild(bubble);
  });
}

function openSceneHub() {
  setVisible(els.sceneHub, true);
  els.overlay.classList.add("show");
  renderSceneGrid();
}

function closeSceneHub() {
  setVisible(els.sceneHub, false);
  els.overlay.classList.remove("show");
}

function renderSceneGrid() {
  const scenes = ["Morning", "Relax", "Movie", "Sleep", "Focus", "Clean", "Reading"];
  els.sceneGrid.innerHTML = "";
  scenes.forEach((name) => {
    const tile = document.createElement("div");
    tile.className = "scene-tile";
    tile.innerHTML = `<div class="name">${name}</div><div class="preview">Swipe up to preview</div>`;
    touchAware(tile, () => activateScene(name));
    tile.addEventListener("dblclick", () => {
      notify(`Preview: ${name}`);
    });
    tile.addEventListener("mousedown", () => {
      const t = window.setTimeout(() => notify(`Reorder mode: ${name} (placeholder)`), 600);
      tile.addEventListener(
        "mouseup",
        () => {
          clearTimeout(t);
        },
        { once: true }
      );
    });
    els.sceneGrid.appendChild(tile);
  });
}

function activateScene(name: string, roomOpt?: Room) {
  els.sceneActivationName.textContent = `Scene: ${name}`;
  setVisible(els.sceneActivation, true);
  setTimeout(() => {
    setVisible(els.sceneActivation, false);
    if (roomOpt) {
      roomOpt.musicPlaying = ["Relax", "Movie", "Morning", "Sleep"].includes(name);
      roomOpt.brightness = name === "Sleep" ? 10 : name === "Movie" ? 20 : name === "Relax" ? 45 : 70;
      roomOpt.colorTemp = name === "Relax" ? 35 : name === "Morning" ? 60 : 50;
      renderRooms();
      if (!els.roomView.classList.contains("hidden")) renderLighting(roomOpt);
    } else {
      state.rooms.forEach((r) => {
        r.musicPlaying = ["Relax", "Movie", "Morning", "Sleep"].includes(name);
        r.brightness = name === "Sleep" ? 10 : name === "Movie" ? 20 : name === "Relax" ? 45 : 70;
        r.colorTemp = name === "Relax" ? 35 : name === "Morning" ? 60 : 50;
      });
      renderRooms();
    }
    notify(`${name} scene activated`);
    saveSoon();
  }, 900);
}

function applyGuestModeUI() {
  setVisible(els.guestBanner, state.guestMode);
}

function setGuestMode(on: boolean) {
  state.guestMode = on;
  applyGuestModeUI();
  notify(`Guest Mode ${on ? "enabled" : "disabled"}`);
  saveSoon();
}

function openSettings() {
  setVisible(els.settingsPanel, true);
  els.overlay.classList.add("show");
  els.panelBrightness.value = "80";
  els.themeSelect.value = state.theme;
  els.guestToggle.checked = state.guestMode;
}

export {openAudioSwitcher, closeAudioSwitcher, closeSceneHub, openSettings, renderLighting, applyGuestModeUI, openSceneHub, setGuestMode, getPrimaryTouch, activateScene}