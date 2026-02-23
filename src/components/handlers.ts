import { els } from "./elements";
import { state } from "../scripts/localStorage";

function now(){
    return Date.now();
}

function touchAware(el: HTMLElement, handler: (e: Event) => void){
  el.addEventListener("click", handler);
  el.addEventListener("touchend", (e) => { 
    e.preventDefault(); 
    handler(e); 
  }, { passive: false });
}

function setVisible(el: HTMLElement, visible: boolean){
    el.classList.toggle("hidden", !visible);
}

function notify(msg: string){
const div = document.createElement("div");
  div.className = "notification";
  div.textContent = msg;
  els.notificationArea.appendChild(div);
  setTimeout(() => div.remove(), 3500);
}

function updateClock(): void {
  const d = new Date();

  els.clockTime.textContent = d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  els.clockDate.textContent = d.toLocaleDateString([], {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function wakePanel() {
  state.lastInteractionTs = now();
  setVisible(els.idle, false);
  setVisible(els.home, true);
  notify("Panel awakened");
}

export { now, notify, wakePanel, updateClock, touchAware, setVisible }