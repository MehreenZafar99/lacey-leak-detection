import { Phone } from "lucide-react";
import { CALL_LABEL, SITE, TEL_HREF } from "@/lib/site";

type Size = "sm" | "md" | "lg" | "xl";
type Variant = "alert" | "ink";

interface CallButtonProps {
  /** Visible text; defaults to "Call (360) 803-6538". */
  label?: string;
  size?: Size;
  variant?: Variant;
  className?: string;
  fullWidth?: boolean;
}

const SIZES: Record<Size, string> = {
  sm: "min-h-10 px-4 text-[0.95rem] gap-2",
  md: "min-h-12 px-5 text-base gap-2.5",
  lg: "min-h-14 px-7 text-lg gap-3",
  xl: "min-h-16 px-8 text-xl md:text-2xl gap-3",
};

const VARIANTS: Record<Variant, string> = {
  alert: "bg-alert text-ink hover:bg-alert-hover shadow-[0_8px_24px_-10px_rgb(242_165_65/0.8)]",
  ink: "bg-ink text-alert hover:bg-deep",
};

export function CallButton({
  label = `Call ${SITE.phone}`,
  size = "md",
  variant = "alert",
  className = "",
  fullWidth = false,
}: CallButtonProps) {
  return (
    <a
      href={TEL_HREF}
      aria-label={CALL_LABEL}
      className={`inline-flex items-center justify-center rounded-full font-display font-semibold tracking-tight whitespace-nowrap transition-colors ${SIZES[size]} ${VARIANTS[variant]} ${fullWidth ? "w-full" : ""} ${className}`}
    >
      <Phone aria-hidden="true" className="h-[1.1em] w-[1.1em] shrink-0" strokeWidth={2.25} />
      <span>{label}</span>
    </a>
  );
}

/** Phone number used inline inside running text. */
export function InlineCall({ label = SITE.phone }: { label?: string }) {
  return (
    <a
      href={TEL_HREF}
      aria-label={CALL_LABEL}
      className="mx-0.5 inline-flex items-center gap-1.5 rounded-full bg-alert px-3 py-0.5 align-baseline font-semibold whitespace-nowrap text-ink transition-colors hover:bg-alert-hover"
    >
      <Phone aria-hidden="true" className="h-[0.9em] w-[0.9em]" strokeWidth={2.5} />
      {label}
    </a>
  );
}
