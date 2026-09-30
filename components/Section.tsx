import type { ReactNode } from "react";

export type SectionTone = "white" | "mist";

interface SectionProps {
  tone: SectionTone;
  children: ReactNode;
  /** Leaves room on the right for the sticky service sidebar on desktop. */
  withSidebar?: boolean;
}

export function Section({ tone, children, withSidebar = false }: SectionProps) {
  return (
    <section className={tone === "mist" ? "bg-mist" : "bg-white"}>
      <div
        className={`mx-auto max-w-6xl px-5 py-14 sm:px-6 md:py-20 lg:px-8 ${withSidebar ? "lg:pr-[calc(19rem+4.5rem)]" : ""}`}
      >
        {children}
      </div>
    </section>
  );
}
