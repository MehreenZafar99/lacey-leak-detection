// Checks the static export in /out. Run after `npm run build` with: npm run verify
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "out");
const ROOT = process.cwd();
const errors = [];
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) return ["node_modules", ".next", ".git", "out", "lacey-leak-site"].includes(d.name) && dir === ROOT ? [] : walk(p);
    return [p];
  });

const files = walk(OUT);
const htmlFiles = files.filter((f) => f.endsWith(".html"));
const pages = htmlFiles.filter((f) => f.endsWith("index.html"));
const rel = (f) => "/" + path.relative(OUT, f).replace(/\\/g, "/");

console.log(`HTML pages (index.html): ${pages.length}`);
if (pages.length !== 36) errors.push(`Expected 36 pages, found ${pages.length}`);
if (!fs.existsSync(path.join(OUT, "404.html"))) errors.push("Missing 404.html");

// Placeholders
const textFiles = files.filter((f) => /\.(html|txt|xml|json|webmanifest|js)$/.test(f));
const dates = new Set();
for (const f of textFiles) {
  const s = fs.readFileSync(f, "utf8");
  if (s.includes("{{PHONE}}")) errors.push(`{{PHONE}} found in ${rel(f)}`);
  if (f.endsWith(".html") && s.includes("[DATE]")) dates.add(rel(f));
}

// Forms in source and output
const sourceFiles = walk(ROOT).filter((f) => /\.(tsx?|jsx?|mdx?|html|css)$/.test(f) && !f.includes(`${path.sep}out${path.sep}`));
for (const f of [...sourceFiles, ...htmlFiles]) {
  const s = fs.readFileSync(f, "utf8");
  for (const tag of ["<form", "<input", "<textarea"]) {
    if (s.toLowerCase().includes(tag) && !f.endsWith("verify-out.mjs")) errors.push(`${tag} found in ${path.relative(ROOT, f)}`);
  }
}

// Links, metadata, JSON-LD
const exists = (href) => {
  const clean = href.split("#")[0].split("?")[0];
  if (!clean) return true;
  const p = path.join(OUT, decodeURIComponent(clean));
  return (clean.endsWith("/") && fs.existsSync(path.join(p, "index.html"))) || (fs.existsSync(p) && fs.statSync(p).isFile());
};
const seen = { title: new Map(), description: new Map(), canonical: new Map() };
let linkCount = 0;
let jsonLdCount = 0;
for (const f of htmlFiles) {
  const s = fs.readFileSync(f, "utf8");
  const page = rel(f);
  for (const m of s.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const href = m[1].replace(/&amp;/g, "&");
    if (/^(https?:|tel:|mailto:|data:)/.test(href)) continue;
    if (href.startsWith("#")) {
      const id = href.slice(1);
      if (id && !s.includes(`id="${id}"`)) errors.push(`${page}: anchor ${href} has no target`);
      continue;
    }
    linkCount++;
    if (!exists(href)) errors.push(`${page}: broken link ${href}`);
    if (href.startsWith("/") && !href.startsWith("/_next") && !/\.[a-z0-9]+$/i.test(href.split("#")[0]) && !href.split("#")[0].endsWith("/")) {
      errors.push(`${page}: link without trailing slash ${href}`);
    }
  }
  const h1s = (s.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) errors.push(`${page}: ${h1s} h1 elements`);
  if (!page.endsWith("index.html")) continue;
  const get = (re) => s.match(re)?.[1];
  const values = {
    title: get(/<title>([^<]*)<\/title>/),
    description: get(/<meta name="description" content="([^"]*)"/),
    canonical: get(/<link rel="canonical" href="([^"]*)"/),
  };
  for (const [k, v] of Object.entries(values)) {
    if (!v) errors.push(`${page}: missing ${k}`);
    else if (seen[k].has(v)) errors.push(`${page}: duplicate ${k} (also ${seen[k].get(v)})`);
    else seen[k].set(v, page);
  }
  for (const k of ["og:title", "og:description", "og:url", "og:site_name", "og:type", "og:image", "twitter:card", "twitter:title"]) {
    if (!s.includes(`property="${k}"`) && !s.includes(`name="${k}"`)) errors.push(`${page}: missing ${k}`);
  }
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
      jsonLdCount++;
    } catch (e) {
      errors.push(`${page}: invalid JSON-LD (${e.message})`);
    }
  }
  const levels = [...s.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  for (let i = 1; i < levels.length; i++) {
    if (levels[i] > levels[i - 1] + 1) {
      errors.push(`${page}: heading jumps from h${levels[i - 1]} to h${levels[i]}`);
      break;
    }
  }
}

const sitemap = fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8");
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (locs.length !== 36) errors.push(`sitemap has ${locs.length} URLs`);
if (locs.some((l) => !l.endsWith("/"))) errors.push("sitemap URL without trailing slash");

console.log(`Internal links checked: ${linkCount}`);
console.log(`JSON-LD blocks parsed: ${jsonLdCount}`);
console.log(`Sitemap URLs: ${locs.length}`);
console.log(`[DATE] placeholders: ${dates.size ? [...dates].join(", ") : "none"}`);
if (errors.length) {
  console.error(`\n${errors.length} problem(s):\n` + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
console.log("\nAll checks passed.");
