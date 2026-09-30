import Link from "next/link";
import type { PhrasingContent } from "mdast";
import { Fragment } from "react";
import { InlineCall } from "@/components/CallButton";
import { ensureTrailingSlash, hasPhone, plainText } from "@/lib/mdast";
import { PHONE_TOKEN, SITE } from "@/lib/site";

export type Tone = "light" | "dark";

const LINK_CLASS: Record<Tone, string> = {
  light:
    "font-medium text-deep underline decoration-signal decoration-2 underline-offset-4 transition-colors hover:decoration-deep",
  dark: "font-medium text-white underline decoration-signal decoration-2 underline-offset-4 hover:text-signal",
};

export function MdLink({ url, children, tone = "light", className }: {
  url: string;
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  const cls = className ?? LINK_CLASS[tone];
  if (url.startsWith("/")) {
    return (
      <Link href={ensureTrailingSlash(url)} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <a href={url} className={cls} rel="noopener noreferrer">
      {children}
    </a>
  );
}

function TextWithPhone({ value }: { value: string }) {
  if (!value.includes(PHONE_TOKEN)) return <>{value}</>;
  const parts = value.split(PHONE_TOKEN);
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {part}
          {i < parts.length - 1 && <InlineCall label={SITE.phone} />}
        </Fragment>
      ))}
    </>
  );
}

export function Inline({ nodes, tone = "light" }: { nodes: PhrasingContent[]; tone?: Tone }) {
  return (
    <>
      {nodes.map((node, i) => (
        <InlineNode key={i} node={node} tone={tone} />
      ))}
    </>
  );
}

function InlineNode({ node, tone }: { node: PhrasingContent; tone: Tone }) {
  switch (node.type) {
    case "text":
      return <TextWithPhone value={node.value} />;
    case "strong":
      if (hasPhone(node.children)) return <InlineCall label={plainText(node.children)} />;
      return (
        <strong className={tone === "dark" ? "font-semibold text-white" : "font-semibold text-ink"}>
          <Inline nodes={node.children} tone={tone} />
        </strong>
      );
    case "emphasis":
      return (
        <em>
          <Inline nodes={node.children} tone={tone} />
        </em>
      );
    case "delete":
      return (
        <del>
          <Inline nodes={node.children} tone={tone} />
        </del>
      );
    case "inlineCode":
      return <code className="rounded bg-mist px-1.5 py-0.5 text-[0.9em]">{node.value}</code>;
    case "break":
      return <br />;
    case "link":
      return (
        <MdLink url={node.url} tone={tone}>
          <Inline nodes={node.children} tone={tone} />
        </MdLink>
      );
    default:
      return null;
  }
}
