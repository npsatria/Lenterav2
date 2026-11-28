import type {
  LenteraMissionStatus,
  PagePreset,
  PagePresetId,
  PanelLayoutId,
  PanelSlot,
  StudioDocument,
  StudioMetrics,
  StudioPage,
} from "../types/tipeStudio";

export const PAGE_PRESETS: Record<PagePresetId, PagePreset> = {
  "a4-portrait": {
    id: "a4-portrait",
    label: "A4 Portrait (Cetak)",
    width: 794,
    height: 1123,
    mmWidth: 210,
    mmHeight: 297,
    ratioLabel: "1 : 1.414 (ISO A4)",
  },
  "a4-landscape": {
    id: "a4-landscape",
    label: "A4 Landscape",
    width: 1123,
    height: 794,
    mmWidth: 297,
    mmHeight: 210,
    ratioLabel: "1.414 : 1 (ISO A4)",
  },
  "comic-strip": {
    id: "comic-strip",
    label: "Strip Komik 16:9",
    width: 1280,
    height: 720,
    mmWidth: 338.7,
    mmHeight: 190.5,
    ratioLabel: "16 : 9 (Widescreen)",
  },
  "square-post": {
    id: "square-post",
    label: "Poster Persegi 1:1",
    width: 1080,
    height: 1080,
    mmWidth: 210,
    mmHeight: 210,
    ratioLabel: "1 : 1 (Persegi)",
  },
};

export const PANEL_LAYOUT_META: { id: PanelLayoutId; label: string; count: number }[] = [
  { id: "single-poster", label: "Poster 1 Panel", count: 1 },
  { id: "strip-3", label: "Strip 3 Panel", count: 3 },
  { id: "grid-2x2", label: "Grid 2×2", count: 4 },
  { id: "comic-4", label: "Komik 4 Babak", count: 4 },
  { id: "asymmetric-5", label: "Komik 5 Dinamis", count: 5 },
  { id: "manga-6", label: "Grid 6 Panel", count: 6 },
];

