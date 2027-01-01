// Geometry of the 3D hero arm. The base sits at the origin and y points up.
export const ARM = { shoulderHeight: 1.14, upper: 1.66, fore: 1.38, hand: 0.76 };
const REACH = ARM.fore + ARM.hand;

export type Point3 = { x: number; y: number; z: number };

/** Joint angles in radians that put the gripper tip on the target, or as near as the arm can reach. */
export function solveArm(target: Point3) {
  const out = Math.hypot(target.x, target.z);
  const up = Math.max(target.y, 0.3) - ARM.shoulderHeight;
  const distance = Math.min(Math.max(Math.hypot(out, up), 1), ARM.upper + REACH - 0.12);
  const heading = Math.atan2(up, out);
  const bend = Math.acos((distance ** 2 + ARM.upper ** 2 - REACH ** 2) / (2 * distance * ARM.upper));
  const shoulder = heading + bend;
  const fore = Math.atan2(
    Math.sin(heading) * distance - Math.sin(shoulder) * ARM.upper,
    Math.cos(heading) * distance - Math.cos(shoulder) * ARM.upper,
  );
  return { yaw: -Math.atan2(target.z, target.x), shoulder, elbow: fore - shoulder };
}
