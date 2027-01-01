import Link from "next/link";
import { CallToAction } from "@/components/CallToAction";
import { HeroArm } from "@/components/HeroArm";
import { ImageSlot } from "@/components/ImageSlot";
import { SectionDots } from "@/components/SectionDots";
import { StackExplorer } from "@/components/StackExplorer";
import { hero, problems, process, projects, stack } from "@/content/home";
import { site } from "@/content/site";
import { solutions } from "@/content/solutions";

const sections = [
  { id: "top", label: "Introduction" },
  { id: "problems", label: "Problems we solve" },
  { id: "stack", label: "What we build" },
  { id: "process", label: "How we work" },
  { id: "projects", label: "Projects" },
  { id: "start", label: "Start a project" },
];

export default function HomePage() {
  return (
    <>
      <SectionDots sections={sections} />

      <section id="top" className="overflow-hidden">
        <div className="wrap grid items-center gap-8 py-12 md:min-h-[calc(100svh-4.75rem)] md:grid-cols-2 md:py-8">
          <HeroArm className="order-2 mx-auto aspect-square w-full max-w-md [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,black_14%),linear-gradient(to_top,transparent,black_16%)] md:order-1 md:-ml-[12%] md:w-[120%] md:max-w-none" />
          <div className="order-1 md:order-2">
            <h1>
              <span className="block text-[clamp(3.1rem,7.4vw,6.75rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">{site.name}</span>{" "}
              <span className="mt-6 block max-w-[34ch] text-balance text-[clamp(0.95rem,1.5vw,1.25rem)] font-semibold uppercase leading-relaxed tracking-[0.24em]">{hero.subtitle}</span>
            </h1>
            <Link href={hero.button.href} className="btn btn-fill mt-8">{hero.button.label}</Link>
          </div>
        </div>
      </section>

      <section id="problems" className="border-t border-line bg-well">
        <div className="wrap section grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="title">{problems.title}</h2>
            <p className="lead mt-5">{problems.intro}</p>
          </div>
          <ul className="divide-y divide-line border-y border-line">
            {problems.items.map((item) => (
              <li key={item.text}>
                <Link href={`/solutions#${item.solution}`} className="group grid gap-1 py-6 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8">
                  <span className="text-xl font-semibold transition-colors group-hover:text-brand">{item.text}</span>
                  <span className="text-sm text-muted">{solutions.find((s) => s.id === item.solution)?.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="stack" className="section">
        <div className="wrap">
          <h2 className="title max-w-[18ch]">{stack.title}</h2>
          <p className="lead mb-12 mt-5">{stack.intro}</p>
          <StackExplorer />
        </div>
      </section>

      <section id="process" className="section border-y border-line bg-well">
        <div className="wrap">
          <h2 className="title">{process.title}</h2>
          <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {process.steps.map((step, index) => (
              <li key={step.name} className="border-t-2 border-brand pt-5">
                <h3 className="text-xl"><span className="mr-2 text-brand">{index + 1}</span>{step.name}</h3>
                <p className="mt-3 text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="projects" className="section">
        <div className="wrap">
          <h2 className="title">{projects.title}</h2>
          <ul className="mt-12 grid gap-8 md:grid-cols-3">
            {projects.items.map((project) => (
              <li key={project.name}>
                <ImageSlot src={project.image} alt={project.name} hint="Project photo, 1200 × 800" ratio="3 / 2" />
                <h3 className="mt-5 text-xl">{project.name}</h3>
                <p className="mt-2 text-muted">{project.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CallToAction id="start" />
    </>
  );
}
