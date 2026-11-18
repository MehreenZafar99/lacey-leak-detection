import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { Section } from "./Section";
import { ServiceCard } from "./ServiceCard";
import { getAreas, getPage, getServices } from "@/lib/content";

/** Homepage-only crawlable directory of every service and neighborhood page. */
export function HomeLinkSections() {
  const services = getServices().map((s) => {
    const page = getPage(s.url);
    return { url: page.url, title: page.h1 };
  });
  const areas = getAreas().map((a) => {
    const page = getPage(a.url);
    return { url: page.url, label: a.name };
  });

  return (
    <>
      <Section tone="white">
        <h2
          id="leak-detection-services-in-lacey"
          className="text-[1.8rem] leading-tight font-semibold text-ink md:text-[2.4rem] before:mb-4 before:block before:h-1 before:w-10 before:rounded-full before:bg-signal before:content-['']"
        >
          Leak detection services in Lacey
        </h2>
        <ul role="list" className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <li key={service.url}>
              <ServiceCard url={service.url} title={service.title} headingLevel="p" compact />
            </li>
          ))}
        </ul>
        <p className="mt-8">
          <Link
            href="/services/"
            className="inline-flex items-center gap-1.5 font-semibold text-deep underline decoration-signal decoration-2 underline-offset-4 transition-colors hover:decoration-deep"
          >
            See all services explained
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </p>
      </Section>

      <Section tone="mist">
        <h2
          id="lacey-neighborhoods-we-cover"
          className="text-[1.8rem] leading-tight font-semibold text-ink md:text-[2.4rem] before:mb-4 before:block before:h-1 before:w-10 before:rounded-full before:bg-signal before:content-['']"
        >
          Lacey neighborhoods we cover
        </h2>
        <ul role="list" className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {areas.map((area) => (
            <li key={area.url}>
              <Link
                href={area.url}
                className="group flex h-full min-h-14 items-center gap-3 rounded-card border border-line bg-white px-4 py-3 shadow-card transition hover:border-signal hover:shadow-lift"
              >
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mist text-deep transition-colors group-hover:bg-deep group-hover:text-signal"
                >
                  <MapPin className="h-5 w-5" />
                </span>
                <span className="font-display text-[1.025rem] leading-snug font-semibold text-ink group-hover:text-deep">
                  {area.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8">
          <Link
            href="/service-areas/"
            className="inline-flex items-center gap-1.5 font-semibold text-deep underline decoration-signal decoration-2 underline-offset-4 transition-colors hover:decoration-deep"
          >
            Full service areas list
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </p>
      </Section>
    </>
  );
}
