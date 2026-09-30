import type { Heading, Root, RootContent, Table } from "mdast";
import { asCallLine, asHeadingCall, isHeading, isInfoTable } from "./mdast";

export interface Block {
  heading?: Heading;
  nodes: RootContent[];
}

export interface PageParts {
  h1: Heading;
  intro: RootContent[];
  /** "At a glance" block pulled beside the hero on neighborhood pages. */
  glance: { heading: Heading; table: Table } | null;
  segments: RootContent[][];
  /** Closing call to action rendered as a full width dark band. */
  band: RootContent[] | null;
}

export function splitSegments(tree: Root): RootContent[][] {
  const segments: RootContent[][] = [[]];
  for (const node of tree.children) {
    if (node.type === "thematicBreak") segments.push([]);
    else if (node.type !== "html") segments[segments.length - 1].push(node);
  }
  return segments.filter((s) => s.length > 0);
}

export function splitBlocks(nodes: RootContent[]): Block[] {
  const blocks: Block[] = [];
  for (const node of nodes) {
    if (isHeading(node, 2)) blocks.push({ heading: node, nodes: [] });
    else {
      if (blocks.length === 0) blocks.push({ nodes: [] });
      blocks[blocks.length - 1].nodes.push(node);
    }
  }
  return blocks;
}

function isBand(nodes: RootContent[]): boolean {
  if (nodes.length > 3) return false;
  const callable = nodes.some(
    (n) => (n.type === "paragraph" && asCallLine(n)) || (n.type === "heading" && asHeadingCall(n)),
  );
  return callable && nodes.every((n) => n.type === "paragraph" || isHeading(n, 2));
}

function asGlance(nodes: RootContent[]): PageParts["glance"] {
  const [heading, table, ...rest] = nodes;
  if (rest.length || !isHeading(heading, 2) || table?.type !== "table" || !isInfoTable(table)) return null;
  return { heading, table };
}

export function splitPage(tree: Root, opts: { band?: boolean; glance?: boolean } = {}): PageParts {
  const [first, ...segments] = splitSegments(tree);
  const h1Index = first.findIndex((n) => isHeading(n, 1));
  const h1 = first[h1Index] as Heading;
  const intro = first.slice(h1Index + 1);

  let glance: PageParts["glance"] = null;
  if (opts.glance && segments.length) {
    glance = asGlance(segments[0]);
    if (glance) segments.shift();
  }

  let band: RootContent[] | null = null;
  if (opts.band !== false && segments.length && isBand(segments[segments.length - 1])) {
    band = segments.pop() ?? null;
  }
  return { h1, intro, glance, segments, band };
}
