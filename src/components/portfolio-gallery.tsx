"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ProjectCard } from "@/components/ui";
import type { Project } from "@/lib/site-data";

export function PortfolioGallery({ projects, categories }: { projects: Project[]; categories: string[] }) {
  const [filter, setFilter] = useState<string>("All");
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const inCategory = filter === "All" || p.category === filter;
      const matches =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.tools.some((t) => t.toLowerCase().includes(q));
      return inCategory && matches;
    });
  }, [projects, filter, query]);

  const filters = ["All", ...categories];

  return (
    <div>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-4 py-2 text-sm transition ${
                filter === f
                  ? "border-violet bg-violet/20 text-white"
                  : "border-line text-mist hover:border-violet/60 hover:text-white"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <label className="relative block w-full lg:w-80">
          <span className="sr-only">Search projects</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mist" size={18} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, client or tool"
            className="w-full rounded-full border border-line bg-charcoal py-3 pl-11 pr-4 text-sm text-white placeholder:text-mist/60 focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/30"
          />
        </label>
      </div>

      <p className="mt-8 text-sm text-mist" aria-live="polite">
        Showing {results.length} of {projects.length} projects
      </p>

      {results.length > 0 ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {results.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-line p-12 text-center">
          <h2 className="font-display text-2xl font-bold">No projects match</h2>
          <p className="mt-3 text-mist">Try another category or clear your search.</p>
          <button
            type="button"
            onClick={() => {
              setFilter("All");
              setQuery("");
            }}
            className="mt-6 rounded-full border border-line px-5 py-2 text-sm hover:border-violet"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
