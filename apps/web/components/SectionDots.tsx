"use client";

import { useMemo } from "react";
import { useActiveSection } from "@/lib/useActiveSection";

/** The vertical markers on the right edge of the home page. */
export function SectionDots({ sections }: { sections: { id: string; label: string }[] }) {
  const active = useActiveSection(useMemo(() => sections.map((section) => section.id), [sections]));

  return (
    <nav aria-label="Page sections" className="fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 xl:block">
      {sections.map(({ id, label }) => (
        <a key={id} href={`#${id}`} aria-label={label} title={label} aria-current={active === id ? "true" : undefined} className="group grid h-6 w-6 place-items-center">
          <span className="h-3.5 w-1.5 rounded-full bg-line-strong transition-colors group-hover:bg-fg group-aria-[current=true]:bg-brand" />
        </a>
      ))}
    </nav>
  );
}
