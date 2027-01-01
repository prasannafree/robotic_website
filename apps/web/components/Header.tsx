"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { site } from "@/content/site";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = site.nav.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      aria-current={pathname === item.href ? "page" : undefined}
      className="rounded py-2 font-display text-sm font-semibold text-fg/85 transition-colors hover:text-brand aria-[current=page]:text-brand"
    >
      {item.label}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-ink/90 backdrop-blur">
      <div className="wrap flex h-[4.75rem] items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-9 md:flex">
          {links}
          <Link href={site.cta.href} className="btn btn-line">{site.cta.label}</Link>
        </nav>
        <button
          ref={toggle}
          type="button"
          className="grid size-11 place-items-center rounded-xl border border-line-strong md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d={open ? "M5 5l14 14M19 5L5 19" : "M4 7h16M4 12h16M4 17h16"} />
          </svg>
        </button>
      </div>
      <nav id="mobile-menu" aria-label="Mobile" hidden={!open} className="border-t border-line md:hidden">
        <div className="wrap flex flex-col gap-2 py-5">
          {links}
          <Link href={site.cta.href} className="btn btn-fill mt-2">{site.cta.label}</Link>
        </div>
      </nav>
    </header>
  );
}
