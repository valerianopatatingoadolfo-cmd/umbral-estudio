import type { MetadataRoute } from "next";
import { projects } from "@/lib/projects";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: new URL("/", siteUrl).href },
    ...projects.map(({ slug }) => ({ url: new URL(`/proyectos/${slug}/`, siteUrl).href })),
  ];
}
