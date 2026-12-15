import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { CtaBand, PageHero, SectionHeading } from "@/components/ui";
import { getService, getServices } from "@/lib/content";

type Params = { slug: string };

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return { title: "Service not found" };
  return { title: service.title, description: service.summary, openGraph: { images: [service.image] } };
}

export default async function ServiceDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const [service, all] = await Promise.all([getService(slug), getServices()]);
  if (!service) notFound();

  const others = all.filter((s) => s.slug !== service.slug).slice(0, 3);

  return (
    <>
      <PageHero eyebrow="Service" title={service.title} text={service.summary} />

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line">
          <Image src={service.image} alt={`${service.title} example artwork`} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" priority />
        </div>
        <div>
          <SectionHeading eyebrow="Overview" title="What it involves" text={service.description} />
          {service.deliverables.length > 0 && (
            <>
              <h3 className="mt-12 font-display text-2xl font-bold">Deliverables</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-center gap-3 text-mist">
                    <Check className="text-violet" size={18} aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
            </>
          )}
          <Link
            href={`/contact?service=${encodeURIComponent(service.title)}`}
            className="mt-10 inline-flex rounded-full bg-gradient-to-r from-violet-deep to-violet px-8 py-3.5 font-semibold shadow-lg shadow-violet/25 hover:brightness-110"
          >
            Enquire about {service.title}
          </Link>
        </div>
      </section>

      {service.process.length > 0 && (
        <section className="border-y border-white/5 bg-charcoal/40 py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Process" title="How we work" />
            <ol className="mt-12 grid gap-4 md:grid-cols-5">
              {service.process.map((step, i) => (
                <li key={step} className="rounded-2xl border border-line bg-ink p-6">
                  <p className="text-xs font-semibold text-violet">Step {i + 1}</p>
                  <p className="mt-3 font-semibold">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-bold">Other services</h2>
        <ul className="mt-6 flex flex-wrap gap-3">
          {others.map((s) => (
            <li key={s.slug}>
              <Link href={`/services/${s.slug}`} className="inline-block rounded-full border border-line px-5 py-2.5 text-sm hover:border-violet">
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="pb-24">
        <CtaBand title={`Ready to start with ${service.title}?`} text="Send us your brief and we will come back with a clear plan." />
      </div>
    </>
  );
}
