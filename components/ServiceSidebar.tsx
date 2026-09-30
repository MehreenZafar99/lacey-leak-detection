import Link from "next/link";
import { CallButton } from "./CallButton";
import { serviceIcon } from "./icons";
import type { NavLink } from "@/lib/content";

/** Sticky desktop sidebar on service pages: call box plus links to the other services. */
export function ServiceSidebar({ services }: { services: NavLink[] }) {
  return (
    <aside aria-label="Call and other services" className="w-[19rem] space-y-5">
      <div className="on-dark relative overflow-hidden rounded-2xl bg-deep p-6 text-white shadow-lift">
        <p className="font-display text-2xl font-semibold">Seeing this?</p>
        <p className="mt-1 text-[0.95rem] text-white/80">Talk to a real person about what you are seeing.</p>
        <CallButton fullWidth className="mt-5" />
      </div>
      <nav aria-label="Other leak detection services" className="rounded-2xl border border-line bg-white p-5 shadow-card">
        <p className="px-1 text-[0.72rem] font-semibold tracking-[0.08em] text-muted uppercase">Other services</p>
        <ul role="list" className="mt-2">
          {services.map((s) => {
            const Icon = serviceIcon(s.url);
            return (
              <li key={s.url}>
                <Link
                  href={s.url}
                  className="flex items-center gap-2.5 rounded-lg px-1 py-1.5 text-[0.9rem] font-medium text-ink transition-colors hover:bg-mist hover:text-deep"
                >
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-deep" />
                  {s.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
