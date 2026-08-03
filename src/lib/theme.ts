type Rgb = [number, number, number];

const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];

/** Mix `base` toward `target` by `weight` (0 = base, 1 = target). */
function mix(base: Rgb, target: Rgb, weight: number): Rgb {
  return base.map((v, i) => Math.round(v + (target[i] - v) * weight)) as Rgb;
}

function hexToRgb(hex: string): Rgb | null {
  let h = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(h)) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Shades toward white for 50..500, base at 600, shades toward black for 700..950. */
const SHADES: { shade: number; mix: number; target: Rgb }[] = [
  { shade: 50, mix: 0.94, target: WHITE },
  { shade: 100, mix: 0.85, target: WHITE },
  { shade: 200, mix: 0.7, target: WHITE },
  { shade: 300, mix: 0.55, target: WHITE },
  { shade: 400, mix: 0.38, target: WHITE },
  { shade: 500, mix: 0.22, target: WHITE },
  { shade: 600, mix: 0, target: WHITE },
  { shade: 700, mix: 0.12, target: BLACK },
  { shade: 800, mix: 0.24, target: BLACK },
  { shade: 900, mix: 0.38, target: BLACK },
  { shade: 950, mix: 0.5, target: BLACK },
];

/** Build a 50→950 ramp of `R G B` triplets from a single base hex. */
export function colorRamp(hex: string): Record<string, string> | null {
  const base = hexToRgb(hex);
  if (!base) return null;
  const ramp: Record<string, string> = {};
  for (const { shade, mix: w, target } of SHADES) {
    ramp[String(shade)] = (w === 0 ? base : mix(base, target, w)).join(" ");
  }
  return ramp;
}

export const DEFAULT_THEME = { primaryColor: "#1b7bd8", accentColor: "#0d9488" };

export type ThemePreset = { name: string; primaryColor: string; accentColor: string };

/** Quick-pick color pairs shown in Settings → Theme so clients don't need to know hex codes. */
export const THEME_PRESETS: ThemePreset[] = [
  { name: "Default (Medical blue)", primaryColor: "#1b7bd8", accentColor: "#0d9488" },
  { name: "Emerald", primaryColor: "#059669", accentColor: "#0ea5e9" },
  { name: "Ocean", primaryColor: "#0ea5e9", accentColor: "#10b981" },
  { name: "Violet", primaryColor: "#7c3aed", accentColor: "#0d9488" },
  { name: "Rose", primaryColor: "#e11d48", accentColor: "#f59e0b" },
  { name: "Slate", primaryColor: "#334155", accentColor: "#0d9488" },
];

/** Apply brand colors to the whole site via the --primary-* / --accent-* CSS vars. */
export function applyBrandTheme(primary: string, accent: string): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const setRamp = (prefix: string, hex: string) => {
    const ramp = colorRamp(hex);
    if (!ramp) return;
    for (const [shade, value] of Object.entries(ramp)) {
      root.style.setProperty(`--${prefix}-${shade}`, value);
    }
  };
  setRamp("primary", primary);
  setRamp("accent", accent);
}
