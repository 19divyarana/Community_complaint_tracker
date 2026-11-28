import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, Stars } from "@react-three/drei";

const rnd = (i) => { const x = Math.sin(i * 9301 + 49297) * 233280; return x - Math.floor(x); };

/** A tiny procedural neighbourhood that takes the colour of the community. */
function City({ hue }) {
  const group = useRef();
  const buildings = useMemo(() => {
    const out = [];
    for (let x = 0; x < 8; x++) for (let z = 0; z < 8; z++) {
      const d = Math.hypot(x - 3.5, z - 3.5);
      if (d > 3.7) continue;
      const r = rnd(x * 13 + z * 7);
      out.push({ x: (x - 3.5) * 0.6, z: (z - 3.5) * 0.6, h: 0.45 + r * 2.4 * (1 - d / 5.5), w: 0.34 + rnd(x + z * 5) * 0.14, shift: Math.floor(r * 3) });
    }
    return out;
  }, []);
  useFrame((_, dt) => { group.current.rotation.y += dt * 0.18; });

  return (
    <group ref={group}>
      <mesh position={[0, -0.09, 0]}>
        <cylinderGeometry args={[2.6, 2.8, 0.18, 64]} />
        <meshStandardMaterial color={`hsl(${hue},45%,20%)`} metalness={0.6} roughness={0.3} />
      </mesh>
      {buildings.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2, b.z]}>
          <boxGeometry args={[b.w, b.h, b.w]} />
          <meshStandardMaterial color={`hsl(${(hue + b.shift * 28) % 360},70%,${50 + b.shift * 7}%)`}
            emissive={`hsl(${hue},85%,38%)`} emissiveIntensity={0.35} roughness={0.35} metalness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

/** Floating "issue" pins hovering above the city. */
function Pins() {
  const pins = [[-1.2, 2.9, 0.6], [1.4, 3.3, -0.8], [0.2, 3.7, 1.4]];
  return pins.map((p, i) => (
    <Float key={i} speed={2 + i * 0.5} floatIntensity={1.4} rotationIntensity={1.5}>
      <mesh position={p}>
        <octahedronGeometry args={[0.2]} />
        <meshStandardMaterial color="#ff5d73" emissive="#ff2d55" emissiveIntensity={1.1} />
      </mesh>
    </Float>
  ));
}

export default function Scene3D({ hue = 220 }) {
  return (
    <Canvas camera={{ position: [5, 4, 6], fov: 40 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 8, 4]} intensity={1.5} />
      <pointLight position={[-4, 3, -2]} intensity={25} color={`hsl(${(hue + 60) % 360},90%,65%)`} />
      <Stars radius={30} depth={20} count={700} factor={2.6} fade speed={1} />
      <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.35}>
        <City hue={hue} />
        <Pins />
      </Float>
      <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={0.7} maxPolarAngle={1.4} />
    </Canvas>
  );
}
