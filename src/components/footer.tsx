import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { getServices, getStudioSettings } from "@/lib/content";
import { studio as staticStudio } from "@/lib/site-data";

export async function Footer() {
  const [studio, services] = await Promise.all([getStudioSettings(), getServices()]);
  const tagline = staticStudio.tagline;
  return (
    <footer className="mt-24 border-t border-white/5 bg-charcoal/60">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-1">
          <p className="font-display text-lg font-bold tracking-widest">NEXORA<span className="text-violet">.</span>3D</p>
          <p className="mt-4 text-sm leading-relaxed text-mist">{tagline}</p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-widest text-white">Studio</h2>
          <ul className="mt-4 space-y-3 text-sm text-mist">
            <li><Link className="hover:text-white" href="/about">About</Link></li>
            <li><Link className="hover:text-white" href="/portfolio">Portfolio</Link></li>
            <li><Link className="hover:text-white" href="/pricing">Pricing</Link></li>
            <li><Link className="hover:text-white" href="/blog">Blog</Link></li>
            <li><Link className="hover:text-white" href="/faq">FAQ</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-widest text-white">Services</h2>
          <ul className="mt-4 space-y-3 text-sm text-mist">
            {services.map((s) => (
              <li key={s.slug}>
                <Link className="hover:text-white" href={`/services/${s.slug}`}>{s.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-widest text-white">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm text-mist">
            <li>
              <a className="inline-flex items-center gap-2 hover:text-white" href={`mailto:${studio.email}`}>
                <Mail size={16} aria-hidden="true" /> {studio.email}
              </a>
            </li>
            <li>
              <a className="inline-flex items-center gap-2 hover:text-white" href={`tel:${studio.phone.replace(/[^+\d]/g, "")}`}>
                <Phone size={16} aria-hidden="true" /> {studio.phone}
              </a>
            </li>
          </ul>
          <ul className="mt-6 flex flex-wrap gap-3 text-sm">
            {studio.socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-line px-3 py-1.5 text-mist hover:border-violet hover:text-white"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-xs text-mist sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} {studio.name}. Fictional studio for portfolio use.</p>
          <div className="flex gap-6">
            <Link className="hover:text-white" href="/privacy">Privacy Policy</Link>
            <Link className="hover:text-white" href="/terms">Terms and Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
