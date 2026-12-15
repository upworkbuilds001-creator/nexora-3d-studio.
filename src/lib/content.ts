import "server-only";
import { getPublicClient, publicMediaUrl } from "@/lib/supabase";
import {
  blogCategories,
  posts as staticPosts,
  projects as staticProjects,
  services as staticServices,
  studio as staticStudio,
  testimonials as staticTestimonials,
  type BlogPost,
  type Project,
  type Service,
  type Testimonial,
} from "@/lib/site-data";

// Public content reads. When Supabase is configured, content comes from the database.
// When it is not, the static placeholder content in site-data.ts is used, so the site
// still builds and runs before a project exists. Read errors also fall back, with a log line.

type Embed<T> = T | T[] | null;
const one = <T,>(v: Embed<T>): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);

// A failed read is an error, not a silent fallback. Pages show the error boundary instead
// of placeholder content, so visitors never see made-up work on the live site.
function contentError(context: string, detail: unknown): Error {
  console.error(`[content] ${context} failed:`, detail);
  return new Error(`Could not load ${context}. Please try again shortly.`);
}

// ---------------------------------------------------------------------------
// Studio settings
// ---------------------------------------------------------------------------
export interface StudioSettings {
  name: string;
  email: string;
  phone: string;
  address: string;
  socials: { label: string; href: string }[];
}

export async function getStudioSettings(): Promise<StudioSettings> {
  const fallback: StudioSettings = {
    name: staticStudio.name,
    email: staticStudio.email,
    phone: staticStudio.phone,
    address: staticStudio.address,
    socials: staticStudio.socials,
  };
  const client = getPublicClient();
  if (!client) return fallback;

  const { data, error } = await client.from("website_settings").select("key, value");
  if (error) throw contentError("website_settings", error.message);

  const byKey = Object.fromEntries((data ?? []).map((row) => [row.key, row.value ?? {}]));
  const contact = (byKey.contact ?? {}) as Partial<StudioSettings>;
  const studio = (byKey.studio ?? {}) as Partial<StudioSettings>;
  const social = (byKey.social ?? {}) as { links?: { label: string; href: string }[] };

  return {
    name: studio.name || fallback.name,
    email: contact.email || fallback.email,
    phone: contact.phone || fallback.phone,
    address: contact.address || fallback.address,
    socials: Array.isArray(social.links) && social.links.length ? social.links : fallback.socials,
  };
}

// ---------------------------------------------------------------------------
// Services
// ---------------------------------------------------------------------------
type ServiceRow = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  image_path: string | null;
  deliverables: string[] | null;
  process_steps: string[] | null;
};

export function mapService(row: ServiceRow): Service {
  return {
    slug: row.slug as Service["slug"],
    title: row.title,
    summary: row.summary,
    description: row.description,
    image: publicMediaUrl(row.image_path) ?? "/images/services/modelling.svg",
    icon: "Box",
    deliverables: row.deliverables ?? [],
    process: row.process_steps ?? [],
  };
}

export async function getServices(): Promise<Service[]> {
  const client = getPublicClient();
  if (!client) return staticServices;
  const { data, error } = await client
    .from("services")
    .select("slug, title, summary, description, image_path, deliverables, process_steps")
    .eq("is_published", true)
    .order("sort_order")
    .order("title");
  if (error) throw contentError("services", error.message);
  return (data ?? []).map((row) => mapService(row as ServiceRow));
}

export async function getService(slug: string): Promise<Service | null> {
  const client = getPublicClient();
  if (!client) return staticServices.find((s) => s.slug === slug) ?? null;
  const { data, error } = await client
    .from("services")
    .select("slug, title, summary, description, image_path, deliverables, process_steps")
    .eq("is_published", true)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw contentError(`service ${slug}`, error.message);
  return data ? mapService(data as ServiceRow) : null;
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------
type ProjectRow = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  client_name: string;
  year: number | null;
  cover_path: string | null;
  tools: string[] | null;
  process_steps: string[] | null;
  is_featured: boolean;
  project_categories: Embed<{ name: string }>;
  project_images: Embed<{ storage_path: string; alt_text: string; sort_order: number }>;
};

