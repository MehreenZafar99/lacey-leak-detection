import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CallButton } from "@/components/CallButton";
import { ScanBackdrop } from "@/components/ScanBackdrop";
import { ServiceCard } from "@/components/ServiceCard";
import { getServices } from "@/lib/content";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `Page Not Found | ${SITE.name}` },
  description: "This page could not be found. Find the right leak detection service in Lacey, WA or call us.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <section className="on-dark relative isolate overflow-hidden bg-deep text-white">
        <ScanBackdrop id="hero" />
        <div className="mx-auto max-w-6xl px-5 pt-14 pb-16 sm:px-6 md:pt-20 md:pb-24 lg:px-8">
          <p className="font-display text-sm font-semibold tracking-[0.12em] text-signal uppercase">Error 404</p>
          <h1 className="mt-3 max-w-3xl text-[2.3rem] leading-[1.08] font-semibold sm:text-5xl md:text-6xl">
            We traced this link, but there is no page here.
          </h1>
          <p className="measure mt-5 text-lg text-white/85">
            The address may be old or mistyped. Head back to the home page, pick the leak you are dealing with below, or
            just call and tell us what you are seeing.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <CallButton size="lg" />
            <Link
              href="/"
              className="inline-flex min-h-14 items-center gap-2 rounded-full border-2 border-signal px-6 text-lg font-semibold text-white transition-colors hover:bg-signal hover:text-ink"
            >
              <ArrowLeft aria-hidden="true" className="h-5 w-5" />
              Back to home
            </Link>
          </div>
        </div>
      </section>
      <section className="bg-mist">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 md:py-20 lg:px-8">
          <h2 className="text-[1.8rem] font-semibold before:mb-4 before:block before:h-1 before:w-10 before:rounded-full before:bg-signal before:content-[''] md:text-[2.4rem]">
            Leak detection services
          </h2>
          <ul role="list" className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {getServices().map((s) => (
              <li key={s.url}>
                <ServiceCard url={s.url} title={s.name} headingLevel="p" compact />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
