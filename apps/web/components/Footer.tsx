import Link from "next/link";
import { Logo } from "./Logo";
import { Icon } from "./Icon";
import { site } from "@/content/site";
import { solutions } from "@/content/solutions";

export function Footer() {
  return (
    <footer>
      <div className="wrap grid grid-cols-2 gap-10 py-16 md:grid-cols-[1.7fr_1fr_1fr]">
        <div className="max-md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-[34ch] text-muted">{site.description}</p>
          {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
          {site.social.map(item => <a key={item.href} href={item.href}>{item.label}</a>)}
        </div>
        <nav aria-label="Footer">
          <p className="caption">Explore</p>
          {site.nav.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}
        </nav>
        <nav aria-label="Capabilities">
          <p className="caption">Expertise</p>
          {solutions.map(item => <Link key={item.id} href={`/solutions#${item.id}`}>{item.name}</Link>)}
        </nav>
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-5 border-t border-line py-6 text-sm text-muted">
        <span>© {new Date().getFullYear()} {site.name}</span>
        <Link href="/privacy">Privacy</Link>
        <a href="#main" className="inline-flex items-center gap-2">Back to top <Icon name="up" size={16} /></a>
      </div>
    </footer>
  );
}
