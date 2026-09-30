import Link from "next/link";
import { MapPin } from "lucide-react";
import { serviceIcon } from "./icons";
import { ensureTrailingSlash } from "@/lib/mdast";

export interface Chip {
  url: string;
  label: string;
}

/** Wrapping row of pill links (related services, nearby neighborhoods). */
export function ChipLinks({ chips }: { chips: Chip[] }) {
  return (
    <ul role="list" className="mt-5 flex flex-wrap gap-2.5">
      {chips.map((chip) => {
        const Icon = chip.url.startsWith("/service-areas/") ? MapPin : serviceIcon(chip.url);
        return (
          <li key={chip.url}>
            <Link
              href={ensureTrailingSlash(chip.url)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[0.95rem] font-medium text-deep shadow-[0_1px_2px_rgb(15_27_36/0.05)] transition-colors hover:border-signal hover:bg-deep hover:text-white"
            >
              <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-signal" />
              {chip.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
