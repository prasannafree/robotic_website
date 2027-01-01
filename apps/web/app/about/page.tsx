import Image from "next/image";
import Link from "next/link";
import { CallToAction } from "@/components/CallToAction";
import { Process } from "@/components/Process";
import { Icon } from "@/components/Icon";
import { about } from "@/content/about";

export const metadata = { title: "About Us", description: about.intro };

export default function AboutPage() {
  return (
    <>
      <header className="wrap section split items-center">
        <div>
          <p className="eyebrow">About the studio</p>
          <h1 className="page-title">{about.title}<span>.</span></h1>
          <p className="lead mt-6">{about.intro}</p>
          <Link href="/contact" className="text-link mt-8">Talk to us <Icon name="launch" /></Link>
        </div>
        <figure>
          <Image src="/studio/bench-green.webp" width={1536} height={1024} className="w-full rounded-lg" alt="A motor controller under test" preload />
          <figcaption className="caption mt-3 text-muted">Controller testing · Concept illustration</figcaption>
        </figure>
      </header>
      <section className="paper">
        <div className="wrap section">
          <p className="eyebrow">Studio principles</p>
          <h2 className="title">How we work with you.</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {about.principles.map((item, i) => (
              <div key={item.name} className="column">
                <span className="caption">0{i + 1}</span><h3>{item.name}</h3><p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Process />
      <CallToAction />
    </>
  );
}
