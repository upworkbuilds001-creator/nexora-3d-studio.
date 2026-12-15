import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Project, Service } from "@/lib/site-data";
import { Reveal } from "@/components/reveal";

export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  text?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet">{eyebrow}</p>
      <h2 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{title}</h2>
      {text && <p className="mt-5 text-lg leading-relaxed text-mist">{text}</p>}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text?: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-white/5">
      <div className="grid-bg absolute inset-0 opacity-40" aria-hidden="true" />
      <div className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-violet/25 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <Reveal>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet">{eyebrow}</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-bold leading-[1.05] sm:text-6xl">
            <span className="gradient-text">{title}</span>
          </h1>
          {text && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">{text}</p>}
        </Reveal>
      </div>
    </section>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/portfolio/${project.slug}`}
      className="group relative block overflow-hidden rounded-2xl border border-line bg-charcoal transition duration-500 hover:-translate-y-1 hover:border-violet/60 hover:shadow-2xl hover:shadow-violet/20"
    >
      <div className="relative aspect-[3/2] overflow-hidden">
        <Image
          src={project.cover}
          alt={`${project.title}, ${project.category} project cover`}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
      </div>
      <div className="flex items-start justify-between gap-4 p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-violet">{project.category}</p>
          <h3 className="mt-2 font-display text-xl font-bold">{project.title}</h3>
          <p className="mt-2 text-sm text-mist">{project.summary}</p>
        </div>
        <ArrowUpRight className="shrink-0 text-mist transition group-hover:text-violet" size={20} aria-hidden="true" />
      </div>
    </Link>
  );
}

export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-charcoal">
      <div className="relative aspect-[16/10]">
        <Image
          src={service.image}
          alt={`${service.title} example artwork`}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-2xl font-bold">{service.title}</h3>
        <p className="mt-3 flex-1 text-mist">{service.summary}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`/services/${service.slug}`} className="rounded-full border border-line px-4 py-2 text-sm hover:border-violet">
            View details
          </Link>
          <Link href={`/contact?service=${encodeURIComponent(service.title)}`} className="rounded-full bg-violet/15 px-4 py-2 text-sm font-semibold text-violet-200 hover:bg-violet/25">
            Enquire
          </Link>
        </div>
      </div>
    </article>
  );
}

export function CtaBand({ title, text }: { title: string; text: string }) {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <Reveal>
        <div className="glow-border relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-deep/40 via-charcoal to-electric/20 p-10 text-center sm:p-16">
          <h2 className="font-display text-3xl font-bold sm:text-5xl">{title}</h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-mist">{text}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/contact" className="rounded-full bg-white px-8 py-3.5 font-semibold text-ink transition hover:bg-violet-100">
              Start your project
            </Link>
            <Link href="/portfolio" className="rounded-full border border-white/30 px-8 py-3.5 font-semibold transition hover:border-white">
              See our work
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
