import Link from "next/link";
import { site } from "@/content/site";

// Swap the <svg> for your own logo when you have one.
export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight">
      <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
        <path d="M4 20v-8l9-7 7 6" fill="none" stroke="var(--color-brand)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="4" cy="12" r="2.3" fill="currentColor" />
        <circle cx="13" cy="5" r="2.3" fill="currentColor" />
      </svg>
      {site.name}
    </Link>
  );
}
