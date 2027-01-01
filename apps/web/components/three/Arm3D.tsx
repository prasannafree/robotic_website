"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef } from "react";
import { CanvasTexture, CatmullRomCurve3, type Group, MathUtils, Plane, Raycaster, Vector2, Vector3 } from "three";
import { ARM, solveArm } from "@/lib/arm";
import { Box, brandColor, Glow, Rod, Stage } from "./Stage";

const OFFSET = -0.95; // moves the base left so the arm can reach right
const DEPTH = 0.9; // how far in front of the base the gripper works
const REST = new Vector3(1.75, 2.15, DEPTH);

function Ring({ radius, z }: { radius: number; z: number }) {
  return (
    <mesh position={[0, 0, z]}>
      <torusGeometry args={[radius, radius * 0.12, 12, 64]} />
      <Glow />
    </mesh>
  );
}

/** Green light pooling on the floor under the arm. */
function FloorGlow() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const context = canvas.getContext("2d")!;
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, "rgba(255,255,255,0.42)");
    gradient.addColorStop(0.5, "rgba(255,255,255,0.1)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
    return new CanvasTexture(canvas);
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
      <planeGeometry args={[5.2, 5.2]} />
      <meshBasicMaterial map={texture} color={brandColor()} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function Cable() {
  const curve = useMemo(
    () => new CatmullRomCurve3([[0, 0.2], [0.3, 0.46], [0.9, 0.5], [1.4, 0.38], [1.62, 0.16]].map(([x, y]) => new Vector3(x, y, 0))),
    [],
  );
  return (
    <mesh castShadow>
      <tubeGeometry args={[curve, 40, 0.045, 10]} />
      <meshStandardMaterial color="#0c0e0d" roughness={0.7} />
    </mesh>
  );
}

function Arm() {
  const reduced = useReducedMotion();
  const camera = useThree((state) => state.camera);
  const canvas = useThree((state) => state.gl.domElement);
  const yaw = useRef<Group>(null);
  const shoulder = useRef<Group>(null);
  const elbow = useRef<Group>(null);
  const wrist = useRef<Group>(null);
  const upperFinger = useRef<Group>(null);
  const lowerFinger = useRef<Group>(null);
  const marker = useRef<Group>(null);
  const goal = useRef(REST.clone());
  const now = useRef(REST.clone());
  const grip = useRef({ goal: 1, now: 1 });
  const following = useRef(false);
  const time = useRef(0);

  useEffect(() => {
    if (reduced) return;
    const ray = new Raycaster();
    const plane = new Plane(new Vector3(0, 0, 1), -DEPTH);
    const hit = new Vector3();
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      if (box.bottom < 0 || !box.width) return;
      ray.setFromCamera(new Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2), camera);
      if (!ray.ray.intersectPlane(plane, hit)) return;
      following.current = true;
      goal.current.set(MathUtils.clamp(hit.x - OFFSET, -1.5, 2.9), MathUtils.clamp(hit.y, 0.35, 3.7), DEPTH);
    };
    const close = () => void (grip.current.goal = 0);
    const open = () => void (grip.current.goal = 1);
    window.addEventListener("pointermove", follow, { passive: true });
    window.addEventListener("pointerdown", close);
    window.addEventListener("pointerup", open);
    window.addEventListener("pointercancel", open);
    return () => {
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("pointerup", open);
      window.removeEventListener("pointercancel", open);
    };
  }, [reduced, camera, canvas]);

  useFrame((_, elapsed) => {
    const delta = Math.min(elapsed, 0.05);
    if (!reduced && !following.current) {
      time.current += delta;
      goal.current.set(REST.x + Math.sin(time.current * 0.6) * 0.6, REST.y + Math.sin(time.current * 1.1) * 0.5, DEPTH);
    }
    for (const axis of ["x", "y", "z"] as const) now.current[axis] = MathUtils.damp(now.current[axis], goal.current[axis], 4.5, delta);
    grip.current.now = MathUtils.damp(grip.current.now, grip.current.goal, 14, delta);

    const pose = solveArm(now.current);
    if (yaw.current) yaw.current.rotation.y = pose.yaw;
    if (shoulder.current) shoulder.current.rotation.z = pose.shoulder;
    if (elbow.current) elbow.current.rotation.z = pose.elbow;
    if (wrist.current) wrist.current.rotation.x = pose.yaw * 0.4 + 0.5;
    if (upperFinger.current) upperFinger.current.position.y = 0.06 + grip.current.now * 0.09;
    if (lowerFinger.current) lowerFinger.current.position.y = -0.06 - grip.current.now * 0.09;
    if (marker.current) {
      marker.current.position.copy(goal.current);
      marker.current.rotation.z += reduced ? 0 : delta * 0.5;
    }
  });

  return (
    <group position={[OFFSET, 0, 0]}>
      <FloorGlow />
      <Rod radius={1.02} top={0.94} length={0.16} position={[0, 0.08, 0]} color="#262c29" />
      <mesh position={[0, 0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.8, 0.022, 12, 96]} />
        <Glow />
      </mesh>
      <Rod radius={0.76} top={0.66} length={0.26} position={[0, 0.28, 0]} />

      <group ref={yaw}>
        <Rod radius={0.6} length={0.26} position={[0, 0.53, 0]} color="#2a302d" />
        {[-0.38, 0.38].map((z) => <Box key={z} size={[0.62, 0.95, 0.14]} position={[0, 1.02, z]} radius={0.06} />)}

        <group position={[0, ARM.shoulderHeight, 0]}>
          <Rod radius={0.36} length={1} axis="z" color="#3a423d" metalness={0.45} roughness={0.5} />
          <Ring radius={0.22} z={0.505} />
          <Ring radius={0.22} z={-0.505} />

          <group ref={shoulder}>
            <Cable />
            <Box size={[ARM.upper, 0.36, 0.34]} position={[ARM.upper / 2, 0, 0]} radius={0.1} color="#4a544e" />
            <Box size={[ARM.upper * 0.58, 0.14, 0.37]} position={[ARM.upper / 2, 0, 0]} radius={0.05} color="#121514" metalness={0.3} roughness={0.6} />

            <group position={[ARM.upper, 0, 0]} ref={elbow}>
              <Rod radius={0.28} length={0.62} axis="z" color="#3a423d" metalness={0.45} roughness={0.5} />
              <Ring radius={0.17} z={0.315} />
              <Ring radius={0.17} z={-0.315} />
              <Rod radius={0.2} top={0.13} length={ARM.fore - 0.1} position={[(ARM.fore - 0.1) / 2, 0, 0]} axis="x" color="#4a544e" />
              <Rod radius={0.215} length={0.05} position={[0.42, 0, 0]} axis="x"><Glow /></Rod>

              <group position={[ARM.fore - 0.1, 0, 0]} ref={wrist}>
                <Rod radius={0.17} length={0.18} position={[0.05, 0, 0]} axis="x" color="#232826" />
                <Box size={[0.13, 0.42, 0.26]} position={[0.2, 0, 0]} radius={0.04} />
                {[upperFinger, lowerFinger].map((finger, index) => (
                  <group key={index} ref={finger}>
                    <Box size={[0.36, 0.07, 0.18]} position={[0.42, 0, 0]} radius={0.025} color="#59635d" />
                    <Box size={[0.2, 0.025, 0.16]} position={[0.5, index ? 0.045 : -0.045, 0]} radius={0.01} color="#0c0e0d" metalness={0.1} roughness={0.8} />
                  </group>
                ))}
              </group>
            </group>
          </group>
        </group>
      </group>

      <group ref={marker} position={REST}>
        {[0, 1, 2, 3].map((quarter) => (
          <mesh key={quarter} rotation={[0, 0, (quarter * Math.PI) / 2]}>
            <torusGeometry args={[0.3, 0.011, 8, 24, Math.PI / 3]} />
            <Glow />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function Arm3D({ onReady }: { onReady: () => void }) {
  return (
    <Stage camera={[0.5, 2.5, 7.6]} lookAt={[0.15, 1.62, 0]} onReady={onReady}>
      <Arm />
    </Stage>
  );
}
