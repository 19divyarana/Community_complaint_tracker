import { useFeed } from "../hooks/useComplaints";
import useCountUp from "../hooks/useCountUp";
import { CATEGORY_ICONS, hueFrom, pretty } from "../utils";
import SceneLoader from "./SceneLoader.jsx";

function Stat({ label, value, tone }) {
  const v = useCountUp(value);
  return <div className={"stat " + (tone || "")}><b>{v}</b><span>{label}</span></div>;
}

export default function Hero({ auth, onNew }) {
  const { data } = useFeed(auth.communityId); // same cache as the feed -> no extra request
  const list = data || [];
  const n = (s) => list.filter((c) => c.status === s).length;
  const rate = list.length ? Math.round((n("RESOLVED") / list.length) * 100) : 0;

  const counts = {};
  list.forEach((c) => { counts[c.category] = (counts[c.category] || 0) + 1; });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);

  return (
    <section className="hero glass">
      <div className="hero-text">
        <p className="eyebrow">Welcome back, {auth.name.split(" ")[0]} 👋</p>
        <h1>{auth.communityName}</h1>
        <p className="muted">Spot an issue? Report it with a photo — our AI sorts it, neighbours back it up, and the admin fixes it.</p>
        <div className="stats">
          <Stat label="Total" value={list.length} />
          <Stat label="Open" value={n("OPEN")} tone="blue" />
          <Stat label="In progress" value={n("IN_PROGRESS")} tone="amber" />
          <Stat label="Resolved" value={n("RESOLVED")} tone="green" />
        </div>
        <div className="row wrap">
          <button className="btn primary" onClick={onNew}>＋ Report an issue</button>
          <span className="pill">✅ {rate}% resolved</span>
          {top.map(([c, v]) => <span key={c} className="pill">{CATEGORY_ICONS[c]} {pretty(c)} · {v}</span>)}
        </div>
      </div>
      <SceneLoader hue={hueFrom(auth.communityName)} className="hero-scene" />
    </section>
  );
}
