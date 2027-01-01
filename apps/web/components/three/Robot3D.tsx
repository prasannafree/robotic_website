"use client";

import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import { type ReactNode, useLayoutEffect, useEffect, useMemo, useRef } from "react";
import { CanvasTexture, type Group, type InstancedMesh, Object3D, MathUtils, SRGBColorSpace } from "three";
import { Box, brandColor, Glow, Metal, Rod, Stage } from "./Stage";
import { alloy, Bolts, graphite, rubber, shell } from "./Hardware";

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

function Wheel() {
  const tread = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const block = new Object3D();
    for (let i = 0; i < 30; i++) {
      const angle = i * Math.PI / 15;
      block.position.set(-0.332 * Math.sin(angle), 0.332 * Math.cos(angle), 0);
      block.rotation.z = angle;
      block.updateMatrix();
      tread.current!.setMatrixAt(i, block.matrix);
    }
    tread.current!.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <>
      <Rod radius={0.33} length={0.25} axis="z" {...rubber} />
      <instancedMesh ref={tread} args={[undefined, undefined, 30]}>
        <boxGeometry args={[0.05, 0.034, 0.237]} />
        <Metal {...rubber} />
      </instancedMesh>
      <Rod radius={0.243} length={0.261} axis="z" {...graphite} />
      <Rod radius={0.207} length={0.276} axis="z" {...alloy} />
      <Rod radius={0.166} length={0.286} axis="z" {...graphite} />
      <group position={[0, 0, 0.145]}><Bolts radius={0.124} size={0.018} count={6} /></group>
      <Rod radius={0.078} length={0.31} axis="z" {...alloy} />
      <Rod radius={0.052} length={0.32} axis="z" {...graphite} />
    </>
  );
}

function Mounts({ y }: { y: number }) {
  return [-0.99, 0.99].flatMap((x) => [-0.55, 0.55].map((z) => (
    <group key={x + "/" + z} position={[x, y, z]}>
      <Rod radius={0.058} length={0.082} {...alloy} />
      <Rod radius={0.028} length={0.084} {...rubber} />
    </group>
  )));
}

function Mechanical({ on }: { on: boolean }) {
  return (
    <>
      <Box size={[2.5, 0.32, 1.6]} radius={0.1} {...graphite} />
      <Box size={[2.42, 0.099, 1.55]} position={[0, 0.155, 0]} radius={0.045} {...shell} />
      <Mounts y={0.208} />
      <Box size={[2.27, 0.045, 0.84]} position={[0, 0.2, 0]} radius={0.02} {...alloy} />
      <Box size={[0.16, 0.2, 1.3]} position={[1.3, -0.03, 0]} radius={0.06} {...rubber} />
      {[-0.45, 0.45].map((z) => (
        <Box key={z} size={[0.025, 0.047, 0.235]} position={[1.38, -0.03, z]} radius={0.012}><Glow on={on} /></Box>
      ))}
      <Trim on={on} width={2.51} depth={1.61} y={0.056} />
      {[-0.78, 0.78].flatMap((x) => [-0.89, 0.89].map((z) => (
        <group key={x + "/" + z} position={[x, -0.16, z]} rotation={[0, z < 0 ? Math.PI : 0, 0]}>
          <Wheel />
        </group>
      )))}
    </>
  );
}

function Electronics({ on }: { on: boolean }) {
  return (
    <>
      <Box size={[2.2, 0.07, 1.36]} radius={0.03} color="#095538" metalness={0.26} roughness={0.48} />
      <Trim on={on} width={2.21} depth={1.37} />
      <Mounts y={0.037} />
      <Box size={[0.82, 0.18, 0.91]} position={[-0.53, 0.115, 0]} radius={0.035} {...graphite} />
      <Box size={[0.83, 0.036, 0.92]} position={[-0.53, 0.14, 0]} radius={0.014} color="#c69a56" metalness={0.65} />
      {Array.from({ length: 10 }, (_, i) => (
        <Box key={i} size={[0.047, 0.096, 0.83]} position={[-0.88 + i * 0.078, 0.246, 0]} radius={0.009} {...alloy} />
      ))}
      <Box size={[0.44, 0.05, 0.44]} position={[0.3, 0.059, -0.168]} radius={0.01} {...graphite} />
      <Box size={[0.33, 0.025, 0.33]} position={[0.3, 0.091, -0.168]} radius={0.01} {...rubber} />
      {[0.16, 0.28, 0.4, 0.52, 0.64].map((x) => (
        <Box key={x} size={[0.014, 0.005, 0.32]} position={[x, 0.036, 0.16]} radius={0.002} color="#b48b43" />
      ))}
      {[-0.27, -0.05, 0.17].map((z) => (
        <Box key={z} size={[0.3, 0.088, 0.16]} position={[0.84, 0.078, z]} radius={0.014} {...graphite} />
      ))}
      {[0.1, 0.29, 0.48].map((x) => (
        <group key={x} position={[x, 0.135, 0.42]}>
          <Rod radius={0.077} length={0.19} {...alloy} />
          <Rod radius={0.079} length={0.125} {...graphite} />
        </group>
      ))}
      <Box size={[0.22, 0.148, 0.31]} position={[1, 0.103, 0.38]} radius={0.02} {...alloy} />
      <Box size={[0.02, 0.085, 0.247]} position={[1.11, 0.103, 0.38]} radius={0.01} {...rubber} />
    </>
  );
}

