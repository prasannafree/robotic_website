"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef } from "react";
import { CanvasTexture, CatmullRomCurve3, type Group, MathUtils, Vector3 } from "three";
import { ARM, solveArm } from "@/lib/arm";
import { Box, brandColor, Glow, Metal, Rod, Stage } from "./Stage";
import { alloy, Bolts, graphite, rubber, shell } from "./Hardware";

const REST = new Vector3(2.46, 1.64, 0.92);
const HALF_PI = Math.PI / 2;

function Ring({ radius, z, width = 0.012 }: { radius: number; z: number; width?: number }) {
  return (
    <mesh position={[0, 0, z]}>
      <torusGeometry args={[radius, width, 10, 96]} />
      <Glow />
    </mesh>
  );
}

function Plinth() {
  const shade = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const c = canvas.getContext("2d")!;
    const gradient = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0.45, "rgba(0,0,0,0.95)");
    gradient.addColorStop(0.58, "rgba(0,0,0,0.72)");
    gradient.addColorStop(0.7, "rgba(6,49,32,0.65)");
    gradient.addColorStop(1, "rgba(6,35,26,0)");
    c.fillStyle = gradient;
    c.fillRect(0, 0, 256, 256);
    return new CanvasTexture(canvas);
  }, []);
  useEffect(() => () => shade.dispose(), [shade]);

  return (
    <>
      <mesh rotation={[-HALF_PI, 0, 0]} position={[0, -0.01, 0]}>
        <planeGeometry args={[3.1, 3.1]} />
        <meshBasicMaterial map={shade} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <Rod radius={0.94} length={0.1} position={[0, 0.05, 0]} {...rubber} />
      <Rod radius={0.96} top={0.91} length={0.09} position={[0, 0.14, 0]} {...graphite} />
      <group rotation={[-HALF_PI, 0, 0]} position={[0, 0.188, 0]}>
        <Bolts radius={0.83} size={0.04} count={12} />
      </group>
      <Rod radius={0.745} top={0.68} length={0.12} position={[0, 0.24, 0]} {...alloy} />
      <Rod radius={0.68} length={0.16} position={[0, 0.36, 0]} {...graphite} />
      <Rod radius={0.686} length={0.023} position={[0, 0.353, 0]}><Glow /></Rod>
      <Rod radius={0.665} top={0.585} length={0.175} position={[0, 0.51, 0]} {...shell} />
      <Rod radius={0.56} length={0.1} position={[0, 0.62, 0]} {...rubber} />
      <pointLight position={[0, 0.36, 0.79]} color={brandColor()} distance={0.65} intensity={0.038} />
    </>
  );
}

function Joint({ radius, depth }: { radius: number; depth: number }) {
  return (
    <group scale={radius}>
      <Rod radius={1} length={depth / radius} axis="z" {...shell} />
      <group position={[0, 0, depth / radius / 2]}>
        <Rod axis="z" radius={0.89} length={0.094} {...rubber} />
        <Rod axis="z" radius={0.835} length={0.114} position={[0, 0, 0.034]} {...alloy} />
        <Rod axis="z" radius={0.785} length={0.12} position={[0, 0, 0.067]} {...graphite} />
        <group position={[0, 0, 0.13]}><Bolts radius={0.687} size={0.055} /></group>
        <Rod axis="z" radius={0.58} length={0.13} position={[0, 0, 0.103]} {...rubber} />
        <Ring radius={0.507} z={0.168} width={0.035} />
        <Rod axis="z" radius={0.438} length={0.107} position={[0, 0, 0.153]} {...graphite} />
        <Rod axis="z" radius={0.32} length={0.065} position={[0, 0, 0.182]} {...alloy} />
        <Rod axis="z" radius={0.293} length={0.048} position={[0, 0, 0.202]} {...graphite} />
        <pointLight position={[0, 0, 0.56]} distance={radius} intensity={0.09 * radius ** 2} color={brandColor()} />
      </group>
    </group>
  );
}

function Loom({ points, radius }: { points: [number, number, number][]; radius: number }) {
  const path = useMemo(() => new CatmullRomCurve3(points.map((p) => new Vector3(...p))), [points]);
  return (
    <mesh castShadow>
      <tubeGeometry args={[path, 48, radius, 12]} />
      <Metal color="#181f22" roughness={0.41} metalness={0.32} />
    </mesh>
  );
}

