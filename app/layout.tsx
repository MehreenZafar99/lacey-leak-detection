import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MobileCallBar } from "@/components/MobileCallBar";
import { getAreaGroups, getAreas, getServices } from "@/lib/content";
import { SITE } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], display: "swap", variable: "--font-space-grotesk" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.domain),
  applicationName: SITE.name,
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B3C5D",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const services = getServices();
  return (
    <html lang="en-US" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="pb-[calc(var(--callbar-h)+env(safe-area-inset-bottom))] md:pb-0">
        <a
          href="#main"
          className="sr-only z-[60] rounded-full bg-ink px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Header services={services} areaGroups={getAreaGroups()} />
        <main id="main">{children}</main>
        <Footer services={services} areas={getAreas()} />
        <MobileCallBar />
        {/*
          ANALYTICS: add your analytics or call tracking snippet here, for example
          with next/script: <Script src="..." strategy="afterInteractive" />.
          No third party scripts are loaded by default.
        */}
      </body>
    </html>
  );
}
