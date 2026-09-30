import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { LogoMark } from "./LogoMark";
import type { NavLink } from "@/lib/content";
import { CALL_LABEL, SITE, TEL_HREF } from "@/lib/site";

const COMPANY: NavLink[] = [
  { url: "/about/", name: "About" },
  { url: "/leak-detection-cost-lacey-wa/", name: "Cost" },
  { url: "/faq/", name: "FAQ" },
  { url: "/contact/", name: "Contact" },
  { url: "/privacy-policy/", name: "Privacy Policy" },
  { url: "/terms/", name: "Terms" },
];

function Column({ title, links, cols = 1 }: { title: string; links: NavLink[]; cols?: 1 | 2 }) {
  return (
    <div>
      <h2 className="font-display text-sm font-semibold tracking-[0.08em] text-signal uppercase">{title}</h2>
      <ul role="list" className={`mt-4 grid gap-x-6 gap-y-2 ${cols === 2 ? "sm:grid-cols-2" : ""}`}>
        {links.map((l) => (
          <li key={l.url}>
            <Link href={l.url} className="text-[0.95rem] text-white/80 transition-colors hover:text-white hover:underline hover:underline-offset-4">
              {l.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer({ services, areas }: { services: NavLink[]; areas: NavLink[] }) {
  const year = new Date().getFullYear();
  return (
    <footer className="on-dark border-t border-white/10 bg-ink text-white">
      <div className="mx-auto max-w-6xl px-5 pt-16 pb-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 border-b border-white/10 pb-12 md:flex-row md:items-end md:justify-between">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5 rounded-md">
              <LogoMark tone="dark" className="h-9 w-9" />
              <span className="font-display text-xl font-semibold">{SITE.name}</span>
            </Link>
            <p className="mt-4 max-w-md text-white/75">Water leak detection for homes and buildings across Lacey, WA.</p>
            <address className="mt-3 flex items-center gap-2 text-[0.95rem] text-white/75 not-italic">
              <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-signal" />
              {SITE.address}
            </address>
          </div>
          <a
            href={TEL_HREF}
            aria-label={CALL_LABEL}
            className="group inline-flex items-center gap-3 font-display text-[2.1rem] leading-none font-semibold tracking-tight text-white sm:text-5xl"
          >
            <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-alert text-ink sm:h-14 sm:w-14">
              <Phone className="h-6 w-6" strokeWidth={2.25} />
            </span>
            <span className="underline decoration-signal decoration-2 underline-offset-8 group-hover:decoration-4">{SITE.phone}</span>
          </a>
        </div>
        <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1fr_1.4fr_0.8fr]">
          <Column title="Services" links={services} />
          <Column title="Service Areas" links={areas} cols={2} />
          <Column title="Company" links={COMPANY} />
        </div>
        <p className="border-t border-white/10 pt-8 text-sm text-white/70">
          © {year} {SITE.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
