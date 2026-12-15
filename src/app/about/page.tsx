import type { Metadata } from "next";
import { CtaBand, PageHero, SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/reveal";
import { processSteps, team, tools } from "@/lib/site-data";

export const metadata: Metadata = {
  title: "About Us",
  description: "Meet NEXORA 3D STUDIO: our mission, creative process, tools and team.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="A small studio with a big focus on craft."
        text="NEXORA 3D STUDIO is an independent creative studio. We make 3D characters, products, motion and worlds that feel alive."
      />

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-24 sm:px-6 md:grid-cols-2 lg:px-8">
        <Reveal>
          <div className="rounded-2xl border border-line bg-charcoal p-8">
            <h2 className="font-display text-2xl font-bold">Our mission</h2>
            <p className="mt-4 leading-relaxed text-mist">
              Make ambitious 3D work accessible to teams of every size, with honest timelines, clean files and creative
              direction that holds up under pressure.
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="rounded-2xl border border-line bg-charcoal p-8">
            <h2 className="font-display text-2xl font-bold">Our vision</h2>
            <p className="mt-4 leading-relaxed text-mist">
              A world where every product, character and story can be shown in 3D before it exists, and every
              asset is ready for the platform it lands on.
            </p>
          </div>
        </Reveal>
      </section>

      <section className="border-y border-white/5 bg-charcoal/40 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Creative process" title="How every project moves from idea to delivery" />
          <ol className="mt-14 grid gap-6 md:grid-cols-4">
            {processSteps.map((step, i) => (
              <li key={step.title} className="rounded-2xl border border-line bg-ink p-6">
                <p className="font-display text-4xl font-bold text-violet/70">0{i + 1}</p>
                <h3 className="mt-4 font-display text-xl font-bold">{step.title}</h3>
                <p className="mt-3 text-sm text-mist">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Software and tools" title="The tools behind the work" />
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <li key={tool.name} className="rounded-2xl border border-line bg-charcoal p-6">
              <p className="font-display text-lg font-bold">{tool.name}</p>
              <p className="mt-2 text-sm text-mist">{tool.use}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Team" title="The people behind NEXORA" />
        <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => (
            <li key={member.name} className="rounded-2xl border border-line bg-charcoal p-6">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-violet-deep to-electric font-display text-xl font-bold" aria-hidden="true">
                {member.name.split(" ").map((n) => n[0]).join("")}
              </div>
              <h3 className="mt-5 font-display text-xl font-bold">{member.name}</h3>
              <p className="text-sm text-violet-200">{member.role}</p>
              <p className="mt-3 text-sm text-mist">{member.bio}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="pb-24">
        <CtaBand title="Want to work with us?" text="Tell us about your project and meet the team that will build it." />
      </div>
    </>
  );
}
