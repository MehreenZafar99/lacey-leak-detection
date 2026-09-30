import { Crosshair } from "lucide-react";
import type { ReactNode } from "react";

export interface InfoRow {
  label: string;
  value: ReactNode;
}

interface InfoCardProps {
  title?: ReactNode;
  titleId?: string;
  rows: InfoRow[];
}

/** "At a glance" label/value card shown beside the neighborhood intro. */
export function InfoCard({ title, titleId, rows }: InfoCardProps) {
  return (
    <div className="overflow-hidden rounded-2xl bg-white text-ink shadow-lift ring-1 ring-line">
      {title && (
        <div className="flex items-center gap-3 border-b border-line bg-mist px-5 py-4">
          <Crosshair aria-hidden="true" className="h-5 w-5 shrink-0 text-deep" />
          <h2 id={titleId} className="text-lg font-semibold">
            {title}
          </h2>
        </div>
      )}
      <dl>
        {rows.map((row, i) => (
          <div key={i} className="border-line px-5 py-3.5 not-first:border-t">
            <dt className="text-[0.72rem] font-semibold tracking-[0.08em] text-muted uppercase">{row.label}</dt>
            <dd className="mt-0.5 text-[0.95rem] leading-relaxed">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
