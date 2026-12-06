import { siteConfig } from "@/lib/siteConfig";

// ─────────────────────────────────────────────────────────────────────────────
// BOJE SAJTA IZ KONFIGURACIJE / SITE COLORS FROM CONFIG
// Generiše <style> koji preslikava Tailwind "yellow" utility klase na boje
// iz lib/siteConfig.ts (colors.accent / accentLight / accentDark).
// Generates a <style> that maps the Tailwind "yellow" utility classes to the
// colors from lib/siteConfig.ts. With default config values the generated
// CSS is identical to the original Tailwind palette (#EAB308 family), so
// nothing changes visually until the owner edits siteConfig.colors.
// ─────────────────────────────────────────────────────────────────────────────

/** Zadana glavna boja (Tailwind yellow-500) / Default accent */
const DEFAULT_ACCENT = "#EAB308";

/** Tailwind zadane nijanse / Tailwind default shades */
const TW = {
  50: "#FEFCE8",
  100: "#FEF9C3",
  300: "#FDE047",
  400: "#FACC15",
  500: "#EAB308",
  600: "#CA8A04",
  700: "#A16207",
} as const;

type Rgb = [number, number, number];

function hexToRgb(hex: string): Rgb {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function toHex([r, g, b]: Rgb): string {
  const c = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Pomak nijanse za razliku glavne boje prema zadate / Shift a shade by the accent delta */
function shift(base: Rgb, delta: Rgb): Rgb {
  return [
    base[0] + delta[0],
    base[1] + delta[1],
    base[2] + delta[2],
  ];
}

const accent = hexToRgb(siteConfig.colors.accent);
const delta: Rgb = [
  accent[0] - hexToRgb(DEFAULT_ACCENT)[0],
  accent[1] - hexToRgb(DEFAULT_ACCENT)[1],
  accent[2] - hexToRgb(DEFAULT_ACCENT)[2],
];

// Nijanse: 500 = accent, 300/600 polaze od accentLight/accentDark,
// ostale od Tailwind zadanih — sve pomjerene za istu razliku (delta).
// Shades: 500 = accent; 300/600 start from accentLight/accentDark; the rest
// from the Tailwind defaults — all shifted by the same accent delta.
const shade = {
  50: toHex(shift(hexToRgb(TW[50]), delta)),
  100: toHex(shift(hexToRgb(TW[100]), delta)),
  300: toHex(shift(hexToRgb(siteConfig.colors.accentLight), delta)),
  400: toHex(shift(hexToRgb(TW[400]), delta)),
  500: toHex(accent),
  600: toHex(shift(hexToRgb(siteConfig.colors.accentDark), delta)),
  700: toHex(shift(hexToRgb(TW[700]), delta)),
};

const c = siteConfig.colors;

const css = `
/* ── Boje iz siteConfig.colors / Colors from siteConfig.colors ── */
:root, .dark {
  --color-yellow: ${c.accent};
  --color-yellow-light: ${c.accentLight};
  --color-yellow-dark: ${c.accentDark};
  --color-black: ${c.dark};
}
:root {
  --color-bg: ${c.bg};
  --color-white: ${c.bg};
}
.dark {
  --color-bg: ${c.bgDark};
}

/* ── Preslikavanje Tailwind "yellow" utility klasa / Utility class overrides ── */
.bg-yellow-500 { background-color: ${shade[500]}; }
.bg-yellow-400 { background-color: ${shade[400]}; }
.bg-yellow-50 { background-color: ${shade[50]}; }
.dark .dark\\:bg-yellow-500 { background-color: ${shade[500]}; }
.dark .dark\\:bg-yellow-400 { background-color: ${shade[400]}; }

.text-yellow-500 { color: ${shade[500]}; }
.text-yellow-400 { color: ${shade[400]}; }
.text-yellow-600 { color: ${shade[600]}; }
.text-yellow-300 { color: ${shade[300]}; }
.dark .dark\\:text-yellow-500 { color: ${shade[500]}; }
.dark .dark\\:text-yellow-400 { color: ${shade[400]}; }
.dark .dark\\:text-yellow-600 { color: ${shade[600]}; }

.border-yellow-300 { border-color: ${shade[300]}; }

.ring-yellow-500 { --tw-ring-color: ${shade[500]}; }
.focus\\:ring-yellow-500:focus { --tw-ring-color: ${shade[500]}; }

.hover\\:bg-yellow-600:hover { background-color: ${shade[600]}; }
.hover\\:bg-yellow-400:hover { background-color: ${shade[400]}; }
.hover\\:bg-yellow-300:hover { background-color: ${shade[300]}; }
.hover\\:bg-yellow-100:hover { background-color: ${shade[100]}; }
.hover\\:bg-yellow-50:hover { background-color: ${shade[50]}; }
.focus\\:bg-yellow-50:focus { background-color: ${shade[50]}; }
.dark .dark\\:hover\\:bg-yellow-400:hover { background-color: ${shade[400]}; }

.hover\\:text-yellow-400:hover { color: ${shade[400]}; }
.hover\\:text-yellow-700:hover { color: ${shade[700]}; }
.focus\\:text-yellow-700:focus { color: ${shade[700]}; }
.dark .dark\\:hover\\:text-yellow-400:hover { color: ${shade[400]}; }
.dark .dark\\:hover\\:text-yellow-300:hover { color: ${shade[300]}; }
.dark .dark\\:focus\\:text-yellow-400:focus { color: ${shade[400]}; }
`.trim();

export default function ThemeStyle() {
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
