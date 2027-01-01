import Link from "next/link";
import { CallToAction } from "@/components/CallToAction";
import { HeroArm } from "@/components/HeroArm";
import { Icon } from "@/components/Icon";
import { Process } from "@/components/Process";
import { Projects } from "@/components/Projects";
import { StackExplorer } from "@/components/StackExplorer";
import { hero, stack } from "@/content/home";

export default function HomePage() {
  return (
    <>
      <section id="top" className="hero">
        <div className="wrap hero-layout">
          <div className="hero-copy">
            <p className="eyebrow">Robotics engineering studio</p>
            <h1>{hero.title} <br />{hero.emphasis}<span>.</span></h1>
            <p className="lead">{hero.subtitle}</p>
            <div className="actions">
              <Link href="/solutions" className="btn btn-fill">Explore solutions <Icon name="arrow" /></Link>
              <a href="#projects" className="text-link">View projects <Icon name="down" size={17} /></a>
            </div>
          </div>
          <HeroArm />
          <a className="scroll-link caption" href="#stack"><Icon name="down" size={17} />Scroll to explore</a>
        </div>
      </section>

      <section id="stack" className="section wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Capabilities</p>
            <h2 className="title">{stack.title}<span>.</span></h2>
          </div>
          <p className="lead">{stack.intro}</p>
        </div>
        <StackExplorer />
      </section>
      <section id="projects" className="paper">
        <div className="wrap section">
          <div className="section-heading">
            <div><p className="eyebrow">Project concepts</p><h2 className="title">Robotics in practice.</h2></div>
            <Link href="/projects" className="text-link">View all projects <Icon name="arrow" /></Link>
          </div>
          <Projects />
        </div>
      </section>
      <Process />
      <CallToAction id="start" />
    </>
  );
}
