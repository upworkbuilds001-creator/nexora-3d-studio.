import type { MetadataRoute } from "next";
import { getPosts, getProjects, getServices } from "@/lib/content";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nexora3d.example";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, projects, posts] = await Promise.all([getServices(), getProjects(), getPosts()]);
  const staticPages = ["", "/about", "/services", "/portfolio", "/pricing", "/contact", "/faq", "/blog", "/privacy", "/terms"];
  return [
    ...staticPages.map((path) => ({ url: `${base}${path}`, changeFrequency: "monthly" as const, priority: path === "" ? 1 : 0.7 })),
    ...services.map((s) => ({ url: `${base}/services/${s.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...projects.map((p) => ({ url: `${base}/portfolio/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.date || undefined, changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}
