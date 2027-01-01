"use client";

import dynamic from "next/dynamic";
import { Scene3D } from "@/components/three/Scene3D";

const Arm3D = dynamic(() => import("@/components/three/Arm3D"), { ssr: false });

/** 3D robot arm. The gripper follows the mouse and closes on click. */
export function HeroArm({ className }: { className?: string }) {
  return (
    <Scene3D className={className} poster="/3d/arm.webp" priority>
      {(onReady) => <Arm3D onReady={onReady} />}
    </Scene3D>
  );
}
