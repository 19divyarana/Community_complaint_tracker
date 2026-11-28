import { emojiFrom } from "../utils";

export default function Navbar({ auth, view, setView, onNew, onLogout, dark, toggleDark }) {
  return (
    <header className="nav">
      <div className="nav-in">
        <div className="brand">
          <span className="brand-emoji">{emojiFrom(auth.communityName)}</span>
          <div><b>{auth.communityName}</b><small>{auth.role === "ADMIN" ? "Admin console" : "Resident"}</small></div>
        </div>
        <nav className="seg">
          <button className={view === "feed" ? "on" : ""} onClick={() => setView("feed")}>🌐 Community</button>
          <button className={view === "mine" ? "on" : ""} onClick={() => setView("mine")}>🙋 My reports</button>
        </nav>
        <div className="row">
          <button className="btn primary" onClick={onNew}>＋ Report</button>
          <button className="icon" onClick={toggleDark} title="Toggle theme">{dark ? "☀️" : "🌙"}</button>
          <div className="avatar" title={auth.email}>{auth.name[0].toUpperCase()}</div>
          <button className="btn ghost sm" onClick={onLogout}>Logout</button>
        </div>
      </div>
    </header>
  );
}
