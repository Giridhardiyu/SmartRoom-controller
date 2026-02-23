import type { AppState } from "../components/interfaces";
import { now } from "../components/handlers";
import { defaultState } from "../data/data";

const STORAGE_KEY = "appState";

function serializeState(state: AppState){
  return {
    ...state,
    groupedRooms: Array.from(state.groupedRooms || []),
  };
}
function deserializeState(raw: any): AppState | null {
  if (!raw) return null;
  return {
    ...raw,
    groupedRooms: new Set<string>(raw.groupedRooms || []),
  } as AppState;
}
function loadState(fallback: AppState): AppState {
  try {
    const json = localStorage.getItem(STORAGE_KEY);
    if (!json) return fallback;
    const parsed = JSON.parse(json);
    return deserializeState(parsed) ?? fallback;
  } catch (e) {
    console.warn("Failed to load state, using default.", e);
    return fallback;
  }
}
function saveState(state: AppState): void{
  try {
    const toSave = serializeState(state);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (e) {
    console.error("Failed to save state.", e);
  }
}
let _saveTimer: number | null = null;
function saveSoon(ms: number = 250){
  if(_saveTimer!== null) window.clearTimeout(_saveTimer);
  _saveTimer = window.setTimeout(() => saveState(state), ms);
}
function commit(save = true){
  state.lastInteractionTs = now();
  if(save) saveState(state);
}

let state: AppState = loadState(defaultState);

export { serializeState, deserializeState, loadState, saveState, saveSoon, commit, state}