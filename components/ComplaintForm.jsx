import { useEffect, useRef, useState } from "react";
import { useCreate } from "../hooks/useComplaints";
import { toast } from "../toast";

export default function ComplaintForm({ onClose, onDone }) {
  const create = useCreate();
  const fileRef = useRef(null);
  const [f, setF] = useState({ title: "", description: "", location: "" });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [drag, setDrag] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const pick = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast("Please choose an image file", "err");
    if (file.size > 5 * 1024 * 1024) return toast("Image must be under 5 MB", "err");
    setFile(file); setPreview(URL.createObjectURL(file));
  };

  const submit = (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("title", f.title); fd.append("description", f.description); fd.append("location", f.location);
    if (file) fd.append("image", file);
    create.mutate(fd, { onSuccess: onDone });
  };

  return (
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal glass" onSubmit={submit}>
        <div className="row between"><h2>Report an issue</h2><button type="button" className="icon" onClick={onClose}>✕</button></div>
        <input placeholder="What's the problem? (e.g. No water in Block B)" value={f.title} onChange={set("title")} required maxLength={150} />
        <textarea placeholder="Describe it so neighbours and the admin understand…" value={f.description} onChange={set("description")} required maxLength={2000} />
        <input placeholder="📍 Location (optional)" value={f.location} onChange={set("location")} maxLength={200} />

        <div className={"drop" + (drag ? " drag" : "")} onClick={() => fileRef.current.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}>
          {preview ? <img src={preview} alt="preview" /> : <p>📷 Drop a photo here or <u>browse</u><br /><small>JPG, PNG, WEBP or GIF · max 5 MB</small></p>}
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files[0])} />
        </div>
        {preview && <button type="button" className="btn ghost sm" onClick={() => { setFile(null); setPreview(null); }}>Remove photo</button>}

        <button className="btn primary wide" disabled={create.isPending}>
          {create.isPending ? "🤖 AI is analysing your complaint…" : "Submit complaint"}
        </button>
      </form>
    </div>
  );
}
