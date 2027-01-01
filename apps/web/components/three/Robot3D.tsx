"use client";

import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useMemo, useRef } from "react";
import { CanvasTexture, type Group, MathUtils, SRGBColorSpace } from "three";
import { Box, brandColor, Glow, Rod, Stage } from "./Stage";

export type RobotProps = { active: string; onSelect: (id: string) => void };

// Bottom to top. The ids match content/solutions.ts.
const ORDER = ["mechanical", "electronics", "autonomy", "software"];
const GAP = 0.72;
const EXTRA = 0.32; // added around the chosen layer

/** The strip of light around a layer. It turns on when the layer is chosen. */
function Trim({ on, width, depth, y = 0 }: { on: boolean; width: number; depth: number; y?: number }) {
  return (
    <>
      {[1, -1].map((side) => (
        <group key={side}>
          <mesh position={[0, y, (side * depth) / 2]}><boxGeometry args={[width - 0.3, 0.035, 0.02]} /><Glow on={on} /></mesh>
          <mesh position={[(side * width) / 2, y, 0]}><boxGeometry args={[0.02, 0.035, depth - 0.3]} /><Glow on={on} /></mesh>
        </group>
      ))}
    </>
  );
}

function Mechanical({ on }: { on: boolean }) {
  return (
    <>
      <Box size={[2.5, 0.32, 1.6]} radius={0.1} color="#39413c" />
      <Box size={[0.16, 0.2, 1.3]} position={[1.3, -0.03, 0]} radius={0.06} color="#141716" metalness={0.2} roughness={0.7} />
      <Trim on={on} width={2.51} depth={1.61} />
      {[-0.78, 0.78].flatMap((x) => [-0.88, 0.88].map((z) => (
        <group key={`${x}${z}`} position={[x, -0.16, z]}>
          <Rod radius={0.34} length={0.24} axis="z" color="#131514" metalness={0.05} roughness={0.85} />
          <Rod radius={0.19} length={0.27} axis="z" color="#7b8780" />
          <Rod radius={0.07} length={0.3} axis="z" color="#232826" />
        </group>
      )))}
    </>
  );
}

function Electronics({ on }: { on: boolean }) {
  return (
    <>
      <Box size={[2.2, 0.07, 1.36]} radius={0.03} color="#0f4a28" metalness={0.2} roughness={0.55} />
      <Trim on={on} width={2.21} depth={1.37} />
      <Box size={[0.86, 0.26, 0.96]} position={[-0.58, 0.17, 0]} radius={0.05} color="#1b1f1d" metalness={0.4} roughness={0.5} />
      <Box size={[0.87, 0.07, 0.97]} position={[-0.58, 0.19, 0]} radius={0.02} color="#c9a24a" metalness={0.5} />
      <Box size={[0.42, 0.06, 0.42]} position={[0.34, 0.07, -0.16]} radius={0.01} color="#0b0d0c" metalness={0.4} />
      <Box size={[0.26, 0.05, 0.16]} position={[0.84, 0.06, -0.3]} radius={0.01} color="#0b0d0c" metalness={0.4} />
      <Box size={[0.16, 0.05, 0.26]} position={[0.84, 0.06, 0.1]} radius={0.01} color="#0b0d0c" metalness={0.4} />
      {[0.14, 0.32, 0.5].map((x) => <Rod key={x} radius={0.06} length={0.19} position={[x, 0.12, 0.42]} color="#aab4ae" />)}
      <Box size={[0.14, 0.13, 0.42]} position={[1.0, 0.09, 0.42]} radius={0.02} color="#e9eeeb" metalness={0} roughness={0.6} />
    </>
  );
}

function Autonomy({ on, spin }: { on: boolean; spin: React.RefObject<Group | null> }) {
  return (
    <>
      <Box size={[2.3, 0.1, 1.44]} radius={0.05} color="#2c322f" />
      <Trim on={on} width={2.31} depth={1.45} />
      <group position={[-0.35, 0, 0]}>
        <Rod radius={0.34} length={0.12} position={[0, 0.11, 0]} color="#3b433e" />
        <group ref={spin} position={[0, 0.27, 0]}>
          <Rod radius={0.28} length={0.2} color="#0d0f0e" metalness={0.5} roughness={0.15} />
          <Box size={[0.03, 0.09, 0.2]} position={[0.275, 0, 0]} radius={0.01}><Glow /></Box>
        </group>
        <Rod radius={0.29} length={0.05} position={[0, 0.39, 0]} color="#4a544e" />
      </group>
      <Box size={[0.18, 0.22, 0.86]} position={[0.92, 0.17, 0]} radius={0.06} color="#3b433e" />
      {[-0.27, 0.27].map((z) => (
        <group key={z} position={[1.02, 0.17, z]}>
          <Rod radius={0.08} length={0.05} axis="x" color="#050606" metalness={0.9} roughness={0.08} />
          <Rod radius={0.03} length={0.06} axis="x"><Glow /></Rod>
        </group>
      ))}
      {[-0.55, 0.55].map((z) => <Rod key={z} radius={0.022} length={0.42} position={[-0.98, 0.25, z]} color="#131514" />)}
    </>
  );
}

