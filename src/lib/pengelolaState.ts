import { buildCustomStoryDoc, FOLKLORE_STORIES } from "../data/ceritaRakyat";
import { buildPanelsForLayout, clamp, getDocPages, PAGE_PRESETS } from "./hitunganKanvas";
import {
  MAX_LAYERS_PER_PAGE,
  MAX_STUDIO_PAGES,
  sanitizeCssColor,
  sanitizeImageSrc,
} from "./sanitasiStudio";
import type {
  NewStudioLayer,
  PagePresetId,
  PanelLayoutId,
  StudioDocument,
  StudioLayer,
  StudioPage,
} from "../types/tipeStudio";

export interface HistoryState {
  past: StudioDocument[];
  present: StudioDocument;
  future: StudioDocument[];
}

export interface CustomStoryInput {
  title: string;
  region: string;
  oralSource: string;
  summary: string;
  moral: string;
  numerasiFact: string;
}

export type StudioAction =
  | { type: "SET_DOC"; doc: StudioDocument; record?: boolean }
  | {
      type: "UPDATE_META";
      patch: Partial<
        Pick<
          StudioDocument,
          | "title"
          | "subtitle"
          | "author"
          | "background"
          | "gridSize"
          | "snapToGrid"
          | "showGrid"
          | "showSafeMargin"
          | "gutter"
          | "safeMargin"
        >
      >;
    }
  | { type: "SET_PRESET"; presetId: PagePresetId }
  | { type: "SET_LAYOUT"; layoutId: PanelLayoutId }
  | { type: "LOAD_STORY"; storyId: string }
  | { type: "CREATE_CUSTOM_STORY"; input: CustomStoryInput }
  | { type: "SELECT_PAGE"; index: number }
  | { type: "ADD_PAGE" }
  | { type: "DELETE_PAGE"; index: number }
  | { type: "RENAME_PAGE"; index: number; title: string }
  | { type: "ADD_LAYER"; layer: NewStudioLayer }
  | { type: "UPDATE_LAYER"; id: string; patch: Partial<StudioLayer>; record?: boolean }
  | { type: "MOVE_LAYER_ORDER"; id: string; dir: "up" | "down" | "top" | "bottom" }
  | { type: "DUPLICATE_LAYER"; id: string }
  | { type: "DELETE_LAYER"; id: string }
  | { type: "UNDO" }
  | { type: "REDO" };

const MAX_HISTORY = 50;

function sanitizeLayer(layer: StudioLayer): StudioLayer {
  if (layer.type === "image") {
    return { ...layer, src: sanitizeImageSrc(layer.src) };
  }
  if (layer.type === "sticker") {
    return {
      ...layer,
      primaryColor: sanitizeCssColor(layer.primaryColor, "#B83B24"),
      accentColor: sanitizeCssColor(layer.accentColor, "#D49A2A"),
    };
  }
  if (layer.type === "bubble") {
    return {
      ...layer,
      textColor: sanitizeCssColor(layer.textColor, "#171717"),
      fillColor: sanitizeCssColor(layer.fillColor, "#FFFFFF"),
      strokeColor: sanitizeCssColor(layer.strokeColor, "#171717"),
    };
  }
  return {
    ...layer,
    color: sanitizeCssColor(layer.color, "#171717"),
    bgColor: sanitizeCssColor(layer.bgColor, "transparent", true),
  };
}

export function normalizeDocument(raw: StudioDocument): StudioDocument {
  // Sanitasi warna, URL gambar, batas halaman/lapisan, dan aset .png/.jpg lama menjadi .webp.
  const pages = getDocPages(raw)
    .slice(0, MAX_STUDIO_PAGES)
    .map((page) => ({
      ...page,
      background: sanitizeCssColor(page.background, "#FAF8F4"),
      panels: page.panels.slice(0, MAX_LAYERS_PER_PAGE).map((panel) => ({
        ...panel,
        bgColor: sanitizeCssColor(panel.bgColor, "#FFFFFF"),
        borderColor: sanitizeCssColor(panel.borderColor, "#171717"),
      })),
      layers: page.layers.slice(0, MAX_LAYERS_PER_PAGE).map(sanitizeLayer),
    }));
  const idx = clamp(raw.activePageIndex ?? 0, 0, pages.length - 1);
  const active = pages[idx];
  return {
    ...raw,
    pages,
    activePageIndex: idx,
    layoutId: active.layoutId,
    background: active.background,
    panels: active.panels,
    layers: active.layers,
  };
}

