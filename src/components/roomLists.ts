import { els } from "./elements";
import { state } from "../scripts/localStorage";
import { touchAware, notify } from "./handlers";
import { openRoom } from "./roomConfigure";

function getPrimaryTouch(e: TouchEvent): Touch | null {
  const t = e.touches[0] ?? e.changedTouches[0];
  return t ?? null;
}

function renderRooms() {
  els.roomList.innerHTML = "";
  state.rooms.forEach((room) => {
    const card = document.createElement("div");
    card.className = "room-card";
    card.dataset.roomId = room.id;

    const left = document.createElement("div");
    const name = document.createElement("div");
    const image = document.createElement("img");
    image.className = "room-image";
    image.src = room.img;
    name.className = "room-name";
    name.textContent = room.name;
    const stats = document.createElement("div");
    stats.className = "room-stats";
    stats.innerHTML = `
      <span>Music: ${room.musicPlaying ? "Playing" : "Paused"}</span>
      <span>Lights: ${room.lightsOn ? "ON" : "OFF"}</span>
      <span>Temperature: ${room.colorTemp}°C</span>
    `;
    left.appendChild(name);
    left.appendChild(image);
    left.appendChild(stats);

    const right = document.createElement("div");
    right.className = "room-actions";
    const favBtn = document.createElement("button");
    favBtn.className = "badge";
    favBtn.textContent = "★ Favorite";
    right.appendChild(favBtn);

    const quickStrip = document.createElement("div");
    quickStrip.className = "quick-strip-inline hidden";
    quickStrip.innerHTML = `
      <button class="ghost qa-light">${room.lightsOn ? "💡 ON" : "💡 OFF"}</button>
      <button class="ghost qa-music">${room.musicPlaying ? "⏸️ Pause" : "▶️ Play"}</button>
      <button class="ghost qa-mute">🔇 Mute</button>
    `;

    card.appendChild(left);
    card.appendChild(right);
    card.appendChild(quickStrip);
    els.roomList.appendChild(card);

    touchAware(card, (e) => {
      if ((e.target as HTMLElement).closest(".quick-strip-inline")) return;
      openRoom(room.id);
    });

    // long press favorite (touch & mouse)
    let pressTimer: number | null = null;
    const startPress = () => {
      pressTimer = window.setTimeout(() => {
        notify(`${room.name} marked as favorite`);
      }, 600);
    };
    const clearPress = () => {
      if (pressTimer !== null) {
        clearTimeout(pressTimer);
        pressTimer = null;
      }
    };

    card.addEventListener("touchstart", startPress, { passive: true });
    card.addEventListener("touchend", clearPress, { passive: true });
    card.addEventListener("mousedown", startPress);
    card.addEventListener("mouseup", clearPress);

    // swipe left to reveal inline quick actions
    let startX: number | null = null;
    card.addEventListener(
      "touchstart",
      (e) => {
        const t = getPrimaryTouch(e as TouchEvent);
        if (!t) return;
        startX = t.clientX;
      },
      { passive: true }
    );
    card.addEventListener(
      "touchmove",
      (e) => {
        if (startX !== null) {
          const t = getPrimaryTouch(e as TouchEvent);
          if (!t) return;
          const dx = t.clientX - startX;
          quickStrip.classList.toggle("hidden", !(dx < -20));
        }
      },
      { passive: true }
    );
    card.addEventListener(
      "touchend",
      () => {
        startX = null;
        setTimeout(() => quickStrip.classList.add("hidden"), 2000);
      },
      { passive: true }
    );

    // quick actions
    (quickStrip.querySelector(".qa-light") as HTMLButtonElement).addEventListener("click", () => {
      room.lightsOn = !room.lightsOn;
      notify(`${room.name}: Lights ${room.lightsOn ? "On" : "Off"}`);
      renderRooms();
      quickStrip.classList.add("hidden");
    });

    (quickStrip.querySelector(".qa-music") as HTMLButtonElement).addEventListener("click", () => {
      room.musicPlaying = !room.musicPlaying;
      notify(`${room.name}: Music ${room.musicPlaying ? "Playing" : "Paused"}`);
      renderRooms();
      quickStrip.classList.add("hidden");
    });

    (quickStrip.querySelector(".qa-mute") as HTMLButtonElement).addEventListener("click", () => {
      room.volume = 0;
      notify(`${room.name}: Muted`);
      quickStrip.classList.add("hidden");
    });
  });
}

export { renderRooms }