/** A picture of a map with a planned route, shown on the robot's screen. */
function useScreen() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 400;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#07100b";
    c.fillRect(0, 0, 640, 400);
    c.strokeStyle = "#163323";
    c.lineWidth = 2;
    for (let x = 0; x <= 640; x += 40) c.strokeRect(x, -5, 0, 410);
    for (let y = 0; y <= 400; y += 40) c.strokeRect(-5, y, 650, 0);
    c.strokeStyle = "#a7b1ab";
    c.lineWidth = 9;
    c.stroke(new Path2D("M40 40H600V360H40V40M240 40V180M240 260V360M420 130V360"));
    c.strokeStyle = brandColor();
    c.lineWidth = 12;
    c.lineJoin = c.lineCap = "round";
    c.stroke(new Path2D("M120 300V220H330V85H510V290"));
    c.fillStyle = brandColor();
    c.fill(new Path2D("M120 276a24 24 0 1 0 .1 0"));
    c.fillStyle = "#f3f6f4";
    c.fill(new Path2D("M510 272a18 18 0 1 0 .1 0"));
    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    result.anisotropy = 8;
    return result;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

function Software({ on }: { on: boolean }) {
  const screen = useScreen();
  return (
    <>
      <Box size={[2.4, 0.2, 1.52]} radius={0.09} color="#39413c" />
      <Trim on={on} width={2.41} depth={1.53} />
      <Box size={[1.72, 0.05, 1.14]} position={[0, 0.115, 0]} radius={0.02} color="#0b0d0c" metalness={0.5} roughness={0.25} />
      <mesh position={[0, 0.144, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.6, 1]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
    </>
  );
}

function Robot({ active, onSelect }: RobotProps) {
  const reduced = useReducedMotion();
  const canvas = useThree((state) => state.gl.domElement);
  const invalidate = useThree((state) => state.invalidate);
  const body = useRef<Group>(null);
  const layers = useRef<(Group | null)[]>([]);
  const spin = useRef<Group>(null);
  const turn = useRef({ goal: 0, now: 0, time: 0 });
  const started = useRef(false);

  useEffect(() => invalidate(), [active, invalidate]);

  useEffect(() => {
    let last: number | null = null;
    const down = (event: PointerEvent) => void (last = event.clientX);
    const move = (event: PointerEvent) => {
      if (last === null) return;
      turn.current.goal += (event.clientX - last) * 0.01;
      last = event.clientX;
      invalidate();
    };
    const up = () => void (last = null);
    canvas.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      canvas.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      canvas.style.cursor = "";
    };
  }, [canvas, invalidate]);

  useFrame((_, elapsed) => {
    const delta = Math.min(elapsed, 0.05);
    const ease = (from: number, to: number, speed: number) => (reduced || !started.current ? to : MathUtils.damp(from, to, speed, delta));
    const chosen = ORDER.indexOf(active);
    let height = -((ORDER.length - 1) * GAP) / 2 - EXTRA;
    ORDER.forEach((_, index) => {
      if (index) height += GAP + (index === chosen || index - 1 === chosen ? EXTRA : 0);
      const layer = layers.current[index];
      if (!layer) return;
      layer.position.y = ease(layer.position.y, height, 6);
      layer.scale.setScalar(ease(layer.scale.x, index === chosen ? 1.08 : 1, 6));
    });
    started.current = true;
    if (!reduced) turn.current.time += delta;
    turn.current.now = ease(turn.current.now, turn.current.goal, 8);
    if (body.current) body.current.rotation.y = -0.62 + turn.current.now + Math.sin(turn.current.time * 0.35) * 0.28;
    if (spin.current && !reduced) spin.current.rotation.y += delta * 4;
  });

  const parts: Record<string, ReactNode> = {
    mechanical: <Mechanical on={active === "mechanical"} />,
    electronics: <Electronics on={active === "electronics"} />,
    autonomy: <Autonomy on={active === "autonomy"} spin={spin} />,
    software: <Software on={active === "software"} />,
  };

  return (
    <group ref={body} rotation={[0, -0.62, 0]}>
      {ORDER.map((id, index) => (
        <group
          key={id}
          ref={(group) => void (layers.current[index] = group)}
          position={[0, (index - 1.5) * GAP, 0]}
          onClick={(event: ThreeEvent<MouseEvent>) => {
            event.stopPropagation();
            if (event.delta < 6) onSelect(id); // a longer move is a drag
          }}
          onPointerOver={() => void (canvas.style.cursor = "pointer")}
          onPointerOut={() => void (canvas.style.cursor = "grab")}
        >
          {parts[id]}
        </group>
      ))}
    </group>
  );
}

export default function Robot3D({ onReady, ...props }: RobotProps & { onReady: () => void }) {
  return (
    <Stage camera={[0, 3.1, 7.4]} lookAt={[0, 0, 0]} onReady={onReady}>
      <Robot {...props} />
    </Stage>
  );
}
