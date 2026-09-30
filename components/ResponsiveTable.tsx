import type { ReactNode } from "react";

interface ResponsiveTableProps {
  headers: string[];
  rows: ReactNode[][];
  /** Emphasize the second column (price ranges). */
  highlightSecond?: boolean;
  caption?: string;
}

/** Styled table on desktop; each row becomes a stacked card on phones (see .rtable in globals.css). */
export function ResponsiveTable({ headers, rows, highlightSecond = false, caption }: ResponsiveTableProps) {
  return (
    <div className="mt-6 md:overflow-hidden md:rounded-card md:border md:border-line md:bg-white md:shadow-card">
      <table role="table" className="rtable w-full border-collapse text-left text-[0.95rem] leading-relaxed">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead role="rowgroup" className="bg-deep text-white">
          <tr role="row">
            {headers.map((h, i) => (
              <th key={i} role="columnheader" scope="col" className="px-5 py-3.5 font-display font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((row, r) => (
            <tr key={r} role="row" className="md:border-t md:border-line md:first:border-t-0 md:even:bg-mist/70">
              {row.map((cell, c) => (
                <td
                  key={c}
                  role="cell"
                  data-label={headers[c]}
                  className={`align-top md:px-5 md:py-4 ${c === 0 ? "md:font-semibold md:text-ink" : "text-ink/85"} ${
                    highlightSecond && c === 1 ? "font-display font-semibold text-deep md:whitespace-nowrap" : ""
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Table rows as standalone cards at every width (used on the service areas hub). */
export function TableCards({ headers, rows }: { headers: string[]; rows: ReactNode[][] }) {
  return (
    <ul role="list" className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {rows.map((row, r) => (
        <li key={r} className="flex flex-col rounded-card border border-line bg-white p-6 shadow-card">
          <p className="font-display text-lg leading-snug font-semibold text-deep">{row[0]}</p>
          <dl className="mt-3 space-y-3 border-t border-line pt-3">
            {row.slice(1).map((cell, c) => (
              <div key={c}>
                <dt className="text-[0.72rem] font-semibold tracking-[0.08em] text-muted uppercase">{headers[c + 1]}</dt>
                <dd className="mt-0.5 text-[0.95rem] leading-relaxed text-ink/85">{cell}</dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ul>
  );
}
