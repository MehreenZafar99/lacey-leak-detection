import { ArrowDown, MapPin, Phone } from "lucide-react";
import type { Heading, Paragraph, RootContent } from "mdast";
import type { ReactNode } from "react";
import { Breadcrumbs } from "./Breadcrumbs";
import { CallButton } from "./CallButton";
import { ScanBackdrop } from "./ScanBackdrop";
import { Blocks } from "./markdown/Blocks";
import { Inline } from "./markdown/Inline";
import type { Crumb } from "@/lib/content";
import { asCallLine, asHeadingCall, headingId } from "@/lib/mdast";
import { CALL_LABEL, PHONE_TOKEN, SITE, TEL_HREF } from "@/lib/site";

interface HeroProps {
  h1: Heading;
  intro: RootContent[];
  pageUrl: string;
  location: string;
  variant?: "default" | "alert";
  size?: "home" | "page";
  crumbs?: Crumb[];
  aside?: ReactNode;
  secondary?: { href: string; label: string };
}

export function Hero({
  h1,
  intro,
  pageUrl,
  location,
  variant = "default",
  size = "page",
  crumbs,
  aside,
  secondary,
}: HeroProps) {
  const alert = variant === "alert";
  const tone = alert ? "light" : "dark";
  const [first, ...rest] = intro;
  const sub = first?.type === "paragraph" && !asCallLine(first) ? first : null;
  const remaining = sub ? rest : intro;
  const hasCall = JSON.stringify(intro).includes(PHONE_TOKEN);
  const callNode = alert
    ? undefined
    : remaining.find((n): n is Paragraph => n.type === "paragraph" && !!asCallLine(n));
  const callLabel = callNode ? asCallLine(callNode)?.label : undefined;
  const showCall = !alert && (!!callNode || !hasCall);
  const actions =
    showCall || secondary ? (
      <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:flex-wrap">
        {showCall && <CallButton size={size === "home" ? "xl" : "lg"} label={callLabel} />}
        {secondary && (
          <a
            href={secondary.href}
            className="inline-flex min-h-14 items-center gap-2 rounded-full border-2 border-signal px-6 text-lg font-semibold text-white transition-colors hover:bg-signal hover:text-ink"
          >
            {secondary.label}
            <ArrowDown aria-hidden="true" className="h-5 w-5" />
          </a>
        )}
      </div>
    ) : null;

  return (
    <section
      className={`relative isolate overflow-hidden ${alert ? "on-alert bg-alert text-ink" : "on-dark bg-deep text-white"}`}
    >
      <ScanBackdrop id="hero" tone={alert ? "alert" : "dark"} />
      <div
        className={`relative mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 ${size === "home" ? "pt-12 pb-20 md:pt-20 md:pb-28" : "pt-6 pb-14 md:pt-8 md:pb-20"}`}
      >
        {crumbs && (
          <div className="mb-8 md:mb-10">
            <Breadcrumbs crumbs={crumbs} tone={alert ? "alert" : "dark"} />
          </div>
        )}
        <div className={aside ? "grid gap-10 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-start lg:gap-12" : ""}>
          <div className="max-w-3xl">
            {alert && (
              <div className="mb-8">
                <CallButton size="xl" variant="ink" />
              </div>
            )}
            <p
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.85rem] font-medium ${alert ? "border-ink/25 bg-white/30" : "border-white/20 bg-white/5 text-white/90"}`}
            >
              <MapPin aria-hidden="true" className={`h-4 w-4 ${alert ? "text-ink" : "text-signal"}`} />
              {location}
            </p>
            <h1
              className={`mt-4 font-semibold ${size === "home" ? "text-[2.45rem] leading-[1.05] sm:text-6xl md:text-7xl" : "text-[2.2rem] leading-[1.08] sm:text-5xl md:text-[3.6rem]"}`}
            >
              <Inline nodes={h1.children} tone={tone} />
            </h1>
            {sub && (
              <p className={`measure mt-5 text-lg leading-relaxed md:text-xl ${alert ? "text-ink/90" : "text-white/85"}`}>
                <Inline nodes={sub.children} tone={tone} />
              </p>
            )}
            {remaining
              .filter((node) => node !== callNode)
              .map((node, i) => (
                <HeroNode key={i} node={node} pageUrl={pageUrl} alert={alert} />
              ))}
          </div>
          {aside}
        </div>
        {actions}
      </div>
    </section>
  );
}

function HeroNode({
  node,
  pageUrl,
  alert,
}: {
  node: RootContent;
  pageUrl: string;
  alert: boolean;
}) {
  const tone = alert ? "light" : "dark";
  if (node.type === "paragraph") {
    return (
      <p className={`measure mt-5 ${alert ? "text-ink/90" : "text-white/85"}`}>
        <Inline nodes={node.children} tone={tone} />
      </p>
    );
  }
  if (node.type === "heading") {
    const call = asHeadingCall(node);
    if (call?.phoneOnly) {
      return (
        <h2 id={headingId(node)} className="mt-8">
          <a
            href={TEL_HREF}
            aria-label={CALL_LABEL}
            className="inline-flex max-w-full items-center gap-3 rounded-2xl bg-alert px-5 py-4 text-[1.7rem] leading-none whitespace-nowrap min-[400px]:text-[2.1rem] font-semibold tracking-tight text-ink shadow-[0_10px_30px_-12px_rgb(242_165_65/0.9)] transition-colors hover:bg-alert-hover sm:gap-4 sm:px-7 sm:py-5 sm:text-5xl md:text-7xl"
          >
            <Phone aria-hidden="true" className="h-[0.8em] w-[0.8em] shrink-0" strokeWidth={2.25} />
            {SITE.phone}
          </a>
        </h2>
      );
    }
    if (call) {
      return (
        <h2 id={headingId(node)} className="mt-6 text-2xl font-semibold md:text-3xl">
          {call.before}{" "}
          <a href={TEL_HREF} aria-label={CALL_LABEL} className="underline decoration-2 underline-offset-[6px] hover:decoration-4">
            {call.label}
          </a>
        </h2>
      );
    }
    return (
      <h2 id={headingId(node)} className="mt-6 text-2xl font-semibold md:text-3xl">
        <Inline nodes={node.children} tone={tone} />
      </h2>
    );
  }
  return (
    <div className="mt-6">
      <Blocks nodes={[node]} ctx={{ tone, pageUrl }} />
    </div>
  );
}
