// Full page screenshots of /out at phone, tablet and desktop widths, using the installed Edge.
// Usage: node scripts/screenshots.mjs [/path/ ...]
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright-core";

const OUT = path.join(process.cwd(), "out");
const SHOTS = path.join(process.cwd(), ".screenshots");
fs.mkdirSync(SHOTS, { recursive: true });
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon" };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(OUT, p);
  if (!fs.existsSync(file)) {
    res.writeHead(404, { "content-type": "text/html" });
    return res.end(fs.readFileSync(path.join(OUT, "404.html")));
  }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" });
  res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(4173, r));

const urls = process.argv.slice(2).length ? process.argv.slice(2) : ["/"];
const widths = [375, 768, 1440];
const browser = await chromium.launch({ channel: "msedge" });
for (const url of urls) {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    await page.goto(`http://localhost:4173${url}`, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 0) console.log(`OVERFLOW ${url} @${width}: ${overflow}px`);
    const base = url.replace(/^\/|\/$/g, "").replace(/\//g, "_") || "home";
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    const slice = width < 800 ? 1400 : 1000;
    for (let y = 0, n = 0; y < total; y += slice, n++) {
      await page.screenshot({
        path: path.join(SHOTS, `${base}_${width}_${String(n).padStart(2, "0")}.png`),
        fullPage: true,
        clip: { x: 0, y, width, height: Math.min(slice, total - y) },
      });
    }
    await page.close();
  }
}
await browser.close();
server.close();
console.log(`Screenshots in ${SHOTS}`);
