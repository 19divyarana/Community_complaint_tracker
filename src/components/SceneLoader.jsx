import { Component, lazy, Suspense } from "react";

// three.js is large -> load it lazily so the app shell appears immediately
const Scene3D = lazy(() => import("./Scene3D.jsx"));

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function SceneLoader({ hue, className = "" }) {
  const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const fallback = <div className="scene-fallback">🏙️</div>;
  return (
    <div className={"scene " + className}>
      {reduce ? fallback : (
        <Boundary fallback={fallback}>
          <Suspense fallback={<div className="scene-fallback pulse">🏙️</div>}>
            <Scene3D hue={hue} />
          </Suspense>
        </Boundary>
      )}
    </div>
  );
}
