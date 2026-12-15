"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

// Three.js is heavy, so load it only in the browser after the text has rendered.
const HeroScene = dynamic(() => import("@/components/hero-scene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center" aria-hidden="true">
      <div className="h-48 w-48 animate-pulse rounded-full bg-violet/20 blur-2xl" />
    </div>
  ),
});

export function Hero() {
  return (
    <section className="relative isolate min-h-[calc(100vh-5rem)] overflow-hidden">
      <div className="grid-bg absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" aria-hidden="true" />
      <div className="absolute left-1/2 top-1/3 -z-10 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-violet/20 blur-[120px]" aria-hidden="true" />

      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-violet/40 bg-violet/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-violet-200">
            3D creative studio
          </p>
          <h1 className="mt-6 font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl">
            WE BRING <span className="gradient-text">IMAGINATION</span> TO LIFE.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-mist">
            NEXORA 3D STUDIO designs characters, product visuals, animation, environments and game
            assets for brands, studios and creators who need work that stops the scroll.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link
              href="/portfolio"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-deep to-violet px-8 py-3.5 font-semibold shadow-xl shadow-violet/25 transition hover:brightness-110"
            >
              Explore Our Work
              <ArrowRight size={18} className="transition group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center justify-center rounded-full border border-white/25 px-8 py-3.5 font-semibold transition hover:border-white"
            >
              View Our Services
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-[420px] sm:h-[560px]"
        >
          <HeroScene />
        </motion.div>
      </div>
    </section>
  );
}