const PROJECT_SELECT =
  "slug, title, summary, description, client_name, year, cover_path, tools, process_steps, is_featured, " +
  "project_categories(name), project_images(storage_path, alt_text, sort_order)";

export function mapProject(row: ProjectRow): Project {
  const images = (Array.isArray(row.project_images) ? row.project_images : row.project_images ? [row.project_images] : [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => publicMediaUrl(img.storage_path))
    .filter((u): u is string => Boolean(u));

  const cover = publicMediaUrl(row.cover_path) ?? images[0] ?? "/images/projects/ashfall.svg";
  const gallery = images.length ? images : [cover];

  return {
    slug: row.slug,
    title: row.title,
    category: one(row.project_categories)?.name ?? "Uncategorised",
    client: row.client_name,
    year: row.year ?? new Date().getFullYear(),
    summary: row.summary,
    description: row.description,
    cover,
    gallery,
    tools: row.tools ?? [],
    process: row.process_steps ?? [],
    featured: row.is_featured,
  };
}

export async function getProjects(): Promise<Project[]> {
  const client = getPublicClient();
  if (!client) return staticProjects;
  const { data, error } = await client
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("is_published", true)
    .order("sort_order")
    .order("published_at", { ascending: false });
  if (error) throw contentError("projects", error.message);
  return (data ?? []).map((row) => mapProject(row as unknown as ProjectRow));
}

export async function getProject(slug: string): Promise<Project | null> {
  const client = getPublicClient();
  if (!client) return staticProjects.find((p) => p.slug === slug) ?? null;
  const { data, error } = await client
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("is_published", true)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw contentError(`project ${slug}`, error.message);
  return data ? mapProject(data as unknown as ProjectRow) : null;
}

export function projectCategoryNames(projects: Project[]): string[] {
  return Array.from(new Set(projects.map((p) => p.category))).sort();
}

// ---------------------------------------------------------------------------
// Testimonials
// ---------------------------------------------------------------------------
export async function getTestimonials(): Promise<Testimonial[]> {
  const client = getPublicClient();
  if (!client) return staticTestimonials;
  const { data, error } = await client
    .from("testimonials")
    .select("quote, client_name, client_role, company")
    .eq("is_published", true)
    .order("sort_order");
  if (error) throw contentError("testimonials", error.message);
  return (data ?? []).map((row) => ({
    quote: row.quote,
    name: row.client_name,
    role: row.client_role,
    company: row.company,
  }));
}

// ---------------------------------------------------------------------------
// Blog
// ---------------------------------------------------------------------------
type PostRow = {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  featured_image_path: string | null;
  published_at: string | null;
  read_minutes: number;
  blog_categories: Embed<{ name: string }>;
};

const POST_SELECT =
  "slug, title, excerpt, body, featured_image_path, published_at, read_minutes, blog_categories(name)";

export function mapPost(row: PostRow): BlogPost {
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category: one(row.blog_categories)?.name ?? "Journal",
    date: (row.published_at ?? "").slice(0, 10),
    readMinutes: row.read_minutes,
    image: publicMediaUrl(row.featured_image_path) ?? "/images/blog/modular.svg",
    // Body is plain text. Blank lines separate paragraphs.
    body: row.body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
  };
}

export async function getPosts(): Promise<BlogPost[]> {
  const client = getPublicClient();
  if (!client) return staticPosts;
  const { data, error } = await client
    .from("blog_posts")
    .select(POST_SELECT)
    .eq("status", "published")
    .order("published_at", { ascending: false });
  if (error) throw contentError("blog_posts", error.message);
  return (data ?? []).map((row) => mapPost(row as unknown as PostRow));
}

export async function getPost(slug: string): Promise<BlogPost | null> {
  const client = getPublicClient();
  if (!client) return staticPosts.find((p) => p.slug === slug) ?? null;
  const { data, error } = await client
    .from("blog_posts")
    .select(POST_SELECT)
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw contentError(`post ${slug}`, error.message);
  return data ? mapPost(data as unknown as PostRow) : null;
}

export function blogCategoryNames(posts: BlogPost[]): string[] {
  const names = Array.from(new Set(posts.map((p) => p.category)));
  return names.length ? names.sort() : [...blogCategories];
}
