"use client";

import { Canvas, extend, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { PMREMGenerator } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const RoundedBox = extend(RoundedBoxGeometry);

/** Reads the brand colour from globals.css, so the 3D scenes follow the theme. */
export function brandColor() {
  return getComputedStyle(document.documentElement).getPropertyValue("--color-brand").trim() || "#1fc767";
}

type V3 = [number, number, number];
type Finish = { color?: string; metalness?: number; roughness?: number };

export function Metal({ color = "#3b433e", metalness = 0.85, roughness = 0.34 }: Finish) {
  return <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />;
}

/** Flat, unlit brand colour that reads as a light. */
export function Glow({ on = true }: { on?: boolean }) {
  return <meshBasicMaterial color={on ? brandColor() : "#2f3833"} toneMapped={false} />;
}

export function Box({ size, position, rotation, radius = 0.05, children, ...finish }: { size: V3; position?: V3; rotation?: V3; radius?: number; children?: ReactNode } & Finish) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <RoundedBox args={[...size, 3, radius]} />
      {children ?? <Metal {...finish} />}
    </mesh>
  );
}

/** A cylinder along the y axis, or along z or x when told. */
export function Rod({ radius, top, length, position, axis = "y", children, ...finish }: { radius: number; top?: number; length: number; position?: V3; axis?: "x" | "y" | "z"; children?: ReactNode } & Finish) {
  const rotation: V3 = axis === "z" ? [Math.PI / 2, 0, 0] : axis === "x" ? [0, 0, -Math.PI / 2] : [0, 0, 0];
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <cylinderGeometry args={[top ?? radius, radius, length, 48]} />
      {children ?? <Metal {...finish} />}
    </mesh>
  );
}

/** Soft studio reflections, generated on the device. */
function Studio() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const map = generator.fromScene(room, 0.04);
    scene.environment = map.texture;
    scene.environmentIntensity = 0.8;
    invalidate();
    generator.dispose();
    room.dispose();
    return () => {
      scene.environment = null;
      map.dispose();
    };
  }, [gl, scene, invalidate]);

  return (
    <>
      <directionalLight position={[3, 6, 5]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.03}>
        <orthographicCamera attach="shadow-camera" args={[-4, 4, 4, -4, 0.5, 16]} />
      </directionalLight>
      <directionalLight position={[-1, 2, 8]} intensity={0.9} />
      <pointLight position={[-4, 2.5, -3]} intensity={45} color={brandColor()} />
    </>
  );
}

type Props = { camera: V3; lookAt: V3; fov?: number; onReady: () => void; children: ReactNode };

/** Reports once the first frames are on screen. */
function FirstFrame({ onReady }: { onReady: () => void }) {
  const invalidate = useThree((state) => state.invalidate);
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current < 3) invalidate();
    if (frames.current === 3) onReady();
  });
  return null;
}

/** Shared canvas. It stops drawing while off screen and holds still for reduced motion. */
export function Stage({ camera, lookAt, fov = 34, onReady, children }: Props) {
  const reduced = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "100px" });
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className="size-full">
      <Canvas
        shadows="percentage"
        dpr={[1, 1.75]}
        frameloop={!visible ? "never" : reduced ? "demand" : "always"}
        camera={{ position: camera, fov }}
        gl={{ antialias: true, alpha: true }}
        style={{ touchAction: "pan-y" }}
        onCreated={({ camera: lens }) => lens.lookAt(...lookAt)}
      >
        <Studio />
        {children}
        <FirstFrame onReady={onReady} />
      </Canvas>
    </div>
  );
}
