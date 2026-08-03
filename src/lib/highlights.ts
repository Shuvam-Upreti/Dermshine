import type { LucideIcon } from "lucide-react";
import { ShieldCheck, FlaskConical, Clock, Award, Leaf, BadgeCheck, Sparkles, HeartPulse } from "lucide-react";
import type { ProductHighlight } from "@/types";

/** Icon choices for product highlight cards (settings → products). */
export const HIGHLIGHT_ICONS: { key: string; Icon: LucideIcon }[] = [
  { key: "shield", Icon: ShieldCheck },
  { key: "flask", Icon: FlaskConical },
  { key: "clock", Icon: Clock },
  { key: "award", Icon: Award },
  { key: "leaf", Icon: Leaf },
  { key: "check", Icon: BadgeCheck },
  { key: "sparkles", Icon: Sparkles },
  { key: "heart", Icon: HeartPulse },
];

export const HIGHLIGHT_ICON_KEYS = HIGHLIGHT_ICONS.map((h) => h.key);

export function highlightIcon(key: string): LucideIcon {
  return HIGHLIGHT_ICONS.find((h) => h.key === key)?.Icon ?? ShieldCheck;
}

export const DEFAULT_HIGHLIGHTS: ProductHighlight[] = [
  { icon: "shield", label: "GMP certified", sub: "WHO-GMP" },
  { icon: "flask", label: "Tested", sub: "Dermatologically" },
  { icon: "clock", label: "Shelf life", sub: "24 months" },
];

export const DEFAULT_CURRENCY = { code: "NPR", symbol: "Rs." };
