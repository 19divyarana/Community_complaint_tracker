// Tiny localStorage layer so the feed / communities appear INSTANTLY on reload,
// while React Query refreshes them in the background (stale-while-revalidate).
const P = "cct:";
export const PERSISTED = ["feed", "mine", "communities"];

export function readCache(key) {
  try {
    const raw = localStorage.getItem(P + JSON.stringify(key));
    return raw ? JSON.parse(raw) : undefined; // { data, at }
  } catch { return undefined; }
}
export function writeCache(key, data) {
  try { localStorage.setItem(P + JSON.stringify(key), JSON.stringify({ data, at: Date.now() })); } catch { /* quota */ }
}
export function clearCache() {
  Object.keys(localStorage).filter((k) => k.startsWith(P)).forEach((k) => localStorage.removeItem(k));
}
