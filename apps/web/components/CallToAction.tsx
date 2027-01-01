import Link from "next/link";
import { closing } from "@/content/home";
import { site } from "@/content/site";

export function CallToAction({ id }: { id?: string }) {
  return (
    <section id={id} className="bg-gradient-to-r from-[#0c3a20] to-[#12703a]">
      <div className="wrap flex flex-col items-start justify-between gap-8 py-16 md:flex-row md:items-center">
        <div>
          <h2 className="title">{closing.title}</h2>
          <p className="mt-3 text-lg text-fg/90">{closing.text}</p>
        </div>
        <Link href={site.cta.href} className="btn border-fg bg-fg text-brand-ink hover:bg-transparent hover:text-fg">{site.cta.label}</Link>
      </div>
    </section>
  );
}
