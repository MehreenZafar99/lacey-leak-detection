interface LogoMarkProps {
  className?: string;
  /** Colors for the droplet body and crosshair. */
  tone?: "light" | "dark";
}

/** Droplet with a crosshair: "we pinpoint the source". */
export function LogoMark({ className = "h-8 w-8", tone = "light" }: LogoMarkProps) {
  const body = tone === "light" ? "#0B3C5D" : "#FFFFFF";
  const mark = tone === "light" ? "#FFFFFF" : "#0B3C5D";
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <path d="M16 2.5C16 2.5 6 13.6 6 20a10 10 0 0 0 20 0C26 13.6 16 2.5 16 2.5Z" fill={body} />
      <circle cx="16" cy="20" r="4.6" fill="none" stroke={mark} strokeWidth="1.8" />
      <path d="M16 12.6v3.2M16 24.2v3.2M8.6 20h3.2M20.2 20h3.2" stroke={mark} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="16" cy="20" r="1.5" fill="#1FB6C9" />
    </svg>
  );
}
