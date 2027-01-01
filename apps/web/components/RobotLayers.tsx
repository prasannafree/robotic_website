"use client";

import dynamic from "next/dynamic";
import type { RobotProps } from "@/components/three/Robot3D";
import { Scene3D } from "@/components/three/Scene3D";

const Robot3D = dynamic(() => import("@/components/three/Robot3D"), { ssr: false });

/** 3D robot pulled apart into its four layers. Drag to turn it, click a layer to choose it. */
export function RobotLayers({ className, ...props }: RobotProps & { className?: string }) {
  const poster = props.active === "software" ? "/3d/robot.webp" : `/3d/robot-${props.active}.webp`;
  return (
    <Scene3D className={`robot-stage ${className ?? ""}`} poster={poster}>
      {(onReady) => <Robot3D {...props} onReady={onReady} />}
    </Scene3D>
  );
}
