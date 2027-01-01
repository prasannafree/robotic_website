"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { type KeyboardEvent, useState } from "react";
import { RobotLayers } from "@/components/RobotLayers";
import { solutions } from "@/content/solutions";

/** Exploded view of a robot's four layers. Choosing a tab or a layer shows what we build there. */
export function StackExplorer() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const current = solutions[active];

  const onKey = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (active + step + solutions.length) % solutions.length;
    setActive(next);
    document.getElementById(`tab-${solutions[next].id}`)?.focus();
  };

  return (
    <div className="grid items-center gap-10 lg:gap-6 lg:grid-cols-[minmax(0,14.5rem)_minmax(0,1fr)_minmax(0,20rem)]">
      <div role="tablist" aria-label="Robot layers" aria-orientation="vertical" onKeyDown={onKey} className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
        {solutions.map((solution, index) => (
          <button
            key={solution.id}
            id={`tab-${solution.id}`}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-controls="stack-panel"
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            className="rounded-xl px-4 py-3 text-left text-[0.95rem] font-display font-semibold text-muted transition-colors hover:text-fg aria-selected:bg-panel aria-selected:text-brand"
          >
            {solution.name}
          </button>
        ))}
      </div>

      <div>
        <RobotLayers
          className="mx-auto aspect-square w-full max-w-lg"
          active={current.id}
          onSelect={(id) => setActive(solutions.findIndex((solution) => solution.id === id))}
        />
        <p className="text-center text-sm text-muted">Drag to turn the robot. Click a layer to choose it.</p>
      </div>

      <div id="stack-panel" role="tabpanel" aria-labelledby={`tab-${current.id}`} className="lg:min-h-[22rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: reduced ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.2 }}
          >
            <h3 className="text-2xl">{current.name}</h3>
            <p className="mt-3 text-muted">{current.summary}</p>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {current.deliverables.map((item) => <li key={item} className="py-2.5">{item}</li>)}
            </ul>
            <Link href={`/solutions#${current.id}`} className="mt-5 inline-block font-display text-sm font-semibold text-brand underline-offset-4 hover:underline">
              More about {current.name.toLowerCase()}
            </Link>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
