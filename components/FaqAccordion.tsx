import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

export interface FaqItem {
  question: ReactNode;
  answer: ReactNode;
  open?: boolean;
}

/** Native <details>/<summary> accordion: keyboard and screen reader friendly without JS. */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <div className="mt-6 overflow-hidden rounded-card border border-line bg-white shadow-card">
      {items.map((item, i) => (
        <details key={i} open={item.open} className="group border-line not-first:border-t">
          <summary className="flex cursor-pointer items-start justify-between gap-4 px-5 py-4 font-display text-[1.075rem] leading-snug font-semibold text-ink transition-colors hover:bg-mist/60 md:px-7 md:py-5 md:text-lg">
            <span>{item.question}</span>
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mist text-deep transition-transform group-open:rotate-180 group-open:bg-deep group-open:text-white"
            >
              <ChevronDown className="h-4 w-4" strokeWidth={2.5} />
            </span>
          </summary>
          <div className="measure px-5 pb-5 text-ink/85 md:px-7 md:pb-6">{item.answer}</div>
        </details>
      ))}
    </div>
  );
}
