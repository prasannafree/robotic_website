import Link from "next/link";
import { closing } from "@/content/home";
import { site } from "@/content/site";
import { Icon } from "./Icon";

export function CallToAction({ id }: { id?: string }) {
  return (
    <section id={id} className="closing">
      <div className="wrap flex flex-col items-start justify-between gap-9 py-16 md:flex-row md:items-center md:py-24">
        <div>
          <h2 className="title">{closing.title}</h2>
          <p className="mt-4 max-w-[50ch] text-lg">{closing.text}</p>
        </div>
        <Link href={site.cta.href} className="btn btn-dark">{site.cta.label}<Icon name="launch" /></Link>
      </div>
    </section>
  );
}
