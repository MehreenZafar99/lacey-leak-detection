import { ClipboardCheck, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

interface CalloutProps {
  heading: ReactNode;
  urgent?: boolean;
  children: ReactNode;
}

/** Amber tinted box for "do this now" style action sections. */
export function Callout({ heading, urgent = false, children }: CalloutProps) {
  const Icon = urgent ? TriangleAlert : ClipboardCheck;
  return (
    <div className="relative overflow-hidden rounded-2xl border border-alert bg-alert-tint p-5 shadow-card sm:p-8 md:p-10">
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5 bg-alert" />
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-alert text-ink sm:flex"
        >
          <Icon className="h-6 w-6" strokeWidth={2.25} />
        </span>
        <div className="min-w-0 flex-1">{heading}</div>
      </div>
      <div className="mt-2 sm:pl-16">{children}</div>
    </div>
  );
}
