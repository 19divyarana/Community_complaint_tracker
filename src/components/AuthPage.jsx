import { useState } from "react";
import { api } from "../api";
import { toast } from "../toast";
import { useCommunities } from "../hooks/useComplaints";
import { emojiFrom, hueFrom } from "../utils";
import SceneLoader from "./SceneLoader.jsx";

const LABELS = { login: "Login", join: "Join community", create: "Create community" };

export default function AuthPage({ onAuth, dark, toggleDark }) {
  const { data: communities = [], isError } = useCommunities();
  const [mode, setMode] = useState("login");
  const [busy, setBusy] = useState(false);
  const [hue, setHue] = useState(hueFrom("Complaint Hub"));
  const [f, setF] = useState({ communityId: "", communityName: "", name: "", email: "", password: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const applyHue = (name) => {
    const h = hueFrom(name || "Complaint Hub");
    setHue(h);
    document.documentElement.style.setProperty("--hue", h); // whole UI re-themes to the community colour
  };
  const pick = (e) => {
    setF({ ...f, communityId: e.target.value });
    applyHue(communities.find((c) => String(c.id) === e.target.value)?.name);
  };

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const cid = Number(f.communityId);
      const data =
        mode === "login" ? await api("/auth/login", { method: "POST", body: { communityId: cid, email: f.email, password: f.password } }) :
        mode === "join" ? await api("/auth/register", { method: "POST", body: { communityId: cid, name: f.name, email: f.email, password: f.password } }) :
        await api("/auth/register-community", { method: "POST", body: { communityName: f.communityName, name: f.name, email: f.email, password: f.password } });
      onAuth(data);
    } catch (err) { toast(err.message, "err"); }
    setBusy(false);
  };

  return (
    <div className="auth">
      <section className="auth-hero">
        <SceneLoader hue={hue} className="fill" />
        <div className="auth-hero-text">
          <h1>Your community,<br />your voice.</h1>
          <p>Report issues with photos, back your neighbours, and watch problems get fixed — triaged by AI.</p>
          <div className="row wrap">
            {communities.map((c, i) => (
              <button key={c.id} type="button" className="chip float" style={{ animationDelay: i * 0.4 + "s" }}
                onClick={() => { setF({ ...f, communityId: String(c.id) }); applyHue(c.name); }}>
                {emojiFrom(c.name)} {c.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <button className="icon theme-btn" onClick={toggleDark}>{dark ? "☀️" : "🌙"}</button>
        <form className="auth-card glass" onSubmit={submit}>
          <h2>{mode === "create" ? "Start a community" : mode === "join" ? "Join your community" : "Welcome back"}</h2>
          <div className="seg">
            {Object.entries(LABELS).map(([k, l]) => <button type="button" key={k} className={mode === k ? "on" : ""} onClick={() => setMode(k)}>{l}</button>)}
          </div>

          {mode === "create" ? (
            <input placeholder="Community name (e.g. Sunrise Heights)" value={f.communityName} onChange={set("communityName")} required maxLength={100} />
          ) : (
            <select value={f.communityId} onChange={pick} required>
              <option value="">Select your community…</option>
              {communities.map((c) => <option key={c.id} value={c.id}>{emojiFrom(c.name)} {c.name}</option>)}
            </select>
          )}
          {mode !== "login" && <input placeholder="Your full name" value={f.name} onChange={set("name")} required maxLength={100} />}
          <input type="email" placeholder="Email" value={f.email} onChange={set("email")} required />
          <input type="password" placeholder="Password (min 6 characters)" value={f.password} onChange={set("password")} minLength={mode === "login" ? 1 : 6} required />
          <button className="btn primary wide" disabled={busy}>{busy ? "Please wait…" : LABELS[mode]}</button>
          {mode === "create" && <p className="muted small">You'll become the admin of this community.</p>}
          {isError && communities.length === 0 && <p className="err small">⚠ Can't reach the server. Start the Spring Boot backend first.</p>}
        </form>
      </section>
    </div>
  );
}
