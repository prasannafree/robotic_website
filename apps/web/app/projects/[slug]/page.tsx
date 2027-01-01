import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/content/projects";
import { Icon } from "@/components/Icon";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

async function study({ params }: Props) {
  const { slug } = await params;
  return projects.find(project => project.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const p = await study(props);
  return { title: p.name, description: p.goal };
}

export default async function StudyPage(props: Props) {
  const project = await study(props);
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  return (
    <>
      <article>
        <div className="wrap section split items-center">
          <header>
            <Link className="text-link mb-8" href="/projects">All projects <Icon name="launch" size={16} /></Link>
            <p className="eyebrow">Concept / {project.category}</p>
            <h1 className="page-title">{project.name}<span>.</span></h1>
            <p className="lead mt-6">{project.goal}</p>
          </header>
          <figure>
            <Image src={project.image} width={1536} height={1024} alt={project.alt} preload className="w-full rounded-lg" />
            <figcaption className="caption mt-3 text-muted">AI-generated concept image</figcaption>
          </figure>
        </div>
        <div className="paper">
          <div className="wrap section grid gap-10 md:grid-cols-3">
            {[["The challenge", project.challenge], ["First prototype", project.prototype], ["Field test", project.test]].map(([title, text], i) => (
              <section className="column" key={title}>
                <p className="caption">0{i + 1}</p><h2>{title}</h2><p>{text}</p>
              </section>
            ))}
          </div>
        </div>
      </article>
      <div className="wrap flex flex-wrap items-center justify-between gap-8 py-16">
        <Link className="btn btn-fill" href={`/start-a-project?area=${project.area}`}>Discuss a similar project <Icon name="launch" /></Link>
        <Link className="text-link" href={`/projects/${next.slug}`}>Next concept · {next.name} <Icon name="arrow" /></Link>
      </div>
    </>
  );
}
