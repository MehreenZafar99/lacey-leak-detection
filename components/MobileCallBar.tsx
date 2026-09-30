import { Phone } from "lucide-react";
import { CALL_LABEL, SITE, TEL_HREF } from "@/lib/site";

/** Fixed bottom call bar on phones; <body> reserves matching padding so it never covers content. */
export function MobileCallBar() {
  return (
    <aside aria-label="Call us" className="fixed inset-x-0 bottom-0 z-40 bg-alert pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_-6px_rgb(15_27_36/0.35)] md:hidden">
      <a
        href={TEL_HREF}
        aria-label={CALL_LABEL}
        className="flex h-(--callbar-h) items-center justify-center gap-2.5 font-display text-lg font-semibold text-ink"
      >
        <Phone aria-hidden="true" className="h-5 w-5" strokeWidth={2.25} />
        Call {SITE.phone}
      </a>
    </aside>
  );
}
