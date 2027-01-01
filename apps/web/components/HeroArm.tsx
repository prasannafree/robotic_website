"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Icon } from "./Icon";
import { Scene3D } from "./three/Scene3D";

const Arm3D = dynamic(() => import("./three/Arm3D"), { ssr: false });
const points = [
  { name: "Parallel gripper", x: 17, y: 42, detail: "Two jaws slide together to hold the part. The pad shape determines how the load is distributed." },
  { name: "Elbow joint", x: 60.7, y: 23.6, detail: "Bending this joint changes the arm’s reach while the shoulder controls its height." },
  { name: "Rotating base", x: 74, y: 78, detail: "The base turns the arm towards its target. The mounting plate transfers the load to the work surface." },
];

export function HeroArm() {
  const [inspect, setInspect] = useState(false);
  const [selected, setSelected] = useState(0);
  const part = points[selected];

  return (
    <div className="arm-display" data-inspect={inspect}>
      <div className="arm-stage">
        <div className="relative">
          <svg viewBox="0 0 600 600" fill="none" aria-hidden="true" className="arm-guide">
            <g stroke="currentColor" strokeWidth=".7">
              <circle cx="310" cy="300" r="244" />
              <circle cx="310" cy="300" r="232" strokeDasharray="1 9" strokeWidth="4" />
              <path d="M310 34v42m0 448v42M45 300h42m446 0h42M118 108l36 36m312 312 36 36M118 492l36-36m312-312 36-36" />
            </g>
            <path stroke="var(--color-brand)" strokeWidth="1.5" d="M66 300a244 244 0 0 1 72-173m416 173a244 244 0 0 1-32 122" />
          </svg>
          <Scene3D className="arm-model relative aspect-square w-full" poster="/3d/arm.webp" priority showPoster={inspect}>
            {(onReady) => <Arm3D inspect={inspect} onReady={onReady} />}
          </Scene3D>
          {inspect && points.map((point, index) => (
            <button key={point.name} type="button" className="hotspot" style={{ left: point.x + "%", top: point.y + "%" }}
              onClick={() => setSelected(index)} aria-label={point.name} aria-pressed={index === selected}>
              0{index + 1}
            </button>
          ))}
        </div>
        {inspect && <div className="part-note" aria-live="polite">
          <strong>{part.name}</strong>
          <p>{part.detail}</p>
        </div>}
      </div>
      <div className="viewer-bar">
        <div className="view-switch" role="group" aria-label="Arm view">
          <button type="button" aria-pressed={!inspect} onClick={() => setInspect(false)}>
            <Icon name="cube" size={16} />3D view
          </button>
          <button type="button" aria-pressed={inspect} onClick={() => setInspect(true)}>
            <Icon name="inspect" size={16} />Inspect
          </button>
        </div>
        <span className="viewer-hint">{inspect ? "Select a part" : <><Icon name="cursor" size={15} />Move to steer · Hold to grip</>}</span>
      </div>
    </div>
  );
}
