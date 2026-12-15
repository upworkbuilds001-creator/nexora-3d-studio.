import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CtaBand } from "@/components/ui";
import { getPost, getPosts } from "@/lib/content";

type Params = { slug: string };

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Article not found" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { type: "article", title: post.title, description: post.excerpt, images: [post.image], publishedTime: post.date },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const [post, all] = await Promise.all([getPost(slug), getPosts()]);
  if (!post) notFound();

  const related = all.filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <>
      <article className="mx-auto max-w-3xl px-4 pt-12 sm:px-6 lg:px-8">
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm text-mist hover:text-white">
          <ArrowLeft size={16} aria-hidden="true" /> Back to blog
        </Link>
        <p className="mt-10 text-xs font-semibold uppercase tracking-widest text-violet">
          {post.category} · {post.readMinutes} min read
        </p>
        <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">{post.title}</h1>
        {post.date && <time dateTime={post.date} className="mt-4 block text-sm text-mist">{post.date}</time>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.image} alt="" className="mt-10 w-full rounded-2xl border border-line" />
        <div className="mt-10 space-y-6 text-lg leading-relaxed text-mist">
          {post.body.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </article>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8" aria-labelledby="related-articles">
          <h2 id="related-articles" className="font-display text-2xl font-bold">Related articles</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {related.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="rounded-2xl border border-line bg-charcoal p-6 hover:border-violet/60">
                <p className="text-xs font-semibold uppercase tracking-widest text-violet">{p.category}</p>
                <h3 className="mt-3 font-display text-xl font-bold">{p.title}</h3>
                <p className="mt-2 text-sm text-mist">{p.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="pb-24">
        <CtaBand title="Want this kind of work?" text="Tell us about your project and we will scope it with you." />
      </div>
    </>
  );
}