function UpperArm() {
  return (
    <>
      {[-0.065, 0.065].map((z) => (
        <Loom key={z} radius={0.05} points={[
          [0, 0.27, z], [0.08, 0.53, z], [0.45, 0.64, z], [1.23, 0.6, z], [1.57, 0.46, z], [1.67, 0.22, z],
        ]} />
      ))}
      <Box size={[1.68, 0.59, 0.52]} radius={0.16} position={[0.83, 0, 0]} {...graphite} />
      <Box size={[1.25, 0.64, 0.56]} radius={0.12} position={[0.84, 0, 0]} {...shell} />
      <Box size={[0.8, 0.265, 0.055]} radius={0.026} position={[0.87, 0, 0.273]} {...alloy} />
      <Box size={[0.766, 0.229, 0.05]} radius={0.024} position={[0.87, 0, 0.284]} {...graphite} />
      {Array.from({ length: 7 }, (_, i) => (
        <Box key={i} size={[0.028, 0.15, 0.018]} position={[0.575 + i * 0.061, 0, 0.31]} rotation={[0, 0, -0.34]} radius={0.008} {...rubber} />
      ))}
      <Box size={[0.14, 0.025, 0.015]} position={[1.102, 0, 0.31]} radius={0.006}><Glow /></Box>
      {[0.08, 1.58].map((x) => (
        <Box key={x} size={[0.19, 0.14, 0.24]} radius={0.04} position={[x, 0.354, 0]} {...graphite} />
      ))}
    </>
  );
}

function Forearm() {
  return (
    <>
      <Loom radius={0.034} points={[[0, 0.2, 0], [0.16, 0.43, 0], [0.79, 0.36, 0], [1.12, 0.27, 0], [1.16, 0.14, 0]]} />
      <Rod axis="x" radius={0.261} length={0.52} position={[0.24, 0, 0]} {...graphite} />
      <Rod axis="x" radius={0.274} length={0.04} position={[0.388, 0, 0]} {...alloy} />
      <Rod axis="x" radius={0.268} length={0.026} position={[0.441, 0, 0]}><Glow /></Rod>
      <Rod axis="x" radius={0.258} top={0.175} length={0.67} position={[0.816, 0, 0]} {...shell} />
      <Rod axis="x" radius={0.192} length={0.085} position={[1.144, 0, 0]} {...graphite} />
      <Rod axis="x" radius={0.16} length={0.218} position={[1.257, 0, 0]} {...alloy} />
      {[1.21, 1.25, 1.29].map((x) => <Rod key={x} axis="x" radius={0.164} length={0.013} position={[x, 0, 0]} {...rubber} />)}
      <Rod axis="x" radius={0.19} length={0.126} position={[1.356, 0, 0]} {...graphite} />
    </>
  );
}

function Finger({ sign }: { sign: number }) {
  return (
    <group scale={[1, sign, 1]}>
      <Box size={[0.18, 0.14, 0.225]} position={[0.27, 0.043, 0]} radius={0.026} {...alloy} />
      <Box size={[0.24, 0.096, 0.159]} position={[0.395, 0.074, 0]} rotation={[0, 0, 0.32]} radius={0.024} {...graphite} />
      <Box size={[0.31, 0.1, 0.165]} position={[0.605, 0.087, 0]} rotation={[0, 0, -0.16]} radius={0.025} {...graphite} />
      <Box size={[0.188, 0.058, 0.147]} position={[0.661, 0.004, 0]} radius={0.01} {...rubber} />
      <Rod axis="z" radius={0.039} length={0.244} position={[0.285, 0.043, 0]} {...graphite} />
      <Rod axis="z" radius={0.02} length={0.25} position={[0.285, 0.043, 0]} {...alloy} />
      <Rod axis="z" radius={0.024} length={0.17} position={[0.484, 0.097, 0]} {...alloy} />
    </group>
  );
}

