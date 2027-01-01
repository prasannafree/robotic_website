import Image from "next/image";
import Link from "next/link";
import { projects } from "@/content/projects";
import { Icon } from "./Icon";

export function Projects() {
  return (
    <div className="project-grid">
      {projects.map((p, index) => (
        <Link className="project" key={p.slug} href={`/projects/${p.slug}`}>
          <div className="project-shot">
            <Image src={p.image} alt={p.alt} fill sizes="(min-width: 768px) 32vw, 95vw" />
            <span className="caption">Concept / 0{index + 1}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="caption">{p.category}</p>
              <h3>{p.name}</h3>
            </div>
            <Icon name="launch" size={25} />
          </div>
        </Link>
      ))}
    </div>
  );
}
