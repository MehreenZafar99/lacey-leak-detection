// Post-export fixes for /out:
// 1. Next.js also exports the 404 page as /404/index.html and /_not-found/index.html.
//    /404.html is the one static hosts (including Vercel) serve, so the copies are removed.
// 2. The client router prefetches dynamic segment data as "__next.$d$slug.__PAGE__.txt",
//    but the export writes it as "__next.$d$slug/__PAGE__.txt". Flattened copies are added
//    so those prefetches do not 404.
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "out");
if (!fs.existsSync(path.join(OUT, "404.html"))) throw new Error("out/404.html is missing");
for (const dir of ["404", "_not-found"]) fs.rmSync(path.join(OUT, dir), { recursive: true, force: true });
for (const f of ["_not-found.txt", "404.txt"]) fs.rmSync(path.join(OUT, f), { force: true });

let copies = 0;
function flatten(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith("__next.")) {
      for (const rel of fs.readdirSync(full, { recursive: true })) {
        const src = path.join(full, rel);
        if (!fs.statSync(src).isFile()) continue;
        const flat = path.join(dir, `${entry.name}.${rel.split(path.sep).join(".")}`);
        if (!fs.existsSync(flat)) {
          fs.copyFileSync(src, flat);
          copies++;
        }
      }
    } else {
      flatten(full);
    }
  }
}
flatten(OUT);
console.log(`postbuild: removed duplicate 404 exports, added ${copies} prefetch file copies`);
