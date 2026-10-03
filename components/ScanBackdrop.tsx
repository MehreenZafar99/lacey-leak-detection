/** Static decorative radar rings and grid for dark hero and band backgrounds. */
export function ScanBackdrop({
  id,
  tone = "dark",
}: {
  /** Unique per page; used for the SVG gradient id. */
  id: string;
  tone?: "dark" | "alert";
}) {
  const gradientId = `sweep-${id}`;
  const stroke = tone === "alert" ? "#0F1B24" : "#1FB6C9";
  const ringOpacity = tone === "alert" ? 0.16 : 0.28;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className={`absolute inset-0 ${tone === "alert" ? "grid-lines-ink" : "grid-lines"}`} />
      <svg
        viewBox="0 0 400 400"
        className="absolute top-1/2 -right-56 h-[36rem] w-[36rem] -translate-y-1/2 sm:-right-40 md:h-[44rem] md:w-[44rem] lg:-right-24"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={stroke} stopOpacity="0" />
            <stop offset="1" stopColor={stroke} stopOpacity={tone === "alert" ? 0.12 : 0.22} />
          </linearGradient>
        </defs>
        <g fill="none" stroke={stroke} strokeOpacity={ringOpacity}>
          <circle cx="200" cy="200" r="190" />
          <circle cx="200" cy="200" r="145" strokeDasharray="2 6" />
          <circle cx="200" cy="200" r="100" />
          <circle cx="200" cy="200" r="55" strokeDasharray="2 6" />
          <path d="M200 0v400M0 200h400" strokeOpacity={ringOpacity * 0.6} />
        </g>
        <path d="M200 200 L390 200 A190 190 0 0 0 334 66 Z" fill={`url(#${gradientId})`} />
        <g>
          <circle cx="282" cy="132" r="5" fill="#F2A541" fillOpacity={tone === "alert" ? 0 : 0.95} />
          <circle cx="282" cy="132" r="12" fill="none" stroke={tone === "alert" ? "#0F1B24" : "#F2A541"} strokeOpacity="0.6" />
        </g>
      </svg>
    </div>
  );
}