function withActivePage(
  doc: StudioDocument,
  updater: (page: StudioPage, idx: number) => StudioPage
): StudioDocument {
  const pages = getDocPages(doc);
  const idx = clamp(doc.activePageIndex ?? 0, 0, pages.length - 1);
  const nextPage = updater(pages[idx], idx);
  const nextPages = pages.map((p, i) => (i === idx ? nextPage : p));
  return {
    ...doc,
    pages: nextPages,
    activePageIndex: idx,
    layoutId: nextPage.layoutId,
    background: nextPage.background,
    panels: nextPage.panels,
    layers: nextPage.layers,
  };
}

export function createInitialDocument(): StudioDocument {
  const initial =
    FOLKLORE_STORIES.find((s) => s.rarity === "langka") ?? FOLKLORE_STORIES[0];
  return normalizeDocument(initial.buildStarterDoc());
}

export function createInitialHistory(doc?: StudioDocument): HistoryState {
  return {
    past: [],
    present: normalizeDocument(doc ?? createInitialDocument()),
    future: [],
  };
}

function pushHistory(state: HistoryState, nextDoc: StudioDocument): HistoryState {
  const past = [...state.past, state.present].slice(-MAX_HISTORY);
  return { past, present: normalizeDocument(nextDoc), future: [] };
}

function normalizeZIndices(layers: StudioLayer[]): StudioLayer[] {
  return [...layers]
    .sort((a, b) => a.zIndex - b.zIndex)
    .map((layer, idx) => ({ ...layer, zIndex: idx + 1 }));
}

