"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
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
      aria-current={(pathname === item.href || pathname.startsWith(item.href + "/")) ? "page" : undefined}
      className="nav-item" onClick={() => setOpen(false)}
    >
      {item.label}
    </Link>
  ));

  return (
    <header className="masthead">
      <div className="wrap mast-row">
        <Logo />
        <nav aria-label="Main" className="desktop-nav">{links}</nav>
        <Link href={site.cta.href} className="btn btn-fill mast-cta" onClick={() => setOpen(false)}>
          {site.cta.label}<Icon name="launch" size={17} />
        </Link>
        <button ref={toggle} type="button" className="mobile-toggle" aria-expanded={open} aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <Icon name={open ? "close" : "menu"} />
        </button>
      </div>
      <nav id="mobile-menu" aria-label="Mobile" hidden={!open}>
        <div className="wrap flex flex-col py-5">{links}</div>
      </nav>
    </header>
  );
}
