export const hueFrom = (s = "") => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
const EMOJIS = ["🏡", "🌳", "🏢", "🌇", "🏘️", "🌿", "🏙️", "⛲", "🌸", "🏞️"];
export const emojiFrom = (s = "") => EMOJIS[hueFrom(s) % EMOJIS.length];

export const CATEGORY_ICONS = { WATER: "💧", ELECTRICITY: "⚡", ROAD: "🛣️", SANITATION: "🧹", NOISE: "🔊", SECURITY: "🛡️", PARKING: "🅿️", STREET_LIGHT: "💡", OTHER: "📌" };
export const CATEGORIES = Object.keys(CATEGORY_ICONS);
export const STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "REJECTED"];
export const pretty = (s = "") => s.replace("_", " ");

export function timeAgo(d) {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return "just now";
  const m = s / 60; if (m < 60) return Math.floor(m) + "m ago";
  const h = m / 60; if (h < 24) return Math.floor(h) + "h ago";
  const dd = h / 24; if (dd < 30) return Math.floor(dd) + "d ago";
  return new Date(d).toLocaleDateString();
}
