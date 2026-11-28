import { useRef } from "react";

/** CSS 3D tilt + moving glare that follows the cursor. */
export default function TiltCard({ children, max = 5, className = "" }) {
  const ref = useRef(null);
  const move = (e) => {
    const el = ref.current, r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(1000px) rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg)`;
    el.style.setProperty("--gx", px * 100 + "%");
    el.style.setProperty("--gy", py * 100 + "%");
  };
  const leave = () => { ref.current.style.transform = ""; };
  return <div ref={ref} className={"tilt " + className} onMouseMove={move} onMouseLeave={leave}>{children}</div>;
}
