import { els } from "./elements";
import type { Room } from "./interfaces";
import { state, saveState } from "../scripts/localStorage";
import { notify } from "./handlers";

function reserve(room: Room) {
  els.modal.classList.remove("hidden");

  const submitHandler = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();

    const formData = new FormData(els.form);
    const obj: any = Object.fromEntries(formData.entries());

    const startLocal = combineLocal(String(obj.date), String(obj.start));
    const endLocal = combineLocal(String(obj.date), String(obj.end));
    obj.start = toIsoWithLocalOffset(startLocal);
    obj.end = toIsoWithLocalOffset(endLocal);

    const x2 = new Date(obj.start);
    const y2 = new Date(obj.end);

    if (isNaN(+x2) || isNaN(+y2)) {
      notify("Invalid date/time.");
      return;
    }
    if (y2 <= x2) {
      notify("End time must be after start time.");
      return;
    }

    room.meetings = Array.isArray(room.meetings) ? room.meetings : [];

    const conflict = room.meetings.some((m) => {
      const x1 = new Date(m.start);
      const y1 = new Date(m.end);
      if (isNaN(+x1) || isNaN(+y1)) return false;
      return Math.max(+x1, +x2) < Math.min(+y1, +y2);
    });

    if (conflict) {
      notify("The selected time range is already allotted");
      return;
    }

    room.meetings.push(obj);
    saveState(state);
    els.modal.classList.add("hidden");
    console.log(room.meetings);
    notify("Meeting reserved successfully.");
  };

  els.form.addEventListener("submit", submitHandler, { once: true });
}

function toIsoWithLocalOffset(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const y = date.getFullYear();
  const m = pad(date.getMonth() + 1);
  const d = pad(date.getDate());
  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  const tz = -date.getTimezoneOffset();
  const sign = tz >= 0 ? "+" : "-";
  const abs = Math.abs(tz);
  const offH = pad(Math.floor(abs / 60));
  const offM = pad(abs % 60);
  return `${y}-${m}-${d}T${hh}:${mm}:${ss}${sign}${offH}:${offM}`;
}

function combineLocal(dateStr: string, timeStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number) as [number, number, number];
  const [hh, mm, ssStr = "0"] = timeStr.split(":");
  const [H, M, S] = [Number(hh), Number(mm), Number(ssStr)];
  return new Date(y, m - 1, d, H, M, S, 0);
}

export { reserve }