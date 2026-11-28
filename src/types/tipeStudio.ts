export type PagePresetId =
  | "a4-portrait"
  | "a4-landscape"
  | "comic-strip"
  | "square-post";

export type PanelLayoutId =
  | "single-poster"
  | "grid-2x2"
  | "strip-3"
  | "comic-4"
  | "asymmetric-5"
  | "manga-6";

export type BubbleStyle = "speech" | "thought" | "shout" | "narration";
export type TailDirection = "bl" | "br" | "tl" | "tr" | "none";
export type TextFontFamily = "display" | "subtitle" | "sans" | "mono";

export interface PagePreset {
  id: PagePresetId;
  label: string;
  width: number;
  height: number;
  mmWidth: number;
  mmHeight: number;
  ratioLabel: string;
}

export interface PanelSlot {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  bgColor: string;
  borderColor: string;
  borderWidth: number;
  radius: number;
}

export interface LayerBase {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  zIndex: number;
}

export interface ImageLayer extends LayerBase {
  type: "image";
  src: string;
  fit: "cover" | "contain";
  caption?: string;
}

export interface StickerLayer extends LayerBase {
  type: "sticker";
  stickerId: string;
  primaryColor: string;
  accentColor: string;
}

export interface BubbleLayer extends LayerBase {
  type: "bubble";
  bubbleStyle: BubbleStyle;
  tailDir: TailDirection;
  text: string;
  fontSize: number;
  textColor: string;
  fillColor: string;
  strokeColor: string;
}

export interface TextLayer extends LayerBase {
  type: "text";
  text: string;
  fontFamily: TextFontFamily;
  fontSize: number;
  fontWeight: 400 | 700 | 800;
  color: string;
  bgColor: string;
  align: "left" | "center" | "right";
  uppercase: boolean;
}

export type StudioLayer = ImageLayer | StickerLayer | BubbleLayer | TextLayer;

export type NewStudioLayer =
  | Omit<ImageLayer, "zIndex">
  | Omit<StickerLayer, "zIndex">
  | Omit<BubbleLayer, "zIndex">
  | Omit<TextLayer, "zIndex">;

export interface StudioPage {
  id: string;
  title: string;
  layoutId: PanelLayoutId;
  background: string;
  panels: PanelSlot[];
  layers: StudioLayer[];
}

export interface StudioDocument {
  title: string;
  subtitle: string;
  author: string;
  storyId: string;
  oralSource?: string;
  presetId: PagePresetId;
  layoutId: PanelLayoutId;
  width: number;
  height: number;
  background: string;
  gridSize: number;
  snapToGrid: boolean;
  showGrid: boolean;
  showSafeMargin: boolean;
  safeMargin: number;
  gutter: number;
  panels: PanelSlot[];
  layers: StudioLayer[];
  activePageIndex?: number;
  pages?: StudioPage[];
}

export interface StudioMetrics {
  ratioLabel: string;
  panelAreaPct: number;
  whitespacePct: number;
  layerCount: number;
  visibleLayerCount: number;
  wordCount: number;
  safeMarginViolations: number;
  effectiveDpiAt2x: number;
}

export interface LenteraMissionStatus {
  id: string;
  pillar: "Komik Visual" | "Literasi" | "Numerasi" | "Terampil Berkarya";
  label: string;
  detail: string;
  done: boolean;
}
