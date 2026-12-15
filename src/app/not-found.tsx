import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-7xl font-bold text-violet">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold">This page has left the scene.</h1>
      <p className="mt-4 text-mist">The page you are looking for does not exist or has moved.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/" className="rounded-full bg-gradient-to-r from-violet-deep to-violet px-6 py-3 font-semibold hover:brightness-110">
          Back to home
        </Link>
        <Link href="/portfolio" className="rounded-full border border-line px-6 py-3 font-semibold hover:border-violet">
          View portfolio
        </Link>
      </div>
    </section>
  );
}
