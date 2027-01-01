import { useLayoutEffect, useRef } from "react";
import { type InstancedMesh, Object3D } from "three";
import { Metal } from "./Stage";

export const shell = { color: "#d7dee1", metalness: 0.42, roughness: 0.31 };
export const alloy = { color: "#9ca7af", metalness: 0.9, roughness: 0.24 };
export const graphite = { color: "#23292e", metalness: 0.72, roughness: 0.31 };
export const rubber = { color: "#0c1013", metalness: 0.08, roughness: 0.65 };

// All the socket screws on a flange share two draw calls, including the hex recesses.
export function Bolts({ radius, size, count = 8 }: { radius: number; size: number; count?: number }) {
  const caps = useRef<InstancedMesh>(null);
  const sockets = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const bolt = new Object3D();
    bolt.rotation.x = Math.PI / 2;
    for (let i = 0; i < count; i++) {
      const angle = (i + 0.5) * Math.PI * 2 / count;
      bolt.position.set(radius * Math.cos(angle), radius * Math.sin(angle), 0);
      bolt.updateMatrix();
      caps.current!.setMatrixAt(i, bolt.matrix);
      bolt.position.z = size * 0.32;
      bolt.updateMatrix();
      sockets.current!.setMatrixAt(i, bolt.matrix);
    }
    for (const mesh of [caps.current!, sockets.current!]) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [radius, size, count]);
  return (
    <>
      <instancedMesh ref={caps} args={[undefined, undefined, count]}>
        <cylinderGeometry args={[size, size, size * 0.6, 14]} />
        <Metal {...alloy} />
      </instancedMesh>
      <instancedMesh ref={sockets} args={[undefined, undefined, count]}>
        <cylinderGeometry args={[size * 0.52, size * 0.52, size * 0.1, 6]} />
        <Metal {...rubber} />
      </instancedMesh>
    </>
  );
}
