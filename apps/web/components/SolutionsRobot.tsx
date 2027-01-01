"use client";

import { RobotLayers } from "@/components/RobotLayers";
import { solutions } from "@/content/solutions";
import { useActiveSection } from "@/lib/useActiveSection";

const ids = solutions.map((solution) => solution.id);

/** Stays beside the Solutions page and lights up the layer being read. */
export function SolutionsRobot({ className }: { className?: string }) {
  const active = useActiveSection(ids);
  return <RobotLayers className={className} active={active} onSelect={(id) => document.getElementById(id)?.scrollIntoView()} />;
}
