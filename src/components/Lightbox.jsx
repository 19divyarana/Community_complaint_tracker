import { useEffect } from "react";
import { createPortal } from "react-dom";

export default function Lightbox({ src, onClose }) {
  useEffect(() => {
    const h = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return createPortal(
    <div className="lightbox" onClick={onClose}><img src={src} alt="Complaint" /><button className="icon close">✕</button></div>,
    document.body
  );
}