function Autonomy({ on, spin }: { on: boolean; spin: React.RefObject<Group | null> }) {
  return (
    <>
      <Box size={[2.3, 0.108, 1.44]} radius={0.045} {...graphite} />
      <Box size={[2.25, 0.034, 1.39]} position={[0, 0.058, 0]} radius={0.017} {...alloy} />
      <Trim on={on} width={2.31} depth={1.45} />
      <Mounts y={0.076} />
      <group position={[-0.3, 0.022, 0]}>
        <Rod radius={0.374} length={0.112} position={[0, 0.11, 0]} {...graphite} />
        <Rod radius={0.324} length={0.03} position={[0, 0.17, 0]} {...alloy} />
        <group ref={spin} position={[0, 0.27, 0]}>
          <Rod radius={0.297} length={0.175} color="#071416" metalness={0.52} roughness={0.11} />
          {[1, -1].map((side) => (
            <Box key={side} size={[0.032, 0.054, 0.126]} position={[side * 0.29, 0, 0]} radius={0.01}><Glow /></Box>
          ))}
        </group>
        <Rod radius={0.318} length={0.055} position={[0, 0.38, 0]} {...shell} />
        <Rod radius={0.22} length={0.02} position={[0, 0.416, 0]} {...graphite} />
      </group>
      <Box size={[0.22, 0.27, 0.91]} position={[0.87, 0.202, 0]} radius={0.065} {...shell} />
      <Box size={[0.065, 0.223, 0.86]} position={[0.982, 0.202, 0]} radius={0.032} {...graphite} />
      {[-0.262, 0.262].map((z) => (
        <group key={z} position={[1.02, 0.202, z]}>
          <Rod radius={0.097} length={0.052} axis="x" {...alloy} />
          <Rod radius={0.079} length={0.069} axis="x" color="#050606" metalness={0.73} roughness={0.08} />
          <Rod radius={0.037} length={0.071} axis="x"><Glow /></Rod>
        </group>
      ))}
      {[-0.4, 0.4].map((z) => (
        <group key={z} position={[-0.93, 0.26, z]}>
          <Rod radius={0.032} length={0.404} {...rubber} />
          <Rod radius={0.055} length={0.129} position={[0, -0.124, 0]} {...graphite} />
        </group>
      ))}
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
    c.fillStyle = "#0e1915";
    c.fillRect(0, 0, 640, 400);
    c.strokeStyle = "#214535";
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
      <Box size={[2.4, 0.2, 1.52]} radius={0.09} {...graphite} />
      <Box size={[2.375, 0.084, 1.496]} position={[0, 0.083, 0]} radius={0.042} {...shell} />
      <Mounts y={0.099} />
      <Trim on={on} width={2.41} depth={1.53} />
      <Box size={[1.78, 0.072, 1.18]} position={[0, 0.115, 0]} radius={0.02} color="#0b0d0c" metalness={0.5} roughness={0.25} />
      <mesh position={[0, 0.153, 0]} rotation={[-Math.PI / 2, 0, 0]}>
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
    // Centre the stack even when only one gap expands at the top or bottom.
    const gaps = chosen === 0 || chosen === ORDER.length - 1 ? 1 : 2;
    let height = -((ORDER.length - 1) * GAP + gaps * EXTRA) / 2;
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
    <Stage camera={[0, 3.05, 7.83]} lookAt={[0, -0.135, 0]} onReady={onReady}>
      <Robot {...props} />
    </Stage>
  );
}
