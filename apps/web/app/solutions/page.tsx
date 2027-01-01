import type { Metadata } from "next";
import { CallToAction } from "@/components/CallToAction";
import { SolutionsRobot } from "@/components/SolutionsRobot";
import { solutions } from "@/content/solutions";

export const metadata: Metadata = {
  title: "Solutions",
  description: "Software, autonomy, electronics and mechanical hardware for robots.",
};

export default function SolutionsPage() {
  return (
    <>
      <header className="wrap section pb-12">
        <h1 className="page-title max-w-[14ch]">Every layer of the robot</h1>
        <p className="lead mt-6">Start with the layer that is causing trouble. We can take on the others when you need them.</p>
        <nav aria-label="Solutions" className="mt-8 flex flex-wrap gap-3">
          {solutions.map((solution) => (
            <a key={solution.id} href={`#${solution.id}`} className="rounded-full border border-line-strong px-4 py-2 font-display text-sm font-semibold transition-colors hover:border-brand hover:text-brand">
              {solution.name}
            </a>
          ))}
        </nav>
      </header>
      <div className="border-t border-line">
        <div className="wrap grid gap-x-16 lg:grid-cols-2">
          <div className="max-lg:hidden">
            <SolutionsRobot className="sticky top-24 h-[calc(100svh-7rem)] max-h-[44rem]" />
          </div>
          <div className="divide-y divide-line">
            {solutions.map((solution) => (
              <section key={solution.id} id={solution.id} className="py-16 lg:min-h-[80svh] lg:py-24">
                <h2 className="title">{solution.name}</h2>
                <p className="mt-4 text-lg text-muted">{solution.summary}</p>
                <h3 className="mt-10 text-lg text-brand">The problem</h3>
                <p className="mt-2 text-lg">{solution.problem}</p>
                <h3 className="mt-8 text-lg text-brand">What we deliver</h3>
                <ul className="mt-2 divide-y divide-line border-y border-line">
                  {solution.deliverables.map((item) => <li key={item} className="py-3">{item}</li>)}
                </ul>
                <h3 className="mt-8 text-lg text-brand">Tools we use</h3>
                <p className="mt-2">{solution.tools.join(", ")}</p>
              </section>
            ))}
          </div>
        </div>
      </div>
      <CallToAction />
    </>
  );
}
