import type { Metadata } from "next";
import { CtaBand, PageHero } from "@/components/ui";
import { PortfolioGallery } from "@/components/portfolio-gallery";
import { getProjects, projectCategoryNames } from "@/lib/content";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Characters, product visualizations, animation, environments and game assets by NEXORA 3D STUDIO.",
};

export default async function PortfolioPage() {
  const projects = await getProjects();
  return (
    <>
      <PageHero
        eyebrow="Portfolio"
        title="Selected work across characters, products, motion and worlds."
        text="Filter by category or search by client and tool. Open any project for the full process."
      />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <PortfolioGallery projects={projects} categories={projectCategoryNames(projects)} />
      </section>
      <div className="pb-24">
        <CtaBand title="Have a project in mind?" text="Tell us what you need and we will show you how we would approach it." />
      </div>
    </>
  );
}
