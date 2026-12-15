import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { studio } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms for enquiries, projects, payments, revisions and file ownership with NEXORA 3D STUDIO.",
};

export default function TermsPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Terms and Conditions" text="Last updated: 9 December 2026" />
      <article className="mx-auto max-w-3xl space-y-6 px-4 py-20 leading-relaxed text-mist sm:px-6 lg:px-8">
        <h2 className="pt-4 font-display text-2xl font-bold text-white">Enquiries</h2>
        <p>Submitting an enquiry does not create a contract. A binding agreement exists only once a written proposal is accepted by both parties.</p>
        <h2 className="pt-4 font-display text-2xl font-bold text-white">Pricing</h2>
        <p>Package prices on this site are illustrative. Final prices are confirmed in the proposal, which states scope, revisions and deliverables.</p>
        <h2 className="pt-4 font-display text-2xl font-bold text-white">Payments</h2>
        <p>Projects are invoiced in milestones unless the agreement says otherwise. Work begins once the first milestone is paid.</p>
        <h2 className="pt-4 font-display text-2xl font-bold text-white">Revisions</h2>
        <p>Each package includes a set number of revision rounds. Changes outside the agreed scope are quoted separately.</p>
        <h2 className="pt-4 font-display text-2xl font-bold text-white">Ownership and licensing</h2>
        <p>Final deliverables are licensed to the client as set out in the proposal. The studio may show approved work in its portfolio unless you ask us not to.</p>
        <h2 className="pt-4 font-display text-2xl font-bold text-white">Contact</h2>
        <p>Questions about these terms can be sent to <a className="text-violet-200 hover:text-white" href={`mailto:${studio.email}`}>{studio.email}</a>.</p>
        <p className="pt-6 text-sm">This is placeholder terms text for a fictional studio. Have a qualified lawyer review it before using it for a real business.</p>
      </article>
    </>
  );
}
