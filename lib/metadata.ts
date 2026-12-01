import type { Metadata } from "next";
import type { ContentPage } from "./content";
import { SITE, absoluteUrl } from "./site";

export const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: `${SITE.name}: Water Leak Detection in Lacey, WA`,
};

export function pageMetadata({ title, description, url }: Pick<ContentPage, "title" | "description" | "url">): Metadata {
  const canonical = absoluteUrl(url);
  const legal = url === "/privacy-policy/" || url === "/terms/";
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    robots: legal ? { index: false, follow: true } : undefined,
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE.name,
      type: "website",
      locale: "en_US",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE.url],
    },
  };
}
