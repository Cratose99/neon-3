const KEY = "neon-rain-run-v2";

export function loadRun() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.deck) || typeof data.winCount !== "number") {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function persistRun(run) {
  localStorage.setItem(KEY, JSON.stringify(run));
}

export function clearRun() {
  localStorage.removeItem(KEY);
}
