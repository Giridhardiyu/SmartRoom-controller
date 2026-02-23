import { els, getEl } from "./elements";
import { state } from "../scripts/localStorage";
import { setVisible } from "./handlers";
import { renderInfo } from "./roomInfoRender";
import type { Room } from "./interfaces";
import { renderLighting } from "./renderLightAndMusic";

function refreshRoomRefs():void {
  els.roomView = getEl<HTMLDivElement>("roomView");
}

function openRoom(roomId: string) {
  state.activeRoomId = roomId;
  const room = state.rooms.find((r: { id: string; }) => r.id === roomId);
  if(!room) return;
  els.roomTitle.textContent = room.name;
  setVisible(els.home, false);
  setVisible(els.roomView, true);
  els.overlay.classList.add("show");
  renderInfo(room);
  refreshRoomRefs();
  startMinuteRender(room);
  renderLighting(room);
}

function closeRoom() {
  setVisible(els.roomView, false);
  setVisible(els.home, true);
  els.overlay.classList.remove("show");
  stopMinuteRender();
}

let renderIntervalId: number | null = null;

function startMinuteRender(room: Room) {
  (window as any)._currentRoom = room;
  renderInfo(room);

  let clockTimeRoom = getEl<HTMLSpanElement>('clock-time-room');
  if (clockTimeRoom) {
    const x = new Date();
    clockTimeRoom.textContent = x.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  if (renderIntervalId) clearInterval(renderIntervalId);
  renderIntervalId = setInterval(() => {
    if (!(window as any)._currentRoom) return;

    renderInfo((window as any)._currentRoom);

    clockTimeRoom = getEl<HTMLSpanElement>('clock-time-room');
    if (clockTimeRoom) {
      const x = new Date();
      clockTimeRoom.textContent = x.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }, 1000);
}

function stopMinuteRender() {
  if (renderIntervalId) {
    clearInterval(renderIntervalId);
    renderIntervalId = null;
  }
}

export { refreshRoomRefs, openRoom, closeRoom, startMinuteRender, stopMinuteRender}
