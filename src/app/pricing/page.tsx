import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { CtaBand, PageHero } from "@/components/ui";
import { pricing } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Starter, Professional and Enterprise 3D packages. Illustrative prices, scoped to your project.",
};

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title="Clear packages for every stage."
        text="The prices below are illustrative examples. Final quotes are scoped to your brief after a short discovery call."
      />
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {pricing.map((pkg) => (
            <article
              key={pkg.name}
              className={`flex flex-col rounded-3xl border p-8 ${
                pkg.highlighted ? "glow-border border-violet bg-gradient-to-b from-violet-deep/30 to-charcoal" : "border-line bg-charcoal"
              }`}
            >
              {pkg.highlighted && (
                <p className="mb-4 w-fit rounded-full bg-violet px-3 py-1 text-xs font-semibold uppercase tracking-widest">Most popular</p>
              )}
              <h2 className="font-display text-2xl font-bold">{pkg.name}</h2>
              <p className="mt-4 font-display text-4xl font-bold">{pkg.price}</p>
              <p className="mt-2 text-sm text-mist">{pkg.note}</p>
              <ul className="mt-8 flex-1 space-y-3">
                {pkg.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-mist">
                    <Check className="mt-0.5 shrink-0 text-violet" size={18} aria-hidden="true" /> {f}
                  </li>
                ))}
              </ul>
              <Link
                href={`/contact?package=${encodeURIComponent(pkg.name)}`}
                className={`mt-10 rounded-full px-6 py-3 text-center font-semibold transition ${
                  pkg.highlighted ? "bg-white text-ink hover:bg-violet-100" : "border border-line hover:border-violet"
                }`}
              >
                Enquire about {pkg.name}
              </Link>
            </article>
          ))}
        </div>
        <p className="mt-10 text-center text-sm text-mist">All prices are illustrative and in USD. Taxes and licensing are confirmed in the proposal.</p>
      </section>
      <div className="pb-24">
        <CtaBand title="Need something else?" text="Enterprise projects are scoped individually. Tell us what you have in mind." />
      </div>
    </>
  );
}
