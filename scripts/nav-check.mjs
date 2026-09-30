// Screenshots the open desktop menus and mobile menu; checks Escape closes a dropdown.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright-core";

const OUT = path.join(process.cwd(), "out");
const SHOTS = path.join(process.cwd(), ".screenshots");
fs.mkdirSync(SHOTS, { recursive: true });
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(OUT, p);
  if (!fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(4174, r));
const browser = await chromium.launch({ channel: "msedge" });

const desk = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await desk.goto("http://localhost:4174/", { waitUntil: "networkidle" });
await desk.click("button:has-text('Service Areas')");
await desk.screenshot({ path: path.join(SHOTS, "nav-areas.png") });
await desk.keyboard.press("Escape");
console.log("areas panel hidden after Escape:", await desk.locator("#nav-areas").isHidden());
console.log("focus returned to trigger:", await desk.evaluate(() => document.activeElement?.textContent));
await desk.click("button:has-text('Services')");
await desk.screenshot({ path: path.join(SHOTS, "nav-services.png") });

const mob = await browser.newPage({ viewport: { width: 375, height: 800 } });
await mob.goto("http://localhost:4174/", { waitUntil: "networkidle" });
await mob.click("button[aria-controls='mobile-menu']");
await mob.click("#mobile-menu summary:has-text('Service Areas')");
await mob.screenshot({ path: path.join(SHOTS, "nav-mobile.png") });

await browser.close();
server.close();
