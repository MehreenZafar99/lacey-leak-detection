// Generates favicon, app icons and the default Open Graph image into /public.
// Run with: npm run assets
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const OUT = path.join(process.cwd(), "public");
fs.mkdirSync(OUT, { recursive: true });

const mark = (size, bg = true) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">
  ${bg ? '<rect width="32" height="32" rx="7" fill="#EEF4F7"/>' : ""}
  <path d="M16 2.5C16 2.5 6 13.6 6 20a10 10 0 0 0 20 0C26 13.6 16 2.5 16 2.5Z" fill="#0B3C5D"/>
  <circle cx="16" cy="20" r="4.6" fill="none" stroke="#FFFFFF" stroke-width="1.8"/>
  <path d="M16 12.6v3.2M16 24.2v3.2M8.6 20h3.2M20.2 20h3.2" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
  <circle cx="16" cy="20" r="1.5" fill="#1FB6C9"/>
</svg>`;

fs.writeFileSync(path.join(OUT, "favicon.svg"), mark(32, false).trim());

const png = (size, bg = true) => sharp(Buffer.from(mark(size, bg))).resize(size, size).png().toBuffer();

const sizes = { "icon-32.png": 32, "apple-touch-icon.png": 180, "icon-192.png": 192, "icon-512.png": 512 };
for (const [name, size] of Object.entries(sizes)) fs.writeFileSync(path.join(OUT, name), await png(size));

// favicon.ico with embedded PNG images (16, 32, 48)
const icoSizes = [16, 32, 48];
const images = await Promise.all(icoSizes.map((s) => png(s)));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(images.length, 4);
let offset = 6 + 16 * images.length;
const entries = images.map((img, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(icoSizes[i] % 256, 0);
  e.writeUInt8(icoSizes[i] % 256, 1);
  e.writeUInt16LE(1, 4);
  e.writeUInt16LE(32, 6);
  e.writeUInt32LE(img.length, 8);
  e.writeUInt32LE(offset, 12);
  offset += img.length;
  return e;
});
fs.writeFileSync(path.join(OUT, "favicon.ico"), Buffer.concat([header, ...entries, ...images]));

// Open Graph image 1200x630
const rings = [90, 160, 230, 300]
  .map((r, i) => `<circle cx="960" cy="315" r="${r}" fill="none" stroke="#1FB6C9" stroke-opacity="0.3" ${i % 2 ? 'stroke-dasharray="3 9"' : ""}/>`)
  .join("");
const og = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0B3C5D"/>
  <g stroke="#FFFFFF" stroke-opacity="0.05">
    ${Array.from({ length: 25 }, (_, i) => `<path d="M${i * 50} 0v630"/>`).join("")}
    ${Array.from({ length: 13 }, (_, i) => `<path d="M0 ${i * 50}h1200"/>`).join("")}
  </g>
  ${rings}
  <path d="M960 0v630M660 315h540" stroke="#1FB6C9" stroke-opacity="0.18"/>
  <circle cx="1040" cy="225" r="9" fill="#F2A541"/>
  <circle cx="1040" cy="225" r="22" fill="none" stroke="#F2A541" stroke-opacity="0.7" stroke-width="2"/>
  <g transform="translate(80 92) scale(2.6)">
    <path d="M16 2.5C16 2.5 6 13.6 6 20a10 10 0 0 0 20 0C26 13.6 16 2.5 16 2.5Z" fill="#FFFFFF"/>
    <circle cx="16" cy="20" r="4.6" fill="none" stroke="#0B3C5D" stroke-width="1.8"/>
    <path d="M16 12.6v3.2M16 24.2v3.2M8.6 20h3.2M20.2 20h3.2" stroke="#0B3C5D" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="16" cy="20" r="1.5" fill="#1FB6C9"/>
  </g>
  <text x="180" y="150" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="40" font-weight="700" fill="#FFFFFF">Lacey Leak Detection</text>
  <text x="80" y="330" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="76" font-weight="700" fill="#FFFFFF">Water Leak Detection</text>
  <text x="80" y="420" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="76" font-weight="700" fill="#1FB6C9">in Lacey, WA</text>
  <rect x="80" y="486" width="120" height="6" rx="3" fill="#F2A541"/>
</svg>`;
await sharp(Buffer.from(og)).png().toFile(path.join(OUT, "og-image.png"));

console.log("Assets written to /public");
