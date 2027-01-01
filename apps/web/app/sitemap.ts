import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { projects } from "@/content/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/solutions", "/about", "/projects", ...projects.map(p => `/projects/${p.slug}`), "/contact", "/start-a-project", "/privacy"].map((path) => ({
    url: `${site.url}${path}`,
  }));
}
