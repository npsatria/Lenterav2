import type { TextFontFamily } from "../types/tipeStudio";

export type FontPresetKey =
  | "editorial-nusantara"
  | "broadside-ringkas"
  | "antologi-arsip";

export const DEFAULT_FONT_PRESET: FontPresetKey = "editorial-nusantara";

export interface FontPresetDefinition {
  label: string;
  description: string;
  display: string;
  subtitle: string;
  body: string;
  mono: string;
}

export const FONT_PRESETS: Record<FontPresetKey, FontPresetDefinition> = {
  "editorial-nusantara": {
    label: "Editorial Cetak (Fraunces + Newsreader)",
    description:
      "Fraunces · Newsreader · Plus Jakarta Sans · JetBrains Mono",
    display: '"Fraunces", Georgia, serif',
    subtitle: '"Newsreader", Georgia, serif',
    body: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  "broadside-ringkas": {
    label: "Broadside Ringkas (Caslon + Literata)",
    description:
      "Libre Caslon Condensed · Literata · Figtree · IBM Plex Mono",
    display: '"Libre Caslon Condensed", Georgia, serif',
    subtitle: '"Literata", Georgia, serif',
    body: '"Figtree", ui-sans-serif, system-ui, sans-serif',
    mono: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  "antologi-arsip": {
    label: "Antologi Arsip (Brygada + Instrument)",
    description:
      "Brygada 1918 · Instrument Sans · Plus Jakarta Sans · JetBrains Mono",
    display: '"Brygada 1918", Georgia, serif',
    subtitle: '"Instrument Sans", ui-sans-serif, system-ui, sans-serif',
    body: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
};

const LEGACY_PRESET_MAP: Record<string, FontPresetKey> = {
  "opsi-a": "editorial-nusantara",
  "opsi-b": "broadside-ringkas",
  "opsi-c": "antologi-arsip",
};

export function normalizeFontPresetKey(
  raw: string | null | undefined
): FontPresetKey {
  if (!raw) return DEFAULT_FONT_PRESET;
  if (raw in FONT_PRESETS) return raw as FontPresetKey;
  if (raw in LEGACY_PRESET_MAP) return LEGACY_PRESET_MAP[raw];
  return DEFAULT_FONT_PRESET;
}

export function applyFontPreset(key: FontPresetKey): void {
  if (typeof document === "undefined") return;
  const preset = FONT_PRESETS[key];
  const root = document.documentElement;
  root.style.setProperty("--font-display", preset.display);
  root.style.setProperty("--font-subtitle", preset.subtitle);
  root.style.setProperty("--font-body", preset.body);
  root.style.setProperty("--font-mono", preset.mono);
  root.dataset.fontPreset = key;
}

const FONT_ROLE_MAP: Record<
  TextFontFamily,
  { cssVar: string; field: "display" | "subtitle" | "body" | "mono" }
> = {
  display: { cssVar: "--font-display", field: "display" },
  subtitle: { cssVar: "--font-subtitle", field: "subtitle" },
  sans: { cssVar: "--font-body", field: "body" },
  mono: { cssVar: "--font-mono", field: "mono" },
};

export function resolveCanvasFontFamily(
  family: TextFontFamily,
  presetKey?: FontPresetKey
): string {
  const mapping = FONT_ROLE_MAP[family] ?? FONT_ROLE_MAP.sans;

  if (!presetKey && typeof window !== "undefined" && typeof document !== "undefined") {
    const computed = getComputedStyle(document.documentElement)
      .getPropertyValue(mapping.cssVar)
      .trim();
    if (computed) return computed;
  }

  return FONT_PRESETS[presetKey ?? DEFAULT_FONT_PRESET][mapping.field];
}

export async function waitForCanvasFonts(): Promise<void> {
  if (
    typeof document !== "undefined" &&
    "fonts" in document &&
    document.fonts?.ready
  ) {
    await document.fonts.ready;
  }
}
