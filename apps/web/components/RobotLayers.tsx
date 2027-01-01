"use client";

import dynamic from "next/dynamic";
import type { RobotProps } from "@/components/three/Robot3D";
import { Scene3D } from "@/components/three/Scene3D";

const Robot3D = dynamic(() => import("@/components/three/Robot3D"), { ssr: false });

/** 3D robot pulled apart into its four layers. Drag to turn it, click a layer to choose it. */
export function RobotLayers({ className, ...props }: RobotProps & { className?: string }) {
  return (
    <Scene3D className={className} poster="/3d/robot.webp">
      {(onReady) => <Robot3D {...props} onReady={onReady} />}
    </Scene3D>
  );
}