function Arm({ inspect }: { inspect: boolean }) {
  const reduced = useReducedMotion() || inspect;
  const canvas = useThree((state) => state.gl.domElement);
  const yaw = useRef<Group>(null);
  const shoulder = useRef<Group>(null);
  const elbow = useRef<Group>(null);
  const wrist = useRef<Group>(null);
  const upper = useRef<Group>(null);
  const lower = useRef<Group>(null);
  const goal = useRef(REST.clone());
  const tip = useRef(REST.clone());
  const grip = useRef({ goal: 1, now: 1 });
  const following = useRef(false);
  const time = useRef(0);

  useEffect(() => {
    if (reduced) {
      tip.current.copy(REST);
      following.current = false;
      grip.current.goal = grip.current.now = 1;
      return;
    }
    const follow = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      if (!box.width) return;
      const x = MathUtils.clamp((event.clientX - box.left) / box.width, 0, 1);
      const y = MathUtils.clamp((event.clientY - box.top) / box.height, 0, 1);
      // Limit travel to a reachable arc in front of the base, clear of the camera edges.
      following.current = true;
      goal.current.set(2.63 - 1.42 * x, 3.05 - 2.37 * y, 0.76 + 0.82 * x);
    };
    const close = (event: PointerEvent) => {
      follow(event);
      grip.current.goal = 0;
    };
    const open = () => { grip.current.goal = 1; };
    const reset = () => {
      following.current = false;
      open();
    };
    canvas.addEventListener("pointermove", follow);
    canvas.addEventListener("pointerleave", reset);
    canvas.addEventListener("pointerdown", close);
    canvas.addEventListener("pointercancel", reset);
    window.addEventListener("pointerup", open);
    window.addEventListener("blur", reset);
    return () => {
      canvas.removeEventListener("pointermove", follow);
      canvas.removeEventListener("pointerleave", reset);
      canvas.removeEventListener("pointerdown", close);
      canvas.removeEventListener("pointercancel", reset);
      window.removeEventListener("pointerup", open);
      window.removeEventListener("blur", reset);
    };
  }, [reduced, canvas]);

  useFrame((_, elapsed) => {
    const delta = Math.min(elapsed, 0.05);
    if (!following.current) {
      time.current += delta;
      goal.current.set(REST.x + Math.sin(time.current * 0.58) * 0.12, REST.y + Math.sin(time.current * 0.86) * 0.165, REST.z);
    }
    tip.current.lerp(goal.current, 1 - Math.exp(-5 * delta));
    const pose = solveArm(reduced ? REST : tip.current);
    yaw.current!.rotation.y = pose.yaw;
    shoulder.current!.rotation.z = pose.shoulder;
    elbow.current!.rotation.z = pose.elbow;
    wrist.current!.rotation.x = 0.54 + pose.yaw * 0.24;
    grip.current.now = MathUtils.damp(grip.current.now, grip.current.goal, 18, delta);
    upper.current!.position.y = 0.03 + (reduced ? 1 : grip.current.now) * 0.15;
    lower.current!.position.y = -upper.current!.position.y;
  });

  return (
    <group position={[0.96, 0, 0]} scale={[-1, 1, 1]}>
      <Plinth />
      <group ref={yaw}>
        <Rod radius={0.555} length={0.115} position={[0, 0.686, 0]} {...graphite} />
        {[-0.34, 0.34].map((z) => (
          <Box key={z} size={[0.65, 0.62, 0.215]} position={[0, 0.953, z]} radius={0.09} {...shell} />
        ))}
        <group position={[0, ARM.shoulderHeight, 0]}>
          <Joint radius={0.421} depth={0.94} />
          <group ref={shoulder}>
            <UpperArm />
            <group position={[ARM.upper, 0, 0]} ref={elbow}>
              <Joint radius={0.361} depth={0.736} />
              <Forearm />
              <group position={[ARM.fore, 0, 0]} ref={wrist}>
                <Rod axis="x" radius={0.163} length={0.057} position={[0.062, 0, 0]} {...alloy} />
                <Box size={[0.176, 0.527, 0.31]} position={[0.153, 0, 0]} radius={0.037} {...graphite} />
                <Box size={[0.094, 0.452, 0.33]} position={[0.169, 0, 0]} radius={0.023} {...alloy} />
                <Box size={[0.03, 0.19, 0.335]} position={[0.169, 0, 0]} radius={0.009} {...rubber} />
                <group ref={upper}><Finger sign={1} /></group>
                <group ref={lower}><Finger sign={-1} /></group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

export default function Arm3D({ onReady, inspect }: { inspect: boolean; onReady: () => void }) {
  return (
    <Stage camera={[0, 3.14, 7.5]} lookAt={[0, 1.43, 0]} fov={32} still={inspect} onReady={onReady}>
      <Arm inspect={inspect} />
    </Stage>
  );
}
