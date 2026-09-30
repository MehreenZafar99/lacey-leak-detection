"use client";

import Link from "next/link";
import { ChevronDown, MapPin, Menu, Phone, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CallButton } from "./CallButton";
import { LogoMark } from "./LogoMark";
import { serviceIcon } from "./icons";
import type { AreaGroup, NavLink } from "@/lib/content";
import { CALL_LABEL, SITE, TEL_HREF } from "@/lib/site";

interface HeaderProps {
  services: NavLink[];
  areaGroups: AreaGroup[];
}

type Panel = "services" | "areas" | null;

const SIMPLE_LINKS: NavLink[] = [
  { url: "/leak-detection-cost-lacey-wa/", name: "Cost" },
  { url: "/faq/", name: "FAQ" },
  { url: "/about/", name: "About" },
];

export function Header({ services, areaGroups }: HeaderProps) {
  const [panel, setPanel] = useState<Panel>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const triggers = useRef<Record<"services" | "areas", HTMLButtonElement | null>>({ services: null, areas: null });

  const closeAll = useCallback(() => {
    setPanel(null);
    setMobileOpen(false);
  }, []);

  useEffect(() => {
    if (!panel && !mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (panel) triggers.current[panel]?.focus();
      closeAll();
    };
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) closeAll();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [panel, mobileOpen, closeAll]);

  const toggle = (p: Exclude<Panel, null>) => setPanel((cur) => (cur === p ? null : p));

  return (
    <header ref={headerRef} className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="relative mx-auto flex h-(--header-h) max-w-6xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
        <Link href="/" onClick={closeAll} className="flex items-center gap-2.5 rounded-md">
          <LogoMark className="h-8 w-8 md:h-9 md:w-9" />
          <span className="font-display text-lg leading-none font-semibold tracking-tight text-ink md:text-xl">{SITE.name}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          <DropdownTrigger
            label="Services"
            open={panel === "services"}
            controls="nav-services"
            onClick={() => toggle("services")}
            buttonRef={(el) => {
              triggers.current.services = el;
            }}
          />
          <DropdownTrigger
            label="Service Areas"
            open={panel === "areas"}
            controls="nav-areas"
            onClick={() => toggle("areas")}
            buttonRef={(el) => {
              triggers.current.areas = el;
            }}
          />
          {SIMPLE_LINKS.map((l) => (
            <Link
              key={l.url}
              href={l.url}
              onClick={closeAll}
              className="rounded-lg px-3 py-2 text-[0.95rem] font-medium text-ink transition-colors hover:bg-mist hover:text-deep"
            >
              {l.name}
            </Link>
          ))}
          <CallButton size="sm" className="ml-3" />
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <a
            href={TEL_HREF}
            aria-label={CALL_LABEL}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-alert text-ink"
          >
            <Phone aria-hidden="true" className="h-5 w-5" strokeWidth={2.25} />
          </a>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((o) => !o)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink"
          >
            {mobileOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
          </button>
        </div>

        <div
          id="nav-services"
          hidden={panel !== "services"}
          className="absolute inset-x-5 top-full mt-2 rounded-2xl border border-line bg-white p-5 shadow-lift sm:inset-x-6 lg:inset-x-8"
        >
          <ul role="list" className="grid grid-cols-3 gap-1">
            {services.map((s) => {
              const Icon = serviceIcon(s.url);
              return (
                <li key={s.url}>
                  <Link
                    href={s.url}
                    onClick={closeAll}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-ink transition-colors hover:bg-mist hover:text-deep"
                  >
                    <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-mist text-deep">
                      <Icon className="h-[1.1rem] w-[1.1rem]" />
                    </span>
                    <span className="text-[0.95rem] leading-snug">{s.name}</span>
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/services/"
                onClick={closeAll}
                className="flex h-full items-center rounded-xl px-3 py-2.5 font-semibold text-deep underline decoration-signal decoration-2 underline-offset-4"
              >
                All services
              </Link>
            </li>
          </ul>
        </div>

        <div
          id="nav-areas"
          hidden={panel !== "areas"}
          className="absolute inset-x-5 top-full mt-2 rounded-2xl border border-line bg-white p-6 shadow-lift sm:inset-x-6 lg:inset-x-8"
        >
          <div className="grid grid-cols-4 gap-6">
            {areaGroups.map((g) => (
              <div key={g.name}>
                <p className="text-[0.72rem] font-semibold tracking-[0.08em] text-muted uppercase">{g.name}</p>
                <ul role="list" className="mt-2 space-y-0.5">
                  {g.areas.map((a) => (
                    <li key={a.url}>
                      <Link
                        href={a.url}
                        onClick={closeAll}
                        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[0.95rem] font-medium text-ink transition-colors hover:bg-mist hover:text-deep"
                      >
                        <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-signal" />
                        {a.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Link
            href="/service-areas/"
            onClick={closeAll}
            className="mt-5 inline-block font-semibold text-deep underline decoration-signal decoration-2 underline-offset-4"
          >
            All service areas
          </Link>
        </div>
      </div>

      <div
        id="mobile-menu"
        hidden={!mobileOpen}
        className="max-h-[calc(100dvh-var(--header-h))] overflow-y-auto overscroll-contain border-t border-line bg-white pb-[calc(var(--callbar-h)+1.5rem)] lg:hidden"
      >
        <nav aria-label="Mobile" className="mx-auto max-w-6xl px-5 py-4 sm:px-6">
          <MobileGroup title="Services">
            <ul role="list" className="grid gap-0.5 sm:grid-cols-2">
              {services.map((s) => {
                const Icon = serviceIcon(s.url);
                return (
                  <li key={s.url}>
                    <Link href={s.url} onClick={closeAll} className="flex min-h-11 items-center gap-3 rounded-lg px-2 text-ink hover:bg-mist">
                      <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-deep" />
                      {s.name}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link href="/services/" onClick={closeAll} className="flex min-h-11 items-center px-2 font-semibold text-deep underline decoration-signal decoration-2 underline-offset-4">
                  All services
                </Link>
              </li>
            </ul>
          </MobileGroup>
          <MobileGroup title="Service Areas">
            <div className="space-y-4">
              {areaGroups.map((g) => (
                <div key={g.name}>
                  <p className="px-2 text-[0.72rem] font-semibold tracking-[0.08em] text-muted uppercase">{g.name}</p>
                  <ul role="list" className="mt-1 grid gap-0.5 sm:grid-cols-2">
                    {g.areas.map((a) => (
                      <li key={a.url}>
                        <Link href={a.url} onClick={closeAll} className="flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-ink hover:bg-mist">
                          <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-signal" />
                          {a.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <Link href="/service-areas/" onClick={closeAll} className="flex min-h-11 items-center px-2 font-semibold text-deep underline decoration-signal decoration-2 underline-offset-4">
                All service areas
              </Link>
            </div>
          </MobileGroup>
          <ul role="list" className="border-b border-line py-2">
            {[...SIMPLE_LINKS, { url: "/contact/", name: "Contact" }].map((l) => (
              <li key={l.url}>
                <Link href={l.url} onClick={closeAll} className="flex min-h-12 items-center px-2 text-lg font-medium text-ink">
                  {l.name}
                </Link>
              </li>
            ))}
          </ul>
          <CallButton size="lg" fullWidth className="mt-5" />
        </nav>
      </div>
    </header>
  );
}

function DropdownTrigger({
  label,
  open,
  controls,
  onClick,
  buttonRef,
}: {
  label: string;
  open: boolean;
  controls: string;
  onClick: () => void;
  buttonRef: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onClick}
      className={`flex items-center gap-1 rounded-lg px-3 py-2 text-[0.95rem] font-medium transition-colors hover:bg-mist hover:text-deep ${open ? "bg-mist text-deep" : "text-ink"}`}
    >
      {label}
      <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
    </button>
  );
}

function MobileGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group border-b border-line">
      <summary className="flex min-h-12 cursor-pointer items-center justify-between px-2 text-lg font-medium text-ink">
        {title}
        <ChevronDown aria-hidden="true" className="h-5 w-5 text-deep transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}
