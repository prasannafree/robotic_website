"use client";

import { Canvas, extend, useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Color, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Vector2 } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const RoundedBox = extend(RoundedBoxGeometry);

/** Reads the brand colour from globals.css, so the 3D scenes follow the theme. */
export function brandColor() {
  return getComputedStyle(document.documentElement).getPropertyValue("--color-brand").trim() || "#36df84";
}

type V3 = [number, number, number];
type Finish = { color?: string; metalness?: number; roughness?: number };

export function Metal({ color = "#444d54", metalness = 0.78, roughness = 0.28 }: Finish) {
  return <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />;
}

/** Flat, unlit brand colour that reads as a light. */
export function Glow({ on = true }: { on?: boolean }) {
  return <meshBasicMaterial color={on ? new Color(brandColor()).multiplyScalar(1.65) : "#25342e"} toneMapped={false} />;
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
  // Round over the machined edges so the studio lights catch the silhouette.
  const profile = useMemo(() => {
    const end = top ?? radius;
    const h = length / 2;
    const b = Math.min(h * 0.42, radius * 0.12, end * 0.12, 0.024);
    return [
      [0, -h], [radius - b, -h], [radius - 0.28 * b, -h + 0.28 * b], [radius, -h + b],
      [end, h - b], [end - 0.28 * b, h - 0.28 * b], [end - b, h], [0, h],
    ].map(([x, y]) => new Vector2(x, y));
  }, [radius, top, length]);
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <latheGeometry args={[profile, radius < 0.1 ? 20 : radius < 0.4 ? 56 : 88]} />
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
    // Long softboxes give continuous highlights along the metalwork.
    const panel = (pos: V3, width: number, height: number, color: string, strength: number) => {
      const light = new Mesh(new PlaneGeometry(width, height), new MeshBasicMaterial({
        color: new Color(color).multiplyScalar(strength),
      }));
      light.position.set(...pos);
      light.lookAt(0, 3.5, 0);
      room.add(light);
    };
    panel([-6, 8, 3], 3, 9, "#f1f7ff", 9);
    panel([4, 5, -4], 2, 10, brandColor(), 16);
    panel([1, 10, 0], 9, 3, "#ffffff", 6);
    const map = generator.fromScene(room, 0.02);
    scene.environment = map.texture;
    scene.environmentIntensity = 0.58;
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
      <directionalLight position={[-4, 7, 4]} intensity={2.5} color="#f2f7ff" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.012} shadow-radius={3}>
        <orthographicCamera attach="shadow-camera" args={[-4, 4, 4, -4, 0.5, 16]} />
      </directionalLight>
      <directionalLight position={[4, 1, 6]} intensity={0.6} color="#d4e3ff" />
      <directionalLight position={[3, 4, -4]} intensity={4.5} color={brandColor()} />
      <directionalLight position={[-3, 4, -5]} intensity={3.4} color="#e4eeff" />
    </>
  );
}

type Props = { still?: boolean; camera: V3; lookAt: V3; fov?: number; onReady: () => void; children: ReactNode };

/** Reports once the first frames are on screen. */
function FirstFrame({ onReady, still }: { still: boolean; onReady: () => void }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [still, invalidate]);
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current < 3) invalidate();
    if (frames.current === 3) onReady();
  });
  return null;
}

/** Shared canvas. It stops drawing while off screen and holds still for reduced motion. */
export function Stage({ still = false, camera, lookAt, fov = 34, onReady, children }: Props) {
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
        dpr={[1.25, 2]}
        frameloop={!visible ? "never" : reduced || still ? "demand" : "always"}
        camera={{ position: camera, fov, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true }}
        style={{ touchAction: "pan-y" }}
        onCreated={({ camera: lens }) => lens.lookAt(...lookAt)}
      >
        <Studio />
        {children}
        <FirstFrame still={still} onReady={onReady} />
      </Canvas>
    </div>
  );
}
