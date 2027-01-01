import Link from "next/link";
import { site } from "@/content/site";

export function Logo() {
  return (
    <Link href="/" className="wordmark">
      <svg viewBox="0 0 44 36" width="41" height="34" aria-hidden="true" fill="var(--color-brand)">
        <path d="M0 34 17 2h10L10 34zm16 0L30 8l5 9-9 17zm15 0 7-12 6 12z" />
      </svg>
      {site.name}
    </Link>
  );
}
