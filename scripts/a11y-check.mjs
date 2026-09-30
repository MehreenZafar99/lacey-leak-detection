// Runs axe-core (WCAG 2 A/AA, including color contrast) on every page at phone and desktop widths.
// Usage: node scripts/a11y-check.mjs   (after npm run build)
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";

const require = createRequire(import.meta.url);
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const OUT = path.join(process.cwd(), "out");
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png" };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(OUT, p);
  if (!fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(4175, r));

const sitemap = fs.readFileSync(path.join(OUT, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>[^<]*?\.[a-z]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
urls.push("/404.html");

const browser = await chromium.launch({ channel: "msedge" });
const problems = new Map();
for (const width of [375, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
  for (const url of urls) {
    await page.goto(`http://localhost:4175${url}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.querySelectorAll("main details").forEach((d) => (d.open = true)));
    await page.addScriptTag({ content: AXE });
    const result = await page.evaluate(async () => {
      const r = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] } });
      return r.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes.map((n) => `${n.target.join(" ")} :: ${n.failureSummary?.split("\n").slice(1, 2).join(" ").trim()}`),
      }));
    });
    for (const v of result) {
      const key = `${v.id} (${v.impact}) ${v.help}`;
      if (!problems.has(key)) problems.set(key, []);
      problems.get(key).push(...v.nodes.slice(0, 3).map((n) => `@${width} ${url} ${n}`));
    }
  }
  await page.close();
}
await browser.close();
server.close();

console.log(`Pages checked: ${urls.length} x 2 widths`);
if (!problems.size) {
  console.log("No accessibility or contrast violations found.");
} else {
  for (const [k, nodes] of problems) {
    console.log(`\n${k}  [${nodes.length} occurrences]`);
    for (const n of nodes.slice(0, 8)) console.log(`   ${n}`);
  }
  process.exitCode = 1;
}
