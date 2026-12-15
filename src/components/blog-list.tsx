"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { BlogPost } from "@/lib/site-data";

export function BlogList({ posts, categories }: { posts: BlogPost[]; categories: string[] }) {
  const [category, setCategory] = useState<string>("All");
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const inCategory = category === "All" || p.category === category;
      const matches = !q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q);
      return inCategory && matches;
    });
  }, [posts, category, query]);

  const categoryOptions = ["All", ...categories];

  return (
    <div>
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label="Filter articles by category" className="flex flex-wrap gap-2">
          {categoryOptions.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={`rounded-full border px-4 py-2 text-sm transition ${
                category === c ? "border-violet bg-violet/20 text-white" : "border-line text-mist hover:text-white"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="relative block w-full md:w-72">
          <span className="sr-only">Search articles</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mist" size={18} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles"
            className="w-full rounded-full border border-line bg-charcoal py-3 pl-11 pr-4 text-sm placeholder:text-mist/60 focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/30"
          />
        </label>
      </div>

      {results.length > 0 ? (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {results.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-charcoal transition hover:border-violet/60">
              <div className="aspect-[16/9] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={post.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-semibold uppercase tracking-widest text-violet">
                  {post.category} · {post.readMinutes} min read
                </p>
                <h2 className="mt-3 font-display text-xl font-bold">{post.title}</h2>
                <p className="mt-3 flex-1 text-sm text-mist">{post.excerpt}</p>
                <time dateTime={post.date} className="mt-6 text-xs text-mist">{post.date}</time>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-line p-12 text-center">
          <h2 className="font-display text-2xl font-bold">No articles match</h2>
          <p className="mt-3 text-mist">Try a different search or category.</p>
        </div>
      )}
    </div>
  );
}
