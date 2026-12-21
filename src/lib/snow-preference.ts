const STORAGE_KEY = "lbk-snow";
const CHANGE_EVENT = "lbk-snow-change";

// Keeps the choice for this page when storage is blocked, so the toggle still works.
let unsavedChoice: boolean | null = null;

export function isSnowEnabled(): boolean {
  if (unsavedChoice !== null) {
    return unsavedChoice;
  }
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSnowEnabled(enabled: boolean): void {
  try {
    if (enabled) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, "off");
    }
    unsavedChoice = null;
  } catch {
    unsavedChoice = enabled;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeSnowPreference(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
