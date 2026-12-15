import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Phone, Globe } from "lucide-react";
import { EnquiryForm } from "@/components/enquiry-form";
import { PageHero } from "@/components/ui";
import { getServices, getStudioSettings } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact",
  description: "Start a 3D project with NEXORA 3D STUDIO. Send an enquiry or contact us directly by email or phone.",
};

type SearchParams = Promise<{ service?: string; package?: string }>;

export default async function ContactPage({ searchParams }: { searchParams: SearchParams }) {
  const { service, package: pkg } = await searchParams;
  const [services, studio] = await Promise.all([getServices(), getStudioSettings()]);
  const serviceTitles = services.map((s) => s.title);
  const matched = serviceTitles.find((t) => t === service);
  const packageNote = pkg ? `I am interested in the ${pkg.slice(0, 40)} package.` : undefined;

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Tell us about your project."
        text="Fill in the form and we will reply within two working days. Every enquiry is read by a producer."
      />
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:px-8">
        <aside className="space-y-8">
          <div>
            <h2 className="font-display text-2xl font-bold">Other ways to reach us</h2>
            <ul className="mt-6 space-y-5 text-mist">
              <li className="flex items-center gap-3">
                <Mail className="text-violet" size={20} aria-hidden="true" />
                <a className="hover:text-white" href={`mailto:${studio.email}`}>{studio.email}</a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="text-violet" size={20} aria-hidden="true" />
                <a className="hover:text-white" href={`tel:${studio.phone.replace(/[^+\d]/g, "")}`}>{studio.phone}</a>
              </li>
              <li className="flex items-center gap-3">
                <Globe className="text-violet" size={20} aria-hidden="true" />
                <span>{studio.address}</span>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold">Social</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {studio.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className="rounded-full border border-line px-4 py-2 text-sm text-mist hover:border-violet hover:text-white">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-sm text-mist">
            Looking at pricing first? <Link href="/pricing" className="text-violet-200 hover:text-white">View packages</Link>.
          </p>
        </aside>

        <div className="rounded-3xl border border-line bg-charcoal p-6 sm:p-10">
          <EnquiryForm serviceTitles={serviceTitles} defaultService={matched} defaultDescription={packageNote} />
        </div>
      </section>
    </>
  );
}
