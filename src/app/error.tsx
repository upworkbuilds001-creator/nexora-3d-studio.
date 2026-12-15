"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

// Shown when a page cannot load its content. Visitors see this instead of placeholder work.
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
      <AlertTriangle className="text-violet" size={48} aria-hidden="true" />
      <h1 className="mt-6 font-display text-3xl font-bold">We could not load this page.</h1>
      <p className="mt-4 text-mist">
        Something went wrong while loading the latest content. Please try again in a moment.
      </p>
      {error.digest && (
        <p className="mt-3 font-mono text-xs text-mist">Reference: {error.digest}</p>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-full bg-gradient-to-r from-violet-deep to-violet px-6 py-3 font-semibold hover:brightness-110"
        >
          Try again
        </button>
        <Link href="/" className="rounded-full border border-line px-6 py-3 font-semibold hover:border-violet">
          Back to home
        </Link>
      </div>
    </section>
  );
}
