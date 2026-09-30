import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Crumb } from "@/lib/content";

export function Breadcrumbs({ crumbs, tone = "dark" }: { crumbs: Crumb[]; tone?: "dark" | "light" | "alert" }) {
  const base = tone === "dark" ? "text-white/75" : "text-ink/75";
  const hover = tone === "dark" ? "hover:text-white" : "hover:text-ink";
  const current = tone === "dark" ? "text-white" : "text-ink";
  return (
    <nav aria-label="Breadcrumb" className={`text-[0.85rem] ${base}`}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <li key={c.url} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page" className={`font-medium ${current}`}>
                  {c.name}
                </span>
              ) : (
                <>
                  <Link href={c.url} className={`underline-offset-4 hover:underline ${hover}`}>
                    {c.name}
                  </Link>
                  <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 opacity-70" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
