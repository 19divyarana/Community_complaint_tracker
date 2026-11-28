import { useMemo, useState } from "react";
import { useFeed, useMine } from "../hooks/useComplaints";
import { CATEGORIES, CATEGORY_ICONS, STATUSES, pretty } from "../utils";
import ComplaintCard from "./ComplaintCard.jsx";

function Skeletons() {
  return <div className="grid">{[0, 1, 2].map((i) => <div key={i} className="ccard skeleton"><div className="sk-img" /><div className="sk-line" /><div className="sk-line short" /></div>)}</div>;
}

export default function Feed({ mode, auth, onNew }) {
  const feed = useFeed(auth.communityId, mode === "feed");
  const mine = useMine(auth.email, mode === "mine");
  const q = mode === "mine" ? mine : feed;

  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("new");

  const items = useMemo(() => {
    const s = text.trim().toLowerCase();
    let list = (q.data || []).filter((c) =>
      (!status || c.status === status) && (!category || c.category === category) &&
      (!s || [c.title, c.description, c.location, c.residentName].some((v) => (v || "").toLowerCase().includes(s))));
    if (sort === "top") list = [...list].sort((a, b) => b.upvotes - a.upvotes || b.comments.length - a.comments.length);
    return list;
  }, [q.data, text, status, category, sort]);

  return (
    <section>
      <div className="filters glass">
        <input className="search" placeholder="🔍 Search complaints…" value={text} onChange={(e) => setText(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{pretty(s)}</option>)}
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_ICONS[c]} {pretty(c)}</option>)}
        </select>
        <div className="seg sm">
          <button className={sort === "new" ? "on" : ""} onClick={() => setSort("new")}>🆕 Latest</button>
          <button className={sort === "top" ? "on" : ""} onClick={() => setSort("top")}>🔥 Trending</button>
        </div>
        {q.isFetching && !q.isLoading && <span className="sync">⟳ syncing</span>}
      </div>

      {q.isLoading ? <Skeletons /> :
        q.isError && !q.data ? <div className="empty glass"><h3>😵 Couldn't load complaints</h3><p className="muted">{q.error.message}</p><button className="btn primary" onClick={() => q.refetch()}>Try again</button></div> :
        items.length === 0 ? (
          <div className="empty glass"><div className="big">🌱</div><h3>{mode === "mine" ? "You haven't reported anything yet" : "Nothing here yet"}</h3>
            <p className="muted">Be the first to make your community better.</p><button className="btn primary" onClick={onNew}>＋ Report an issue</button></div>
        ) : (
          <div className="grid">{items.map((c, i) => <ComplaintCard key={c.id} c={c} auth={auth} index={i} />)}</div>
        )}
    </section>
  );
}