export function studioReducer(
  state: HistoryState,
  action: StudioAction
): HistoryState {
  const cur = normalizeDocument(state.present);

  switch (action.type) {
    case "UNDO": {
      if (state.past.length === 0) return state;
      const previous = normalizeDocument(state.past[state.past.length - 1]);
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [cur, ...state.future].slice(0, MAX_HISTORY),
      };
    }

    case "REDO": {
      if (state.future.length === 0) return state;
      const next = normalizeDocument(state.future[0]);
      return {
        past: [...state.past, cur].slice(-MAX_HISTORY),
        present: next,
        future: state.future.slice(1),
      };
    }

    case "SET_DOC": {
      const normalized = normalizeDocument(action.doc);
      if (action.record === false) {
        return { ...state, present: normalized };
      }
      return pushHistory(state, normalized);
    }

    case "UPDATE_META": {
      const nextBase: StudioDocument = { ...cur, ...action.patch };
      const nextSafe = nextBase.safeMargin;
      const nextGutter = nextBase.gutter;
      const rebuildPanels =
        action.patch.gutter !== undefined || action.patch.safeMargin !== undefined;

      const updatedPages = getDocPages(cur).map((page, i) => {
        const isActive = i === (cur.activePageIndex ?? 0);
        const bg =
          isActive && action.patch.background !== undefined
            ? action.patch.background
            : page.background;
        const panels = rebuildPanels
          ? buildPanelsForLayout(
              page.layoutId,
              cur.width,
              cur.height,
              nextSafe,
              nextGutter
            )
          : page.panels;
        return { ...page, background: bg, panels };
      });

      const active = updatedPages[cur.activePageIndex ?? 0];
      return pushHistory(state, {
        ...nextBase,
        pages: updatedPages,
        background: active.background,
        panels: active.panels,
      });
    }

    case "SET_PRESET": {
      const preset = PAGE_PRESETS[action.presetId];
      const pages = getDocPages(cur).map((page) => ({
        ...page,
        panels: buildPanelsForLayout(
          page.layoutId,
          preset.width,
          preset.height,
          cur.safeMargin,
          cur.gutter
        ),
      }));
      return pushHistory(state, {
        ...cur,
        presetId: preset.id,
        width: preset.width,
        height: preset.height,
        pages,
      });
    }

    case "SET_LAYOUT": {
      return pushHistory(
        state,
        withActivePage(cur, (page) => ({
          ...page,
          layoutId: action.layoutId,
          panels: buildPanelsForLayout(
            action.layoutId,
            cur.width,
            cur.height,
            cur.safeMargin,
            cur.gutter
          ),
        }))
      );
    }

    case "LOAD_STORY": {
      const story =
        FOLKLORE_STORIES.find((s) => s.id === action.storyId) ??
        FOLKLORE_STORIES[0];
      return pushHistory(state, story.buildStarterDoc());
    }

    case "CREATE_CUSTOM_STORY": {
      return pushHistory(state, buildCustomStoryDoc(action.input));
    }

    case "SELECT_PAGE": {
      const pages = getDocPages(cur);
      const nextIdx = clamp(action.index, 0, pages.length - 1);
      if (nextIdx === cur.activePageIndex) return state;
      return {
        ...state,
        present: normalizeDocument({ ...cur, activePageIndex: nextIdx }),
      };
    }

    case "ADD_PAGE": {
      const pages = getDocPages(cur);
      const active = pages[cur.activePageIndex ?? 0];
      const nextNum = pages.length + 1;
      const newPage: StudioPage = {
        id: `page-${Date.now().toString(36)}`,
        title: `Halaman ${nextNum}`,
        layoutId: active.layoutId,
        background: active.background,
        panels: buildPanelsForLayout(
          active.layoutId,
          cur.width,
          cur.height,
          cur.safeMargin,
          cur.gutter
        ),
        layers: [
          {
            id: `p${nextNum}-hdr`,
            type: "text",
            name: `Header Halaman ${nextNum}`,
            x: cur.safeMargin,
            y: cur.safeMargin,
            w: cur.width - cur.safeMargin * 2,
            h: 44,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            zIndex: 10,
            text: `${cur.title} — Babak ${nextNum}`,
            fontFamily: "display",
            fontSize: 24,
            fontWeight: 800,
            color: "#161614",
            bgColor: "transparent",
            align: "left",
            uppercase: false,
          },
        ],
      };
      return pushHistory(state, {
        ...cur,
        pages: [...pages, newPage],
        activePageIndex: pages.length,
      });
    }

    case "DELETE_PAGE": {
      const pages = getDocPages(cur);
      if (pages.length <= 1) return state;
      const filtered = pages.filter((_, i) => i !== action.index);
      const nextIdx = clamp(cur.activePageIndex ?? 0, 0, filtered.length - 1);
      return pushHistory(state, {
        ...cur,
        pages: filtered,
        activePageIndex: nextIdx,
      });
    }

    case "RENAME_PAGE": {
      const pages = getDocPages(cur).map((p, i) =>
        i === action.index ? { ...p, title: action.title } : p
      );
      return pushHistory(state, { ...cur, pages });
    }

    case "ADD_LAYER": {
      return pushHistory(
        state,
        withActivePage(cur, (page) => {
          const maxZ = page.layers.reduce((m, l) => Math.max(m, l.zIndex), 0);
          const newLayer = {
            ...action.layer,
            zIndex: maxZ + 1,
          } as StudioLayer;
          return { ...page, layers: [...page.layers, newLayer] };
        })
      );
    }

    case "UPDATE_LAYER": {
      const nextDoc = withActivePage(cur, (page) => ({
        ...page,
        layers: page.layers.map((l) =>
          l.id === action.id ? ({ ...l, ...action.patch } as StudioLayer) : l
        ),
      }));
      if (action.record === false) {
        return { ...state, present: nextDoc };
      }
      return pushHistory(state, nextDoc);
    }

    case "MOVE_LAYER_ORDER": {
      return pushHistory(
        state,
        withActivePage(cur, (page) => {
          const sorted = normalizeZIndices(page.layers);
          const idx = sorted.findIndex((l) => l.id === action.id);
          if (idx < 0) return page;
          const copy = [...sorted];
          const [item] = copy.splice(idx, 1);
          if (action.dir === "up") {
            copy.splice(Math.min(copy.length, idx + 1), 0, item);
          } else if (action.dir === "down") {
            copy.splice(Math.max(0, idx - 1), 0, item);
          } else if (action.dir === "top") {
            copy.push(item);
          } else {
            copy.unshift(item);
          }
          return {
            ...page,
            layers: copy.map((l, i) => ({ ...l, zIndex: i + 1 })),
          };
        })
      );
    }

    case "DUPLICATE_LAYER": {
      return pushHistory(
        state,
        withActivePage(cur, (page) => {
          const src = page.layers.find((l) => l.id === action.id);
          if (!src) return page;
          const maxZ = page.layers.reduce((m, l) => Math.max(m, l.zIndex), 0);
          const clone: StudioLayer = {
            ...src,
            id: `${src.type}-${Date.now().toString(36)}`,
            name: `${src.name} (Salinan)`,
            x: Math.min(cur.width - src.w, src.x + 20),
            y: Math.min(cur.height - src.h, src.y + 20),
            zIndex: maxZ + 1,
          };
          return { ...page, layers: [...page.layers, clone] };
        })
      );
    }

    case "DELETE_LAYER": {
      return pushHistory(
        state,
        withActivePage(cur, (page) => ({
          ...page,
          layers: page.layers.filter((l) => l.id !== action.id),
        }))
      );
    }

    default:
      return state;
  }
}
