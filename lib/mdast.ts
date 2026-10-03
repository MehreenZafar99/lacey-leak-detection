import type {
  Heading,
  Link,
  List,
  Paragraph,
  PhrasingContent,
  RootContent,
  Table,
} from "mdast";
import { PHONE_TOKEN, withPhone } from "./site";

type Phrasing = PhrasingContent | readonly PhrasingContent[];

export function rawText(input: Phrasing): string {
  const nodes: readonly PhrasingContent[] = Array.isArray(input) ? input : [input as PhrasingContent];
  return nodes
    .map((n) => {
      if (n.type === "text" || n.type === "inlineCode") return n.value;
      if (n.type === "break") return "\n";
      if ("children" in n) return rawText(n.children as PhrasingContent[]);
      return "";
    })
    .join("");
}

/** Visible text with the phone placeholder resolved and whitespace collapsed. */
export function plainText(input: Phrasing): string {
  return withPhone(rawText(input)).replace(/\s+/g, " ").trim();
}

export function hasPhone(input: Phrasing): boolean {
  return rawText(input).includes(PHONE_TOKEN);
}

export function headingId(h: Heading): string | undefined {
  return (h.data as { id?: string } | undefined)?.id;
}

export function isHeading(node: RootContent | undefined, depth?: number): node is Heading {
  return !!node && node.type === "heading" && (depth === undefined || node.depth === depth);
}

/** Drop leading whitespace (and an optional leading separator) from phrasing content. */
function trimStart(nodes: PhrasingContent[], separator = /^\s+/): PhrasingContent[] {
  const [first, ...rest] = nodes;
  if (first && first.type === "text") {
    const value = first.value.replace(separator, "");
    return value ? [{ ...first, value }, ...rest] : rest;
  }
  return nodes;
}

export interface QaItem {
  question: PhrasingContent[];
  answer: PhrasingContent[];
  openByDefault: boolean;
}

/** `**Question?**` followed by a line break and the answer. */
export function asQa(p: Paragraph): QaItem | null {
  const [first, next, ...rest] = p.children;
  if (!first || first.type !== "strong" || !next) return null;
  if (!rawText(first).trim().endsWith("?")) return null;
  let answer: PhrasingContent[];
  if (next.type === "break") answer = rest;
  else if (next.type === "text" && next.value.startsWith("\n")) answer = [{ ...next, value: next.value.slice(1) }, ...rest];
  else return null;
  if (!plainText(answer)) return null;
  const openByDefault = Boolean((p.data as { openByDefault?: boolean } | undefined)?.openByDefault);
  return { question: first.children, answer, openByDefault };
}

export interface Lead {
  title: PhrasingContent[];
  body: PhrasingContent[];
}

/** `**Short title.** Body text` or `**Title**` + newline + body. */
export function asLead(p: Paragraph): Lead | null {
  const [first, ...rest] = p.children;
  if (!first || first.type !== "strong" || rest.length === 0) return null;
  if (hasPhone(first.children)) return null;
  const next = rest[0];
  let body: PhrasingContent[];
  if (next.type === "break") body = rest.slice(1);
  else if (next.type === "text" && /^\s/.test(next.value)) body = trimStart(rest);
  else return null;
  if (!plainText(body)) return null;
  return { title: first.children, body };
}

/** A paragraph made only of links separated by `·`. */
export function asChips(p: Paragraph): Link[] | null {
  const links: Link[] = [];
  for (const c of p.children) {
    if (c.type === "link") links.push(c);
    else if (c.type === "text" && /^[\s·]*$/.test(c.value)) continue;
    else return null;
  }
  return links.length >= 2 ? links : null;
}

export interface CallLine {
  label: string;
  after: PhrasingContent[];
}

/** `**Call {{PHONE}}** trailing text` or `Call **{{PHONE}}** trailing text`. */
export function asCallLine(p: Paragraph): CallLine | null {
  const idx = p.children.findIndex((c) => c.type === "strong" && hasPhone(c.children));
  if (idx === -1) return null;
  const before = p.children.slice(0, idx);
  if (!/^\s*(call\s*)?$/i.test(rawText(before))) return null;
  const after = p.children.slice(idx + 1);
  if (hasPhone(after)) return null;
  return { label: plainText([...before, p.children[idx]]), after };
}

export interface SplitCall {
  lead: string;
  label: string;
  after: string;
}

/** `Full sentence. Call **{{PHONE}}**, rest of the sentence.` shown as three centered lines. */
export function asSplitCall(p: Paragraph): SplitCall | null {
  const idx = p.children.findIndex((c) => c.type === "strong" && hasPhone(c.children));
  if (idx === -1) return null;
  const before = rawText(p.children.slice(0, idx)).match(/^([\s\S]*[.?!])\s+(call)\s*$/i);
  const after = rawText(p.children.slice(idx + 1)).match(/^,\s*(\S[\s\S]*)$/);
  if (!before || !after || hasPhone(p.children.slice(idx + 1))) return null;
  const rest = after[1].trim();
  return {
    lead: before[1].trim(),
    label: plainText([{ type: "text", value: `${before[2]} ` }, p.children[idx]]),
    after: rest.charAt(0).toUpperCase() + rest.slice(1),
  };
}

export interface HeadingCall {
  before: string;
  label: string;
  phoneOnly: boolean;
}

/** Headings such as `## Call {{PHONE}} now.` or `## {{PHONE}}`. */
export function asHeadingCall(h: Heading): HeadingCall | null {
  const text = rawText(h.children);
  if (!text.includes(PHONE_TOKEN)) return null;
  const match = text.match(/^([\s\S]*?)((?:call\s+)?\{\{PHONE\}\}[\s\S]*)$/i);
  if (!match) return null;
  return {
    before: match[1].trim(),
    label: withPhone(match[2]).trim(),
    phoneOnly: text.trim() === PHONE_TOKEN,
  };
}

/** Two column table whose header row is empty: an "at a glance" card. */
export function isInfoTable(t: Table): boolean {
  const [head, ...rows] = t.children;
  if (!head || rows.length === 0) return false;
  const headEmpty = head.children.every((c) => plainText(c.children) === "");
  return headEmpty && t.children.every((r) => r.children.length === 2);
}

export interface LinkItem {
  url: string;
  title: string;
  description: PhrasingContent[];
}

/** Bullet lists where every item starts with a link (optionally bold). */
export function asLinkList(list: List): LinkItem[] | null {
  const items: LinkItem[] = [];
  for (const item of list.children) {
    const para = item.children[0];
    if (!para || para.type !== "paragraph" || item.children.length > 1) return null;
    const [first, ...rest] = para.children;
    let link: Link | undefined;
    if (first?.type === "link") link = first;
    else if (first?.type === "strong" && first.children.length === 1 && first.children[0].type === "link") {
      link = first.children[0];
    }
    if (!link) return null;
    items.push({ url: link.url, title: plainText(link.children), description: trimStart(rest, /^[\s.·:-]+/) });
  }
  return items.length ? items : null;
}

export function headingLink(h: Heading): Link | null {
  const kids = h.children.filter((c) => !(c.type === "text" && !c.value.trim()));
  return kids.length === 1 && kids[0].type === "link" ? kids[0] : null;
}

export function ensureTrailingSlash(url: string): string {
  if (!url.startsWith("/") || url.includes("#") || url.includes("?")) return url;
  return url.endsWith("/") ? url : `${url}/`;
}
