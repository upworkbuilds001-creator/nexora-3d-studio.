import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { studio } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How NEXORA 3D STUDIO collects, uses and protects personal information.",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" text="Last updated: 9 December 2026" />
      <article className="prose-legal mx-auto max-w-3xl space-y-6 px-4 py-20 leading-relaxed text-mist sm:px-6 lg:px-8">
        <h2 className="pt-4 font-display text-2xl font-bold text-white">What we collect</h2>
        <p>When you send an enquiry we collect your name, email address, the service you are interested in, your budget range, any deadline you give, and the project description. If you upload reference files, we store them securely to review your brief.</p>
        <h2 className="pt-4 font-display text-2xl font-bold text-white">How we use it</h2>
        <p>We use this information only to respond to your enquiry, prepare a proposal and manage your project. We do not sell personal data or use it for advertising.</p>
        <h2 className="pt-4 font-display text-2xl font-bold text-white">Retention</h2>
        <p>Enquiries that do not become projects are deleted within 12 months. Client project files are kept for the length of the agreed project and any warranty period.</p>
        <h2 className="pt-4 font-display text-2xl font-bold text-white">Your rights</h2>
        <p>You can ask to see, correct or delete your personal data at any time by emailing <a className="text-violet-200 hover:text-white" href={`mailto:${studio.email}`}>{studio.email}</a>.</p>
        <h2 className="pt-4 font-display text-2xl font-bold text-white">Cookies</h2>
        <p>This site uses only the cookies that the browser needs to work. We do not use third-party tracking cookies on this site.</p>
        <p className="pt-6 text-sm">This is placeholder policy text for a fictional studio. Have a qualified lawyer review it before using it for a real business.</p>
      </article>
    </>
  );
}
