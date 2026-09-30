import { Crosshair } from "lucide-react";
import type { ReactNode } from "react";
import { toolIcon } from "./icons";

export interface Tool {
  key: string;
  title: ReactNode;
  titleText: string;
  body: ReactNode;
}

/** Detection methods as numbered cards, optionally closed by a highlighted result tile. */
export function ToolStrip({ tools, result }: { tools: Tool[]; result?: ReactNode }) {
  return (
    <ol role="list" className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
      {tools.map((tool, i) => {
        const Icon = toolIcon(tool.titleText);
        return (
          <li
            key={tool.key}
            className="group relative flex flex-col rounded-card border border-line bg-white p-6 shadow-card transition hover:border-signal hover:shadow-lift"
          >
            <div className="flex items-center justify-between">
              <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-xl bg-deep text-signal">
                <Icon className="h-6 w-6" />
              </span>
              <span className="rounded-full bg-mist px-3 py-1 font-display text-sm font-semibold text-deep">
                <span className="sr-only">Method </span>
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <p className="mt-5 font-display text-lg leading-snug font-semibold text-ink">{tool.title}</p>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-ink/80">{tool.body}</p>
          </li>
        );
      })}
      {result && (
        <li className="on-dark relative flex flex-col overflow-hidden rounded-card bg-deep p-6 text-white shadow-lift">
          <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-xl bg-alert text-ink">
            <Crosshair className="h-6 w-6" strokeWidth={2.25} />
          </span>
          <p className="mt-5 text-[1.02rem] leading-relaxed text-white">{result}</p>
        </li>
      )}
    </ol>
  );
}
