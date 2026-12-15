import type { Metadata } from "next";
import { CtaBand, PageHero, SectionHeading, ServiceCard } from "@/components/ui";
import { getServices } from "@/lib/content";

export const metadata: Metadata = {
  title: "Services",
  description: "3D character design, product visualization, modelling, animation, environment design and game asset creation.",
};

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Specialist 3D services for brands, studios and creators."
        text="Choose a service to see what we deliver, how we work and how to start."
      />
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Our services" title="Six ways we can help" />
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <ServiceCard key={service.slug} service={service} />
          ))}
        </div>
      </section>
      <div className="pb-24">
        <CtaBand title="Not sure which service fits?" text="Describe your goal and we will recommend the right mix." />
      </div>
    </>
  );
}
