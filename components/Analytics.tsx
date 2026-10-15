"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";

/** Loads GA4 via @next/third-parties only when the page is not on localhost. */
export function Analytics() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const host = window.location.hostname;
    setEnabled(host !== "localhost" && host !== "127.0.0.1");
  }, []);

  if (!enabled) return null;
  return <GoogleAnalytics gaId={SITE.gaId} />;
}
