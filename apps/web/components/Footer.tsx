import Link from "next/link";
import { Logo } from "@/components/Logo";
import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="border-t border-line bg-well">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-[36ch] text-muted">{site.description}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="space-y-2">
            {[...site.nav, site.cta, { label: "Privacy", href: "/privacy" }].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-muted transition-colors hover:text-brand">{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <address className="space-y-2 not-italic text-muted">
          <p><a href={`mailto:${site.email}`} className="transition-colors hover:text-brand">{site.email}</a></p>
          <p>{site.phone}</p>
          <p>{site.address}</p>
          {site.social.map((item) => (
            <p key={item.href}><a href={item.href} className="transition-colors hover:text-brand">{item.label}</a></p>
          ))}
        </address>
      </div>
      <p className="wrap border-t border-line py-6 text-sm text-muted">© {new Date().getFullYear()} {site.name}</p>
    </footer>
  );
}
