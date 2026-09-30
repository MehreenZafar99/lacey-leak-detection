import {
  AudioWaveform,
  Camera,
  Crosshair,
  Droplets,
  Flame,
  Gauge,
  Layers,
  Receipt,
  ScanSearch,
  ShowerHead,
  Shovel,
  Siren,
  SlidersVertical,
  Sprout,
  Thermometer,
  Warehouse,
  Waves,
  Wind,
  Wrench,
  type LucideIcon,
} from "lucide-react";

const SERVICE_ICONS: Record<string, LucideIcon> = {
  "/slab-leak-detection-lacey-wa/": Layers,
  "/hidden-leak-detection-lacey-wa/": ScanSearch,
  "/water-line-leak-detection-lacey-wa/": Shovel,
  "/pipe-leak-detection-lacey-wa/": Wrench,
  "/emergency-leak-detection-lacey-wa/": Siren,
  "/crawl-space-leak-detection-lacey-wa/": Warehouse,
  "/bathroom-shower-leak-detection-lacey-wa/": ShowerHead,
  "/water-heater-leak-detection-lacey-wa/": Flame,
  "/sprinkler-irrigation-leak-detection-lacey-wa/": Sprout,
  "/pool-spa-leak-detection-lacey-wa/": Waves,
  "/high-water-bill-leak-detection-lacey-wa/": Receipt,
};

export function serviceIcon(url: string): LucideIcon {
  return SERVICE_ICONS[url] ?? Crosshair;
}

const TOOL_ICONS: [RegExp, LucideIcon][] = [
  [/meter|pressure/i, Gauge],
  [/isolat|valve/i, SlidersVertical],
  [/acoustic|listen|sound/i, AudioWaveform],
  [/thermal|heat/i, Thermometer],
  [/moisture/i, Droplets],
  [/tracer|gas/i, Wind],
  [/camera/i, Camera],
];

export function toolIcon(title: string): LucideIcon {
  return TOOL_ICONS.find(([re]) => re.test(title))?.[1] ?? Crosshair;
}
