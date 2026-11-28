export const API_ORIGIN = import.meta.env.VITE_API_URL || "http://localhost:8080";
const BASE = API_ORIGIN + "/api";

export const imgSrc = (u) => (u ? API_ORIGIN + u : null);

export function getAuth() {
  try { return JSON.parse(localStorage.getItem("auth") || "null"); } catch { return null; }
}
export function saveAuth(a) {
  if (a) localStorage.setItem("auth", JSON.stringify(a)); else localStorage.removeItem("auth");
}

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => { onUnauthorized = fn; };

export async function api(path, { method = "GET", body, form } = {}) {
  const a = getAuth();
  const headers = {};
  if (a) headers.Authorization = "Bearer " + a.token;
  let payload;
  if (form) payload = form;
  else if (body) { headers["Content-Type"] = "application/json"; payload = JSON.stringify(body); }

  let res;
  try {
    res = await fetch(BASE + path, { method, headers, body: payload });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }
  if (res.status === 401 && a && !path.startsWith("/auth")) { onUnauthorized(); throw new Error("Session expired"); }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.errors ? Object.values(data.errors).join(", ") : data.message || "Request failed");
  return data;
}
