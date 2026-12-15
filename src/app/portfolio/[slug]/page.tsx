import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CtaBand, ProjectCard, SectionHeading } from "@/components/ui";
import { getProject, getProjects } from "@/lib/content";

type Params = { slug: string };

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: project.title,
    description: project.summary,
    openGraph: { images: [project.cover] },
  };
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const [project, all] = await Promise.all([getProject(slug), getProjects()]);
  if (!project) notFound();

  // Related: same category first, then any others, up to three.
  const related = [
    ...all.filter((p) => p.category === project.category && p.slug !== project.slug),
    ...all.filter((p) => p.category !== project.category),
  ].slice(0, 3);

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <Link href="/portfolio" className="inline-flex items-center gap-2 text-sm text-mist hover:text-white">
          <ArrowLeft size={16} aria-hidden="true" /> Back to portfolio
        </Link>
        <div className="mt-8 grid gap-12 lg:grid-cols-2 lg:items-start">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet">{project.category}</p>
            <h1 className="mt-4 font-display text-4xl font-bold sm:text-6xl">{project.title}</h1>
            <p className="mt-6 text-lg text-mist">{project.summary}</p>
            <dl className="mt-10 grid grid-cols-2 gap-6 text-sm">
              <div><dt className="text-mist">Client</dt><dd className="mt-1 font-semibold">{project.client || "Confidential"}</dd></div>
              <div><dt className="text-mist">Year</dt><dd className="mt-1 font-semibold">{project.year}</dd></div>
            </dl>
          </div>
          <div className="relative aspect-[3/2] overflow-hidden rounded-2xl border border-line">
            <Image src={project.cover} alt={`${project.title} main image`} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" priority />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <SectionHeading eyebrow="Description" title="The brief and the result" text={project.description} />
            {project.process.length > 0 && (
              <>
                <h3 className="mt-14 font-display text-2xl font-bold">Creative process</h3>
                <ol className="mt-6 space-y-4">
                  {project.process.map((step, i) => (
                    <li key={step} className="flex gap-4 rounded-xl border border-line bg-charcoal p-5">
                      <span className="font-display text-violet">0{i + 1}</span>
                      <span className="text-mist">{step}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>
          <aside>
            <h3 className="font-display text-2xl font-bold">Software and tools</h3>
            <ul className="mt-6 flex flex-wrap gap-2">
              {project.tools.map((tool) => (
                <li key={tool} className="rounded-full border border-violet/40 bg-violet/10 px-4 py-1.5 text-sm text-violet-100">
                  {tool}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8" aria-labelledby="gallery-heading">
        <h2 id="gallery-heading" className="font-display text-2xl font-bold">Project gallery</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {project.gallery.map((src, i) => (
            <div key={`${src}-${i}`} className="relative aspect-[3/2] overflow-hidden rounded-2xl border border-line">
              <Image src={src} alt={`${project.title} gallery image ${i + 1}`} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </div>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8" aria-labelledby="related-heading">
          <h2 id="related-heading" className="font-display text-2xl font-bold">Related projects</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {related.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </section>
      )}

      <div className="pb-24">
        <CtaBand title="Want something similar?" text="Share your brief and we will scope a project around your goals." />
      </div>
    </>
  );
}
