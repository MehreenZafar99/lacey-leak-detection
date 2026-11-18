import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import GithubSlugger from "github-slugger";
import type { Heading, Paragraph, Root, RootContent } from "mdast";
import { asLinkList, asQa, headingLink, isHeading, plainText } from "./mdast";
import { withPhone } from "./site";

export type PageKind = "home" | "core" | "service" | "area";

export interface ContentPage {
  kind: PageKind;
  file: string;
  url: string;
  /** Last URL segment ("" for home). */
  slug: string;
  title: string;
  description: string;
  h1: string;
  tree: Root;
}

export interface NavLink {
  url: string;
  name: string;
}

export interface AreaGroup {
  name: string;
  areas: NavLink[];
}

export interface FaqEntry {
  question: string;
  answer: string;
}

const CONTENT_DIR = path.join(process.cwd(), "content");
const FOLDERS: Record<string, PageKind> = { core: "core", services: "service", "service-areas": "area" };

const CORE_LABELS: Record<string, string> = {
  "/about/": "About",
  "/contact/": "Contact",
  "/services/": "Services",
  "/service-areas/": "Service Areas",
  "/leak-detection-cost-lacey-wa/": "Leak Detection Cost",
  "/faq/": "FAQ",
  "/privacy-policy/": "Privacy Policy",
  "/terms/": "Terms of Use",
};

const AREA_GROUP_ORDER = ["North Lacey", "Central Lacey", "South and Southeast Lacey", "More Lacey Neighborhoods"];

let cache: ContentPage[] | null = null;

