import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";
import { Hero } from "@/components/hero";
import { Counter } from "@/components/counter";
import { Reveal } from "@/components/reveal";
import { CtaBand, ProjectCard, SectionHeading, ServiceCard } from "@/components/ui";
import { getPosts, getProjects, getServices, getTestimonials } from "@/lib/content";
import { processSteps, stats } from "@/lib/site-data";

export const metadata = {
  title: "3D Character, Product and Environment Studio",
  description:
    "NEXORA 3D STUDIO creates 3D characters, product visualizations, animation, environments and game assets.",
};

export default async function HomePage() {
  const [services, projects, testimonials, posts] = await Promise.all([
    getServices(),
    getProjects(),
    getTestimonials(),
    getPosts(),
  ]);

  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const latest = posts.slice(0, 3);

  return (
    <>
      <Hero />

      {/* Stats */}
      <section className="border-y border-white/5 bg-charcoal/40" aria-label="Studio statistics">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-14 sm:px-6 lg:grid-cols-4 lg:px-8">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08} className="text-center">
              <p className="font-display text-4xl font-bold text-white sm:text-5xl">
                <Counter value={s.value} suffix={s.suffix} />
              </p>
              <p className="mt-2 text-sm text-mist">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Studio introduction */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <SectionHeading
              eyebrow="About the studio"
              title="Art direction, technical craft and a pipeline you can trust."
              text="We are a small team of character artists, modellers, animators and environment specialists. We pair strong creative direction with production-ready files, so the work looks right on screen and fits the way your team builds."
            />
            <Link href="/about" className="mt-8 inline-flex items-center gap-2 font-semibold text-violet-200 hover:text-white">
              Meet the team <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </Reveal>
          <Reveal delay={0.1}>
            <ol className="grid gap-4 sm:grid-cols-2">
              {processSteps.map((step, i) => (
                <li key={step.title} className="rounded-2xl border border-line bg-charcoal p-6">
                  <p className="text-xs font-semibold text-violet">0{i + 1}</p>
                  <h3 className="mt-2 font-display text-xl font-bold">{step.title}</h3>
                  <p className="mt-2 text-sm text-mist">{step.text}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8" aria-labelledby="services-heading">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading eyebrow="Services" title="What we make" text="Six specialist services, each with a clear process and deliverables." />
            <Link href="/services" className="inline-flex items-center gap-2 font-semibold text-violet-200 hover:text-white">
              All services <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 3).map((service, i) => (
            <Reveal key={service.slug} delay={i * 0.08}>
              <ServiceCard service={service} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Featured projects */}
      <section className="bg-charcoal/40 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <SectionHeading eyebrow="Featured work" title="Recent projects" />
              <Link href="/portfolio" className="inline-flex items-center gap-2 font-semibold text-violet-200 hover:text-white">
                Explore Our Work <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((project, i) => (
              <Reveal key={project.slug} delay={i * 0.08}>
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8" aria-labelledby="testimonials-heading">
          <Reveal>
            <SectionHeading eyebrow="Testimonials" title="What clients say" align="center" />
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <Reveal key={`${t.name}-${i}`} delay={i * 0.1}>
                <figure className="flex h-full flex-col rounded-2xl border border-line bg-charcoal p-8">
                  <Quote className="text-violet" size={28} aria-hidden="true" />
                  <blockquote className="mt-4 flex-1 text-mist">&ldquo;{t.quote}&rdquo;</blockquote>
                  <figcaption className="mt-6">
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-sm text-mist">
                      {[t.role, t.company].filter(Boolean).join(", ")}
                    </p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Latest articles */}
      {latest.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8" aria-labelledby="articles-heading">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <SectionHeading eyebrow="Journal" title="Latest articles" />
              <Link href="/blog" className="inline-flex items-center gap-2 font-semibold text-violet-200 hover:text-white">
                Read the blog <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {latest.map((post, i) => (
              <Reveal key={post.slug} delay={i * 0.08}>
                <Link href={`/blog/${post.slug}`} className="group block h-full rounded-2xl border border-line bg-charcoal p-6 transition hover:border-violet/60">
                  <p className="text-xs font-semibold uppercase tracking-widest text-violet">{post.category} · {post.readMinutes} min read</p>
                  <h3 className="mt-3 font-display text-xl font-bold group-hover:text-violet-100">{post.title}</h3>
                  <p className="mt-3 text-sm text-mist">{post.excerpt}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <div className="pb-24">
        <CtaBand
          title="Ready to bring your idea to life?"
          text="Tell us about your project and we will reply within two working days with next steps."
        />
      </div>
    </>
  );
}
