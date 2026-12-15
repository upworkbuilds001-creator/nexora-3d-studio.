import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { CtaBand, PageHero } from "@/components/ui";
import { faqs } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers to common questions about timelines, revisions, engines, file ownership and payments.",
};

export default function FaqPage() {
  return (
    <>
      <PageHero eyebrow="FAQ" title="Questions, answered." text="Can't find what you need? Contact us and we will reply within two working days." />
      <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="divide-y divide-line rounded-2xl border border-line bg-charcoal">
          {faqs.map((item) => (
            <details key={item.q} className="group p-6">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold marker:hidden">
                {item.q}
                <ChevronDown className="shrink-0 text-violet transition group-open:rotate-180" size={20} aria-hidden="true" />
              </summary>
              <p className="mt-4 leading-relaxed text-mist">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
      <div className="pb-24">
        <CtaBand title="Still have a question?" text="Send us a note with your brief and we will answer it directly." />
      </div>
    </>
  );
}
