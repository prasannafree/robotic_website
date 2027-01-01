import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/solutions", "/about", "/contact", "/start-a-project", "/privacy"].map((path) => ({
    url: `${site.url}${path}`,
  }));
}
