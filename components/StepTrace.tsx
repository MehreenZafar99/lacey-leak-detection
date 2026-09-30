import type { ReactNode } from "react";

export interface Step {
  title?: ReactNode;
  body?: ReactNode;
}

interface StepTraceProps {
  steps: Step[];
  start?: number;
  tone?: "light" | "alert";
}

/** Numbered dots joined by a dashed vertical "trace path". */
export function StepTrace({ steps, start = 1, tone = "light" }: StepTraceProps) {
  const dot =
    tone === "alert"
      ? "bg-ink text-alert border-ink"
      : "bg-deep text-white border-signal";
  const line = tone === "alert" ? "border-ink/35" : "border-signal/60";
  return (
    <ol role="list" start={start} className="mt-6">
      {steps.map((step, i) => (
        <li key={i} className="relative flex gap-4 pb-7 last:pb-0 md:gap-5">
          {i < steps.length - 1 && (
            <span
              aria-hidden="true"
              className={`absolute top-11 bottom-1 left-[1.1875rem] border-l-2 border-dashed ${line}`}
            />
          )}
          <span
            aria-hidden="true"
            className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 font-display text-[0.95rem] font-semibold ${dot}`}
          >
            {start + i}
          </span>
          <div className="min-w-0 flex-1 pt-1.5">
            {step.title && <div className="font-display text-lg leading-snug font-semibold text-ink">{step.title}</div>}
            {step.body && <div className={step.title ? "mt-1.5" : ""}>{step.body}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
