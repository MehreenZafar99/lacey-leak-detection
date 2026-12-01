import type { MetadataRoute } from "next";
import { getAllPages } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

const PRIORITY: Record<string, number> = { home: 1, service: 0.9, area: 0.8, core: 0.7 };

export default function sitemap(): MetadataRoute.Sitemap {
  return getAllPages()
    .filter((p) => p.url !== "/privacy-policy/" && p.url !== "/terms/")
    .slice()
    .sort((a, b) => PRIORITY[b.kind] - PRIORITY[a.kind] || a.url.localeCompare(b.url))
    .map((p) => ({
      url: absoluteUrl(p.url),
      changeFrequency: "monthly",
      priority: p.url === "/privacy-policy/" || p.url === "/terms/" ? 0.3 : PRIORITY[p.kind],
    }));
}
