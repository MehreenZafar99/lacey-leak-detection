import Link from "next/link";
import { ArrowRight, MapPin, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { serviceIcon } from "./icons";
import { ensureTrailingSlash } from "@/lib/mdast";

interface ServiceCardProps {
  url: string;
  title: ReactNode;
  children?: ReactNode;
  headingLevel?: "h3" | "p";
  headingId?: string;
  compact?: boolean;
  icon?: LucideIcon;
}

/** Card with a single stretched link so the whole card is clickable. */
export function ServiceCard({ url, title, children, headingLevel = "h3", headingId, compact = false, icon }: ServiceCardProps) {
  const Icon = icon ?? serviceIcon(url);
  const Title = headingLevel;
  return (
    <div
      className={`group relative flex h-full rounded-card border border-line bg-white shadow-card transition hover:border-signal hover:shadow-lift ${compact ? "items-center gap-4 p-4" : "flex-col p-6"}`}
    >
      <span
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center rounded-xl bg-mist text-deep transition-colors group-hover:bg-deep group-hover:text-signal ${compact ? "h-11 w-11" : "h-12 w-12"}`}
      >
        <Icon className={compact ? "h-5 w-5" : "h-6 w-6"} />
      </span>
      <Title
        id={headingId}
        className={`font-display leading-snug font-semibold text-ink ${compact ? "flex-1 text-[1.025rem]" : "mt-4 text-xl"}`}
      >
        <Link
          href={ensureTrailingSlash(url)}
          className="after:absolute after:inset-0 after:rounded-card after:content-[''] hover:text-deep"
        >
          {title}
        </Link>
      </Title>
      {children && <div className="mt-2 text-[0.975rem] leading-relaxed text-ink/80">{children}</div>}
      {compact ? (
        <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-deep transition-transform group-hover:translate-x-1" />
      ) : (
        <span aria-hidden="true" className="mt-auto flex items-center gap-1.5 pt-5 font-semibold text-deep">
          Learn more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      )}
    </div>
  );
}

export function AreaCard({ url, title, children }: { url: string; title: ReactNode; children?: ReactNode }) {
  return (
    <ServiceCard url={url} title={title} headingLevel="p" icon={MapPin}>
      {children}
    </ServiceCard>
  );
}
