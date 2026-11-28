import { useState } from "react";
import { imgSrc } from "../api";
import { STATUSES, pretty, timeAgo } from "../utils";
import { useDelete, useReanalyze, useStatus, useUpvote } from "../hooks/useComplaints";
import { CategoryChip, PriorityBadge, StatusBadge } from "./Badges.jsx";
import TiltCard from "./TiltCard.jsx";
import CommentSection from "./CommentSection.jsx";
import Lightbox from "./Lightbox.jsx";

export default function ComplaintCard({ c, auth, index }) {
  const isAdmin = auth.role === "ADMIN";
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const upvote = useUpvote(), status = useStatus(), reanalyze = useReanalyze(), del = useDelete();
  const img = imgSrc(c.imageUrl);

  return (
    <TiltCard>
      <article className={`ccard pri-${c.priority}`} style={{ animationDelay: Math.min(index, 8) * 60 + "ms" }}>
        {img && <div className="ccard-img" onClick={() => setZoom(true)}><img src={img} alt={c.title} loading="lazy" /><span>🔍 View</span></div>}
        <div className="ccard-body">
          <div className="row between">
            <div className="row wrap"><CategoryChip c={c.category} /><PriorityBadge p={c.priority} /></div>
            <StatusBadge s={c.status} />
          </div>
          <h3>{c.title}</h3>
          <p className="desc">{c.description}</p>
          {c.aiSummary && <div className="ai">🤖 <span>{c.aiSummary}</span></div>}
          <div className="meta">
            <span>👤 {c.residentName}{c.residentEmail === auth.email && <em className="you">you</em>}</span>
            {c.location && <span>📍 {c.location}</span>}
            <span>🕒 {timeAgo(c.createdAt)}</span>
          </div>

          <div className="actions">
            <button className={"pill me-too" + (c.upvotedByMe ? " on" : "")} onClick={() => upvote.mutate(c.id)}>
              🙋 Me too · {c.upvotes}
            </button>
            <button className={"pill" + (open ? " on" : "")} onClick={() => setOpen(!open)}>💬 {c.comments.length}</button>
          </div>

          {isAdmin && (
            <div className="admin-bar">
              <select value={c.status} onChange={(e) => status.mutate({ id: c.id, status: e.target.value })}>
                {STATUSES.map((s) => <option key={s} value={s}>{pretty(s)}</option>)}
              </select>
              <button className="btn ghost sm" onClick={() => reanalyze.mutate(c.id)} disabled={reanalyze.isPending}>{reanalyze.isPending ? "Analysing…" : "✨ Re-run AI"}</button>
              <button className="btn danger sm" onClick={() => window.confirm("Delete this complaint?") && del.mutate(c.id)}>🗑</button>
            </div>
          )}
          {open && <CommentSection c={c} />}
        </div>
      </article>
      {zoom && <Lightbox src={img} onClose={() => setZoom(false)} />}
    </TiltCard>
  );
}
