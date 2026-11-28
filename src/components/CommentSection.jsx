import { useState } from "react";
import { useComment } from "../hooks/useComplaints";
import { timeAgo } from "../utils";

export default function CommentSection({ c }) {
  const [text, setText] = useState("");
  const comment = useComment();

  const send = (e) => {
    e.preventDefault();
    const message = text.trim();
    if (!message) return;
    comment.mutate({ id: c.id, message }, { onSuccess: () => setText("") });
  };

  return (
    <div className="comments">
      {c.comments.length === 0 && <p className="muted small">Be the first to share your opinion 💬</p>}
      {c.comments.map((m) => {
        const admin = m.author.endsWith("(Admin)");
        return (
          <div key={m.id} className={"comment" + (admin ? " admin" : "")}>
            <div className="mini-avatar">{m.author[0]}</div>
            <div><b>{m.author}</b> <small>{timeAgo(m.createdAt)}</small><p>{m.message}</p></div>
          </div>
        );
      })}
      <form className="row" onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Share your opinion or advice…" maxLength={1000} />
        <button className="btn primary sm" disabled={comment.isPending}>{comment.isPending ? "…" : "Send"}</button>
      </form>
    </div>
  );
}
