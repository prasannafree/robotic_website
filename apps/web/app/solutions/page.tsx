import Link from "next/link";
import { CallToAction } from "@/components/CallToAction";
import { SolutionsRobot } from "@/components/SolutionsRobot";
import { Finder } from "@/components/Finder";
import { Icon } from "@/components/Icon";
import { solutions } from "@/content/solutions";

export const metadata = {
  title: "Solutions",
  description: "Software, autonomy, electronics and mechanical hardware for robots.",
};

export default function SolutionsPage() {
  return (
    <>
      <header className="wrap section split items-center">
        <div>
          <p className="eyebrow">Solutions</p>
          <h1 className="page-title">Where are you stuck<span>?</span></h1>
          <p className="lead mt-6">Pick the problem you recognise for a suggested first step, or browse the four areas we work in.</p>
          <nav aria-label="Solutions" className="mt-9 grid gap-3">
            {solutions.map(item => (
              <a href={`#${item.id}`} key={item.id} className="text-link w-fit"><Icon name="down" size={16} />{item.name}</a>
            ))}
          </nav>
        </div>
        <Finder />
      </header>
      <div className="border-t border-line bg-well">
        <div className="wrap grid gap-x-16 lg:grid-cols-2">
          <div className="max-lg:hidden">
            <SolutionsRobot className="sticky top-[max(6rem,calc(50svh-15rem))] mx-auto aspect-square w-full max-w-[calc(100svh-7rem)]" />
          </div>
          <div className="divide-y divide-line">
            {solutions.map((item, i) => (
              <section key={item.id} id={item.id} className="py-16 lg:min-h-[80svh] lg:py-24">
                <p className="eyebrow">Layer 0{i + 1} / 04</p>
                <h2 className="title">{item.name}</h2>
                <p className="lead mt-5">{item.summary}</p>
                <h3 className="mt-10 text-xl">What we deliver</h3>
                <ul className="mt-4 divide-y divide-line border-y border-line">
                  {item.deliverables.map(line => <li key={line} className="flex items-center gap-3 py-3"><span className="text-brand"><Icon name="check" size={16} /></span>{line}</li>)}
                </ul>
                <p className="caption mt-6 text-muted">{item.tools.join(" · ")}</p>
                <Link href={`/start-a-project?area=${item.id}`} className="text-link mt-9">Discuss this service <Icon name="launch" size={18} /></Link>
              </section>
            ))}
          </div>
        </div>
      </div>
      <CallToAction />
    </>
  );
}