export function snapValue(value: number, gridSize: number, enabled: boolean): number {
  if (!enabled || gridSize <= 1) return Math.round(value);
  return Math.round(value / gridSize) * gridSize;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function makePanel(
  index: number,
  x: number,
  y: number,
  w: number,
  h: number
): PanelSlot {
  return {
    id: `panel-${index}`,
    label: `Panel ${index}`,
    x: Math.round(x),
    y: Math.round(y),
    w: Math.round(w),
    h: Math.round(h),
    bgColor: "#FFFDF8",
    borderColor: "#1C1917",
    borderWidth: 3,
    radius: 6,
  };
}

export function buildPanelsForLayout(
  layoutId: PanelLayoutId,
  pageW: number,
  pageH: number,
  safeMargin = 40,
  gutter = 14,
  headerHeight = 104
): PanelSlot[] {
  const left = safeMargin;
  const top = safeMargin + headerHeight;
  const availW = Math.max(200, pageW - safeMargin * 2);
  const availH = Math.max(200, pageH - top - safeMargin - 44);

  if (layoutId === "single-poster") {
    return [makePanel(1, left, top, availW, availH)];
  }

  if (layoutId === "strip-3") {
    const isWide = pageW > pageH;
    if (isWide) {
      const colW = (availW - gutter * 2) / 3;
      return [
        makePanel(1, left, top, colW, availH),
        makePanel(2, left + colW + gutter, top, colW, availH),
        makePanel(3, left + (colW + gutter) * 2, top, colW, availH),
      ];
    }
    const rowH = (availH - gutter * 2) / 3;
    return [
      makePanel(1, left, top, availW, rowH),
      makePanel(2, left, top + rowH + gutter, availW, rowH),
      makePanel(3, left, top + (rowH + gutter) * 2, availW, rowH),
    ];
  }

  if (layoutId === "grid-2x2") {
    const colW = (availW - gutter) / 2;
    const rowH = (availH - gutter) / 2;
    return [
      makePanel(1, left, top, colW, rowH),
      makePanel(2, left + colW + gutter, top, colW, rowH),
      makePanel(3, left, top + rowH + gutter, colW, rowH),
      makePanel(4, left + colW + gutter, top + rowH + gutter, colW, rowH),
    ];
  }

  if (layoutId === "comic-4") {
    const r1H = availH * 0.34;
    const r2H = availH * 0.32;
    const r3H = availH - r1H - r2H - gutter * 2;
    const wLeft = (availW - gutter) * 0.56;
    const wRight = availW - gutter - wLeft;
    return [
      makePanel(1, left, top, availW, r1H),
      makePanel(2, left, top + r1H + gutter, wLeft, r2H),
      makePanel(3, left + wLeft + gutter, top + r1H + gutter, wRight, r2H),
      makePanel(4, left, top + r1H + r2H + gutter * 2, availW, r3H),
    ];
  }

  if (layoutId === "asymmetric-5") {
    const topH = availH * 0.33;
    const midH = availH * 0.33;
    const botH = availH - topH - midH - gutter * 2;
    const c1W = (availW - gutter) * 0.6;
    const c2W = availW - gutter - c1W;
    const halfW = (availW - gutter) / 2;
    return [
      makePanel(1, left, top, c1W, topH),
      makePanel(2, left + c1W + gutter, top, c2W, topH),
      makePanel(3, left, top + topH + gutter, availW, midH),
      makePanel(4, left, top + topH + midH + gutter * 2, halfW, botH),
      makePanel(5, left + halfW + gutter, top + topH + midH + gutter * 2, halfW, botH),
    ];
  }

  // manga-6 (2 cols x 3 rows)
  const colW = (availW - gutter) / 2;
  const rowH = (availH - gutter * 2) / 3;
  return [
    makePanel(1, left, top, colW, rowH),
    makePanel(2, left + colW + gutter, top, colW, rowH),
    makePanel(3, left, top + rowH + gutter, colW, rowH),
    makePanel(4, left + colW + gutter, top + rowH + gutter, colW, rowH),
    makePanel(5, left, top + (rowH + gutter) * 2, colW, rowH),
    makePanel(6, left + colW + gutter, top + (rowH + gutter) * 2, colW, rowH),
  ];
}

export function getDocPages(doc: StudioDocument): StudioPage[] {
  if (Array.isArray(doc.pages) && doc.pages.length > 0) {
    return doc.pages;
  }
  return [
    {
      id: "page-1",
      title: "Halaman 1",
      layoutId: doc.layoutId,
      background: doc.background,
      panels: doc.panels,
      layers: doc.layers,
    },
  ];
}

export function computeStudioMetrics(doc: StudioDocument): StudioMetrics {
  const pageArea = Math.max(1, doc.width * doc.height);
  const panelArea = doc.panels.reduce((sum, p) => sum + p.w * p.h, 0);
  const panelAreaPct = Math.min(100, Math.round((panelArea / pageArea) * 1000) / 10);
  const whitespacePct = Math.max(0, Math.round((100 - panelAreaPct) * 10) / 10);

  const visibleLayers = doc.layers.filter((l) => l.visible);
  const wordCount = doc.layers.reduce((sum, l) => {
    if (l.type === "text" || l.type === "bubble") {
      const words = l.text.trim().split(/\s+/).filter(Boolean);
      return sum + words.length;
    }
    return sum;
  }, 0);

  const m = doc.safeMargin;
  const safeMarginViolations = visibleLayers.filter(
    (l) =>
      l.x < m - 2 ||
      l.y < m - 2 ||
      l.x + l.w > doc.width - m + 2 ||
      l.y + l.h > doc.height - m + 2
  ).length;

  const preset = PAGE_PRESETS[doc.presetId];
  const effectiveDpiAt2x = Math.round(((doc.width * 2) / preset.mmWidth) * 25.4);

  return {
    ratioLabel: preset.ratioLabel,
    panelAreaPct,
    whitespacePct,
    layerCount: doc.layers.length,
    visibleLayerCount: visibleLayers.length,
    wordCount,
    safeMarginViolations,
    effectiveDpiAt2x,
  };
}

export function evaluateLenteraMissions(
  doc: StudioDocument
): LenteraMissionStatus[] {
  const pages = getDocPages(doc);
  const allLayers = pages.flatMap((p) => p.layers).filter((l) => l.visible);
  const metrics = computeStudioMetrics(doc);

  const visualAssetsCount = allLayers.filter(
    (l) => l.type === "image" || l.type === "sticker"
  ).length;
  const totalWordsAllPages = allLayers.reduce((sum, l) => {
    if (l.type === "text" || l.type === "bubble") {
      return sum + l.text.trim().split(/\s+/).filter(Boolean).length;
    }
    return sum;
  }, 0);
  const hasNumericFact = allLayers.some(
    (l) => (l.type === "text" || l.type === "bubble") && /\d/.test(l.text)
  );
  const hasSticker = allLayers.some((l) => l.type === "sticker");
  const bubbleStyles = new Set(
    allLayers
      .filter((l) => l.type === "bubble")
      .map((l) => (l.type === "bubble" ? l.bubbleStyle : ""))
  );

  return [
    {
      id: "visual",
      pillar: "Komik Visual",
      label: "Alur multi-panel terisi ilustrasi",
      detail: `${pages.length} halaman, ${visualAssetsCount} visual (target: >=2 hal atau >=3 visual)`,
      done: pages.length >= 2 || visualAssetsCount >= 3,
    },
    {
      id: "literasi",
      pillar: "Literasi",
      label: "Dialog & narasi naskah lengkap",
      detail: `${totalWordsAllPages}/25 kata di seluruh halaman`,
      done: totalWordsAllPages >= 25 && doc.title.trim().length >= 3,
    },
    {
      id: "numerasi",
      pillar: "Numerasi",
      label: "Batas cetak aman & fakta angka",
      detail:
        metrics.safeMarginViolations === 0 && hasNumericFact
          ? `0 pelanggaran margin, fakta angka terpasang`
          : `${metrics.safeMarginViolations} keluar margin • ${hasNumericFact ? "ada angka" : "belum ada data angka"}`,
      done: metrics.safeMarginViolations === 0 && hasNumericFact,
    },
    {
      id: "berkarya",
      pillar: "Terampil Berkarya",
      label: "Komposisi stiker budaya & variasi balon",
      detail: `${hasSticker ? "Ada stiker Nusantara" : "Belum ada stiker"} • ${bubbleStyles.size} gaya balon`,
      done: hasSticker && bubbleStyles.size >= 2,
    },
  ];
}
