import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { BlogList } from "@/components/blog-list";
import { blogCategoryNames, getPosts } from "@/lib/content";

export const metadata: Metadata = {
  title: "Blog",
  description: "Process notes, tool comparisons and industry insight from the NEXORA 3D STUDIO team.",
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <PageHero eyebrow="Journal" title="Notes from the studio." text="Process, tools and industry insight from the people making the work." />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <BlogList posts={posts} categories={blogCategoryNames(posts)} />
      </section>
    </>
  );
}
