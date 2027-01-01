import { Projects } from "@/components/Projects";
import { CallToAction } from "@/components/CallToAction";

export const metadata = { title: "Projects", description: "Explore robotics concept studies in navigation, manipulation and motor control." };

export default function ProjectsPage() {
  return (
    <>
      <div className="wrap section">
        <p className="eyebrow">Project library</p>
        <h1 className="page-title">Engineering concepts<span>.</span></h1>
        <p className="lead mt-6 mb-12">Three example briefs, each with a prototype plan and a way to test it. These studies use generated illustrations.</p>
        <Projects />
      </div>
      <CallToAction />
    </>
  );
}