/** Flat `key: value` front matter; values may contain colons, so strict YAML is not used. */
function parseFrontmatter(src: string): Record<string, string> {
  const data: Record<string, string> = {};
  for (const line of src.split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (m) data[m[1]] = m[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return data;
}

const MATTER_OPTIONS = { engines: { yaml: { parse: parseFrontmatter, stringify: () => "" } } };

function parseMarkdown(body: string): Root {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(body) as Root;
  const slugger = new GithubSlugger();
  let firstQaMarked = false;
  const visit = (nodes: RootContent[]) => {
    for (const node of nodes) {
      if (node.type === "heading") {
        node.data = { ...node.data, id: slugger.slug(plainText(node.children)) } as Heading["data"];
      } else if (node.type === "paragraph" && !firstQaMarked && asQa(node)) {
        node.data = { ...node.data, openByDefault: true } as Paragraph["data"];
        firstQaMarked = true;
      }
      if ("children" in node && node.type !== "paragraph" && node.type !== "heading") {
        visit(node.children as RootContent[]);
      }
    }
  };
  visit(tree.children);
  return tree;
}

function loadAll(): ContentPage[] {
  const pages: ContentPage[] = [];
  for (const [folder, kind] of Object.entries(FOLDERS)) {
    const dir = path.join(CONTENT_DIR, folder);
    for (const name of fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort()) {
      const file = `${folder}/${name}`;
      const { data, content } = matter(fs.readFileSync(path.join(dir, name), "utf8"), MATTER_OPTIONS);
      const { title, meta_description: description, url } = data as Record<string, unknown>;
      if (typeof title !== "string" || typeof description !== "string" || typeof url !== "string") {
        throw new Error(`${file}: frontmatter needs title, meta_description and url`);
      }
      if (!/^\/([a-z0-9-]+\/)*$/.test(url)) throw new Error(`${file}: url must start and end with "/" (${url})`);
      const tree = parseMarkdown(content);
      const h1s = tree.children.filter((n): n is Heading => isHeading(n, 1));
      if (h1s.length !== 1) throw new Error(`${file}: expected exactly one H1, found ${h1s.length}`);
      pages.push({
        kind: url === "/" ? "home" : kind,
        file,
        url,
        slug: url.split("/").filter(Boolean).pop() ?? "",
        title: withPhone(title),
        description: withPhone(description),
        h1: plainText(h1s[0].children),
        tree,
      });
    }
  }
  const seen = new Set<string>();
  for (const p of pages) {
    if (seen.has(p.url)) throw new Error(`Duplicate url ${p.url}`);
    seen.add(p.url);
  }
  if (pages.length !== 36) throw new Error(`Expected 36 content pages, found ${pages.length}`);
  return pages;
}

export function getAllPages(): ContentPage[] {
  cache ??= loadAll();
  return cache;
}

export function getPage(url: string): ContentPage {
  const page = getAllPages().find((p) => p.url === url);
  if (!page) throw new Error(`No content for ${url}`);
  return page;
}

/** Core and service pages that live directly under the site root, e.g. /about/. */
export function getRootLevelPages(): ContentPage[] {
  return getAllPages().filter((p) => p.url.split("/").filter(Boolean).length === 1 && p.url !== "/service-areas/");
}

export function getAreaPages(): ContentPage[] {
  return getAllPages().filter((p) => p.kind === "area");
}

/** The 11 services, named after the Services hub cards, ordered as on the hub (then home, if present). */
export function getServices(): NavLink[] {
  const hub = getPage("/services/");
  const names = new Map<string, string>();
  const hubOrder: string[] = [];
  for (const n of hub.tree.children) {
    const link = isHeading(n, 3) ? headingLink(n) : null;
    if (link) {
      names.set(link.url, plainText(link.children));
      hubOrder.push(link.url);
    }
  }
  const services = getAllPages().filter((p) => p.kind === "service");
  const homeList = getPage("/")
    .tree.children.map((n) => (n.type === "list" ? asLinkList(n) : null))
    .find((items) => items && items.length === services.length);
  const homeOrder = (homeList ?? []).map((i) => i.url);
  const order = homeOrder.length === services.length ? homeOrder : hubOrder;
  const rank = (url: string) => (order.includes(url) ? order.indexOf(url) : order.length);
  return services
    .map((p) => ({ url: p.url, name: names.get(p.url) ?? p.h1 }))
    .sort((a, b) => rank(a.url) - rank(b.url));
}

/** Neighborhood groups exactly as listed on the Service Areas hub. */
export function getAreaGroups(): AreaGroup[] {
  const nodes = getPage("/service-areas/").tree.children;
  const groups: AreaGroup[] = [];
  let current: string | null = null;
  for (const n of nodes) {
    if (isHeading(n, 2)) current = plainText(n.children);
    else if (n.type === "list" && current) {
      const items = asLinkList(n);
      if (items?.every((i) => i.url.startsWith("/service-areas/"))) {
        groups.push({ name: current, areas: items.map((i) => ({ url: i.url, name: i.title })) });
      }
    }
  }
  const rank = (name: string) => {
    const i = AREA_GROUP_ORDER.indexOf(name);
    return i === -1 ? AREA_GROUP_ORDER.length : i;
  };
  groups.sort((a, b) => rank(a.name) - rank(b.name));
  const listed = groups.flatMap((g) => g.areas.map((a) => a.url));
  const missing = getAreaPages().filter((p) => !listed.includes(p.url));
  if (missing.length) throw new Error(`Areas missing from hub: ${missing.map((m) => m.url).join(", ")}`);
  return groups;
}

export function getAreas(): NavLink[] {
  return getAreaGroups().flatMap((g) => g.areas);
}

export function shortName(page: ContentPage): string {
  if (page.kind === "service") return getServices().find((s) => s.url === page.url)?.name ?? page.h1;
  if (page.kind === "area") return getAreas().find((a) => a.url === page.url)?.name ?? page.h1;
  return CORE_LABELS[page.url] ?? page.h1;
}

export interface Crumb {
  name: string;
  url: string;
}

export function getBreadcrumbs(page: ContentPage): Crumb[] {
  const crumbs: Crumb[] = [{ name: "Home", url: "/" }];
  if (page.kind === "home") return crumbs;
  if (page.kind === "service") crumbs.push({ name: "Services", url: "/services/" });
  if (page.kind === "area") crumbs.push({ name: "Service Areas", url: "/service-areas/" });
  crumbs.push({ name: shortName(page), url: page.url });
  return crumbs;
}

/** Every Q&A pair on the page, as visible text (used for FAQPage schema). */
export function getFaqs(page: ContentPage): FaqEntry[] {
  const out: FaqEntry[] = [];
  for (const n of page.tree.children) {
    const qa = n.type === "paragraph" ? asQa(n) : null;
    if (qa) out.push({ question: plainText(qa.question), answer: plainText(qa.answer) });
  }
  return out;
}
