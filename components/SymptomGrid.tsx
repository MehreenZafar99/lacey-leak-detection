import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { serviceIcon } from "./icons";
import { ensureTrailingSlash } from "@/lib/mdast";

export interface Symptom {
  noticed: ReactNode;
  pointsTo: ReactNode;
  linkLabel: ReactNode;
  url: string;
}

interface SymptomGridProps {
  labels: [string, string, string];
  symptoms: Symptom[];
}

/** "Start With What You Noticed": each clue is a card linking to its service page. */
export function SymptomGrid({ labels, symptoms }: SymptomGridProps) {
  return (
    <ul role="list" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {symptoms.map((s) => {
        const Icon = serviceIcon(s.url);
        const urgent = s.url.includes("emergency");
        return (
          <li key={s.url}>
            <Link
              href={ensureTrailingSlash(s.url)}
              className={`group flex h-full flex-col rounded-card border bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift motion-reduce:hover:translate-y-0 ${urgent ? "border-alert" : "border-line hover:border-signal"}`}
            >
              <span
                aria-hidden="true"
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${urgent ? "bg-alert text-ink" : "bg-deep text-signal"}`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="mt-4 text-[0.7rem] font-semibold tracking-[0.08em] text-muted uppercase">{labels[0]}</span>
              <span className="mt-1 font-display text-lg leading-snug font-semibold text-ink">{s.noticed}</span>
              <span className="mt-3 text-[0.7rem] font-semibold tracking-[0.08em] text-muted uppercase">{labels[1]}</span>
              <span className="mt-1 text-[0.95rem] leading-relaxed text-ink/80">{s.pointsTo}</span>
              <span className="mt-auto flex items-center gap-1.5 pt-5 text-[0.95rem] font-semibold text-deep">
                <span className="sr-only">{labels[2]}: </span>
                {s.linkLabel}
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
