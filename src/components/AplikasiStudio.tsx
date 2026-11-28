"use client";

import React, { useEffect, useMemo, useReducer, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Code2,
  Compass,
  Download,
  FileDown,
  FolderOpen,
  Grid,
  HelpCircle,
  PanelRight,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { exportDocumentAsPdf, exportDocumentAsPng } from "../lib/eksporKanvas";
import { evaluateLenteraMissions, getDocPages } from "../lib/hitunganKanvas";
import {
  createInitialDocument,
  createInitialHistory,
  normalizeDocument,
  studioReducer,
} from "../lib/pengelolaState";
import type { BubbleStyle, StudioDocument } from "../types/tipeStudio";
import { CanvasStage } from "./KanvasEditor";
import { LeftSidebar } from "./PanelKiri";
import { LenteraLogo } from "./LogoLentera";
import { NusantaraAtlasModal } from "./ModalAtlasNusantara";
import { RightInspector, type RightInspectorTab } from "./PanelKanan";
import { RplShowcaseModal } from "./ModalCatatanTeknis";
import { StoryReaderModal } from "./ModalBacaCerita";
import { StudioGuideAssistant, type GuideTab } from "./PanduanStudio";
import {
  cleanupStaleOnboardingState,
  persistConsentStatus,
  readConsentStatus,
  recordGuideComplete,
  recordGuideSkip,
  resetStudioGuide,
  shouldAutoShowStudioGuide,
} from "../lib/alurAwal";
import {
  applyFontPreset,
  DEFAULT_FONT_PRESET,
  FONT_PRESETS,
  normalizeFontPresetKey,
  type FontPresetKey,
} from "../lib/pilihanFont";
import { WelcomeScreen } from "./LayarAwal";

const STORAGE_KEY = "lentera-studio-doc-v1";
const FONT_KEY = "lentera-studio-font";

export function StudioApp() {
  const [history, dispatch] = useReducer(
    studioReducer,
    undefined,
    createInitialHistory
  );
  const [view, setView] = useState<"welcome" | "studio">("welcome");
  const [fontPreset, setFontPreset] = useState<FontPresetKey>(
    DEFAULT_FONT_PRESET
  );
  const [hasConsented, setHasConsented] = useState(false);
  const [savedDraft, setSavedDraft] = useState<StudioDocument | null>(null);

  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [rightTab, setRightTab] = useState<RightInspectorTab>("properti");
  const [exportSheetOpen, setExportSheetOpen] = useState(false);

  const [guideOpen, setGuideOpen] = useState(false);
  const [guideTab, setGuideTab] = useState<GuideTab>("saran");
  const [guideDismissedInMemory, setGuideDismissedInMemory] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(0.62);
  const [exporting, setExporting] = useState<"png" | "pdf" | null>(null);
  const [showRplModal, setShowRplModal] = useState(false);
  const [atlasModal, setAtlasModal] = useState<{
    open: boolean;
    mode: "atlas" | "custom";
  }>({ open: false, mode: "atlas" });
  const [showReaderModal, setShowReaderModal] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const doc = history.present;
  const pages = useMemo(() => getDocPages(doc), [doc]);
  const activePageIndex = doc.activePageIndex ?? 0;
  const missions = useMemo(() => evaluateLenteraMissions(doc), [doc]);
  const doneMissionCount = missions.filter((m) => m.done).length;

  useEffect(() => {
    try {
      const resolvedFont = normalizeFontPresetKey(
        localStorage.getItem(FONT_KEY)
      );
      setFontPreset(resolvedFont);
      applyFontPreset(resolvedFont);

      const consented = readConsentStatus();
      setHasConsented(consented);

      let parsedDraft: StudioDocument | null = null;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StudioDocument;
        if (parsed && Array.isArray(parsed.layers) && Array.isArray(parsed.panels)) {
          parsedDraft = normalizeDocument(parsed);
          setSavedDraft(parsedDraft);
        }
      }
      cleanupStaleOnboardingState(consented, Boolean(parsedDraft));
    } catch {
      // ignore invalid cache
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated || !hasConsented) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
    } catch {
      // ignore storage quota errors
    }
  }, [doc, hydrated, hasConsented]);

  useEffect(() => {
    if (view !== "studio") return;
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT";
      if (inInput) return;

      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        dispatch({ type: e.shiftKey ? "REDO" : "UNDO" });
      } else if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        e.preventDefault();
        dispatch({ type: "DELETE_LAYER", id: selectedId });
        setSelectedId(null);
      } else if (e.key === "Escape" && exportSheetOpen) {
        setExportSheetOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId, view, exportSheetOpen]);

  function handleFontChange(next: FontPresetKey) {
    setFontPreset(next);
    applyFontPreset(next);
    try {
      localStorage.setItem(FONT_KEY, next);
    } catch {
      // ignore
    }
  }

  function handleConsentChange(checked: boolean) {
    setHasConsented(checked);
    persistConsentStatus(checked);
  }

  function handleSelectLayer(id: string | null) {
    setSelectedId(id);
    if (id !== null) {
      setRightTab("properti");
    }
  }

  function enterStudio() {
    setView("studio");
    if (
      shouldAutoShowStudioGuide({
        hasConsented,
        dismissedInMemory: guideDismissedInMemory,
      })
    ) {
      setGuideTab("tour");
      setGuideOpen(true);
    }
  }

  function handleSkipTour() {
    setGuideDismissedInMemory(true);
    recordGuideSkip(hasConsented);
  }

  function handleCompleteTour() {
    setGuideDismissedInMemory(true);
    recordGuideComplete(hasConsented);
  }

  function handleCloseGuide() {
    setGuideOpen(false);
    setGuideDismissedInMemory(true);
    recordGuideSkip(hasConsented);
  }

  function insertHelperBubble(style: BubbleStyle, text: string, name: string) {
    const id = `bub-${Date.now().toString(36)}`;
    const isNarration = style === "narration";
    dispatch({
      type: "ADD_LAYER",
      layer: {
        id,
        type: "bubble",
        name,
        x: Math.round(doc.width / 2 - 140),
        y: Math.round(doc.height / 2 - 50),
        w: 280,
        h: 96,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        bubbleStyle: style,
        tailDir: isNarration ? "none" : "bl",
        text,
        fontSize: 13,
        textColor: style === "shout" ? "#B83B24" : "#171717",
        fillColor:
          style === "shout"
            ? "#FEF08A"
            : isNarration
            ? "#F1ECE2"
            : "#FFFFFF",
        strokeColor: "#171717",
      },
    });
    handleSelectLayer(id);
    flashStatus(`${name} dipasang di kanvas.`);
  }

  function insertHelperSticker() {
    const id = `st-${Date.now().toString(36)}`;
    dispatch({
      type: "ADD_LAYER",
      layer: {
        id,
        type: "sticker",
        name: "Stempel LENTERA",
        x: doc.width - doc.safeMargin - 120,
        y: doc.safeMargin + 4,
        w: 110,
        h: 110,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        stickerId: "lencana-lentera",
        primaryColor: "#1B4D3E",
        accentColor: "#D49A2A",
      },
    });
    handleSelectLayer(id);
    flashStatus("Stiker dipasang di kanvas.");
  }

  function flashStatus(msg: string) {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 2800);
  }

  async function handleExport(kind: "png" | "pdf") {
    try {
      setExporting(kind);
      if (kind === "png") {
        await exportDocumentAsPng(doc);
        flashStatus("PNG (2×) diunduh.");
      } else {
        await exportDocumentAsPdf(doc);
        flashStatus(`PDF (${pages.length} halaman) diunduh.`);
      }
      setExportSheetOpen(false);
    } catch (err) {
      flashStatus(
        err instanceof Error ? err.message : "Gagal mengekspor dokumen."
      );
    } finally {
      setExporting(null);
    }
  }

  function handleSaveJson() {
    const blob = new Blob([JSON.stringify(doc, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `proyek-lentera-${doc.storyId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flashStatus("File JSON disimpan.");
  }

  function handleImportJson(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as StudioDocument;
        if (!Array.isArray(parsed.layers) || !Array.isArray(parsed.panels)) {
          throw new Error("Format JSON tidak valid.");
        }
        dispatch({ type: "SET_DOC", doc: normalizeDocument(parsed) });
        setSelectedId(null);
        setExportSheetOpen(false);
        flashStatus("File JSON dimuat.");
      } catch {
        flashStatus("Gagal membaca file JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  const savedDraftInfo = savedDraft
    ? {
        title: savedDraft.title,
        storyId: savedDraft.storyId,
        pageCount: getDocPages(savedDraft).length,
      }
    : null;

  return (
    <>
      {view === "welcome" ? (
        <WelcomeScreen
          fontPreset={fontPreset}
          onChangeFont={handleFontChange}
          hasConsented={hasConsented}
          onConsentChange={handleConsentChange}
          savedDraftInfo={savedDraftInfo}
          onResumeDraft={() => {
            if (savedDraft) {
              dispatch({ type: "SET_DOC", doc: savedDraft, record: false });
            }
            enterStudio();
          }}
          onDiscardDraft={() => {
            setSavedDraft(null);
            resetStudioGuide();
            setGuideDismissedInMemory(false);
            try {
              localStorage.removeItem(STORAGE_KEY);
            } catch {
              // ignore
            }
          }}
          onOpenAtlas={() => setAtlasModal({ open: true, mode: "atlas" })}
          onOpenCustomWizard={() => setAtlasModal({ open: true, mode: "custom" })}
          onSkipToStudio={enterStudio}
          onSelectStoryTemplate={(storyId) => {
            dispatch({ type: "LOAD_STORY", storyId });
            setSelectedId(null);
            enterStudio();
            flashStatus("Template cerita dimuat ke kanvas.");
          }}
        />
      ) : (
        <div className="flex h-screen flex-col overflow-hidden bg-black text-[#FAFAFA]">
          {/* Opsi A Topbar 3-Zona Gelap (Hick's Law & Anti-Clipping) */}
          <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-white/11 bg-[#171717]/90 px-3 backdrop-blur-md">
            {/* Zona Kiri: Awal + Pengalih Cerita Aktif */}
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setView("welcome")}
                aria-label="Kembali ke halaman awal"
                title="Halaman Awal"
                className="flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-[#141414] px-3 text-xs font-medium text-[#FAFAFA] hover:bg-[#262626]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-white/70" strokeWidth={1.75} aria-hidden="true" />
                <LenteraLogo variant="mark" tone="dark" size={18} />
                <span className="hidden sm:inline">Awal</span>
              </button>

              <button
                type="button"
                onClick={() => setAtlasModal({ open: true, mode: "atlas" })}
                className="flex min-h-[36px] max-w-[230px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-[#141414] px-3 text-xs font-semibold text-[#FAFAFA] hover:bg-[#262626]"
              >
                <Compass className="h-3.5 w-3.5 shrink-0 text-[#00D294]" strokeWidth={1.75} aria-hidden="true" />
                <span className="truncate">{doc.title}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-white/60" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {/* Zona Tengah: Segmented Pill Tampilan & Putar Cerita */}
            <div className="flex items-center gap-1 rounded-full bg-[#262626] p-1">
              <button
                type="button"
                aria-label="Tampilkan atau sembunyikan grid"
                title="Tampilkan / sembunyikan grid"
                onClick={() =>
                  dispatch({
                    type: "UPDATE_META",
                    patch: { showGrid: !doc.showGrid },
                  })
                }
                className={`flex min-h-[28px] cursor-pointer items-center gap-1 rounded-full px-2.5 text-xs font-medium transition ${
                  doc.showGrid
                    ? "bg-[#141414] font-semibold text-[#FAFAFA]"
                    : "text-white/60 hover:text-[#FAFAFA]"
                }`}
              >
                <Grid className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden lg:inline">Grid</span>
              </button>

              <button
                type="button"
                aria-label="Tampilkan atau sembunyikan margin aman"
                title="Tampilkan / sembunyikan margin aman"
                onClick={() =>
                  dispatch({
                    type: "UPDATE_META",
                    patch: { showSafeMargin: !doc.showSafeMargin },
                  })
                }
                className={`flex min-h-[28px] cursor-pointer items-center gap-1 rounded-full px-2.5 text-xs font-medium transition ${
                  doc.showSafeMargin
                    ? "bg-[#141414] font-semibold text-[#FCBB00]"
                    : "text-white/60 hover:text-[#FAFAFA]"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden lg:inline">Margin</span>
              </button>

              <button
                type="button"
                onClick={() => setShowReaderModal(true)}
                className="flex min-h-[28px] cursor-pointer items-center gap-1.5 rounded-full bg-[#00D294] px-3 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90"
              >
                <Play className="h-3 w-3 fill-current" strokeWidth={1.75} aria-hidden="true" />
                <span>Putar Cerita</span>
              </button>
            </div>

            {/* Zona Kanan: Status Toast, Properti, Panduan & Slide-Over Ekspor */}
            <div className="flex items-center gap-1.5">
              {statusMsg && (
                <span className="hidden rounded-full border border-[#00D294]/35 bg-[#00D294]/12 px-3 py-1 text-xs font-medium text-[#00D294] xl:inline-block">
                  {statusMsg}
                </span>
              )}

              <button
                type="button"
                onClick={() => setRightOpen((v) => !v)}
                aria-label={
                  rightOpen ? "Tutup inspektur properti" : "Buka inspektur properti"
                }
                className={`flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition ${
                  rightOpen
                    ? "border-[#E5E5E5] bg-[#262626] font-semibold text-[#FAFAFA]"
                    : "border-white/15 bg-[#141414] text-white/80 hover:bg-[#262626] hover:text-[#FAFAFA]"
                }`}
              >
                <PanelRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden sm:inline">Properti</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!guideOpen) {
                    setGuideDismissedInMemory(false);
                  }
                  setGuideOpen((v) => !v);
                }}
                aria-label="Panduan studio"
                title="Panduan studio"
                className={`flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition ${
                  guideOpen
                    ? "border-[#FCBB00]/50 bg-[#FCBB00]/15 text-[#FCBB00]"
                    : "border-white/15 bg-[#141414] text-white/80 hover:bg-[#262626] hover:text-[#FAFAFA]"
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden md:inline">Panduan</span>
              </button>

              <button
                type="button"
                onClick={() => setExportSheetOpen(true)}
                className="flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-[#E5E5E5] px-4 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90"
              >
                <FileDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Ekspor</span>
              </button>
            </div>
          </header>

          {/* Main Workspace */}
          <div className="relative flex min-h-0 flex-1 overflow-hidden">
            {/* Icon Rail Permanen + Collapsible Drawer */}
            <LeftSidebar
              open={leftOpen}
              onToggleOpen={setLeftOpen}
              doc={doc}
              onOpenAtlas={() => setAtlasModal({ open: true, mode: "atlas" })}
              onLoadStory={(storyId) => {
                dispatch({ type: "LOAD_STORY", storyId });
                setSelectedId(null);
                flashStatus("Templat cerita dimuat.");
              }}
              onSetPreset={(presetId) =>
                dispatch({ type: "SET_PRESET", presetId })
              }
              onSetLayout={(layoutId) =>
                dispatch({ type: "SET_LAYOUT", layoutId })
              }
              onUpdateMeta={(patch) => dispatch({ type: "UPDATE_META", patch })}
              onAddLayer={(layer) => {
                dispatch({ type: "ADD_LAYER", layer });
                handleSelectLayer(layer.id);
              }}
            />

            {/* Kanvas + Floating Glass Docks */}
            <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-black">
              <CanvasStage
                doc={doc}
                zoom={zoom}
                selectedId={selectedId}
                onSelect={handleSelectLayer}
                onUpdateLayer={(id, patch, record) =>
                  dispatch({ type: "UPDATE_LAYER", id, patch, record })
                }
              />

              {/* Floating Bottom-Left Glass Dock: Undo, Redo & Zoom (Fitts's Law) */}
              <div className="pointer-events-none absolute bottom-4 left-4 z-30 hidden md:flex">
                <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/15 bg-[#171717]/90 px-2.5 py-1 text-xs shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-md">
                  <button
                    type="button"
                    disabled={history.past.length === 0}
                    onClick={() => dispatch({ type: "UNDO" })}
                    aria-label="Urungkan"
                    title="Urungkan (Cmd/Ctrl+Z)"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#FAFAFA] hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Undo2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={history.future.length === 0}
                    onClick={() => dispatch({ type: "REDO" })}
                    aria-label="Ulangi"
                    title="Ulangi (Cmd/Ctrl+Shift+Z)"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#FAFAFA] hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Redo2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </button>

                  <div className="mx-1 h-4 w-px bg-white/15" />

                  <button
                    type="button"
                    onClick={() =>
                      setZoom((z) => Math.max(0.35, +(z - 0.1).toFixed(2)))
                    }
                    aria-label="Perkecil kanvas"
                    title="Perkecil"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#FAFAFA] hover:bg-[#262626]"
                  >
                    <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(0.62)}
                    title="Reset zoom ke pas layar (62%)"
                    className="font-ui-mono min-h-[32px] cursor-pointer rounded-full px-2 text-center text-xs font-medium text-[#FAFAFA] hover:bg-[#262626]"
                  >
                    {Math.round(zoom * 100)}%
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(2)))
                    }
                    aria-label="Perbesar kanvas"
                    title="Perbesar"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#FAFAFA] hover:bg-[#262626]"
                  >
                    <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Floating Bottom-Center Page & Mission Glass Dock */}
              <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
                <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-full border border-white/15 bg-[#171717]/90 px-3 py-1 text-xs shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-md">
                  <div className="flex items-center gap-1">
                    {pages.map((p, idx) => {
                      const active = idx === activePageIndex;
                      return (
                        <div
                          key={p.id}
                          className={`flex items-center rounded-full ${
                            active
                              ? "bg-[#E5E5E5] font-semibold text-[#171717]"
                              : "text-white/70 hover:bg-[#262626] hover:text-[#FAFAFA]"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              dispatch({ type: "SELECT_PAGE", index: idx });
                              setSelectedId(null);
                            }}
                            className="min-h-[32px] cursor-pointer px-3 py-1 text-xs"
                          >
                            Hal {idx + 1}
                          </button>
                          {pages.length > 1 && active && (
                            <button
                              type="button"
                              aria-label="Hapus halaman aktif"
                              title="Hapus halaman ini"
                              onClick={() => {
                                dispatch({ type: "DELETE_PAGE", index: idx });
                                setSelectedId(null);
                              }}
                              className="flex h-7 w-6 cursor-pointer items-center justify-center pr-1.5 text-[#171717]/70 hover:text-[#B83B24]"
                            >
                              <Trash2 className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                    <button
                      type="button"
                      aria-label="Tambah halaman baru"
                      onClick={() => {
                        dispatch({ type: "ADD_PAGE" });
                        setSelectedId(null);
                        flashStatus("Halaman baru ditambah.");
                      }}
                      className="flex min-h-[32px] cursor-pointer items-center gap-1 rounded-full border border-dashed border-white/25 px-2.5 py-1 text-xs font-medium text-[#FAFAFA] hover:bg-[#262626]"
                    >
                      <Plus className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                      <span>Hal</span>
                    </button>
                  </div>

                  <div className="h-4 w-px bg-white/15" />

                  <button
                    type="button"
                    onClick={() => {
                      setRightTab("misi");
                      setRightOpen(true);
                    }}
                    className="font-ui-mono flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-[#00D294] hover:bg-[#262626]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>Misi {doneMissionCount}/4</span>
                  </button>
                </div>
              </div>
            </div>

            {rightOpen && (
              <RightInspector
                doc={doc}
                selectedId={selectedId}
                activeTab={rightTab}
                onChangeTab={setRightTab}
                onSelect={handleSelectLayer}
                onUpdateLayer={(id, patch, record) =>
                  dispatch({ type: "UPDATE_LAYER", id, patch, record })
                }
                onMoveOrder={(id, dir) =>
                  dispatch({ type: "MOVE_LAYER_ORDER", id, dir })
                }
                onDuplicate={(id) => dispatch({ type: "DUPLICATE_LAYER", id })}
                onDelete={(id) => {
                  dispatch({ type: "DELETE_LAYER", id });
                  if (selectedId === id) setSelectedId(null);
                }}
                onUpdateAuthor={(author) =>
                  dispatch({ type: "UPDATE_META", patch: { author } })
                }
              />
            )}

            {/* Always-Accessible Interactive AI Guide Assistant */}
            <StudioGuideAssistant
              open={guideOpen}
              activeTab={guideTab}
              onChangeTab={setGuideTab}
              onToggleOpen={setGuideOpen}
              hasConsented={hasConsented}
              onSkipTour={handleSkipTour}
              onCompleteTour={handleCompleteTour}
              onCloseGuide={handleCloseGuide}
              doc={doc}
              missions={missions}
              onAddPage={() => {
                dispatch({ type: "ADD_PAGE" });
                setSelectedId(null);
                flashStatus("Halaman baru ditambah.");
              }}
              onOpenLeft={() => setLeftOpen(true)}
              onOpenRight={() => {
                setRightTab("misi");
                setRightOpen(true);
              }}
              onOpenAtlas={() => setAtlasModal({ open: true, mode: "atlas" })}
              onOpenReader={() => setShowReaderModal(true)}
              onExportPdf={() => handleExport("pdf")}
              onBackToWelcome={() => setView("welcome")}
              onInsertHelperBubble={insertHelperBubble}
              onInsertHelperSticker={insertHelperSticker}
            />
          </div>
        </div>
      )}

      {/* Opsi A Slide-Over Export & Project Sheet (Pryzm /studio Export Sheet) */}
      {view === "studio" && exportSheetOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            aria-label="Tutup panel ekspor"
            onClick={() => setExportSheetOpen(false)}
            className="flex-1 cursor-pointer bg-black/65 backdrop-blur-xs"
          />
          <aside
            aria-label="Panel ekspor dan proyek"
            className="flex h-full w-[min(92vw,24rem)] flex-col border-l border-white/15 bg-[#141414] text-[#FAFAFA] shadow-[-12px_0_40px_rgba(0,0,0,0.75)]"
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/11 px-5">
              <div>
                <h2 className="font-heading text-base font-semibold text-[#FAFAFA]">
                  Ekspor &amp; Proyek
                </h2>
                <p className="text-[11px] text-white/60">
                  {doc.title} · {pages.length} halaman
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExportSheetOpen(false)}
                aria-label="Tutup"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#171717] text-white/70 hover:bg-[#262626] hover:text-[#FAFAFA]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              <section className="space-y-2.5">
                <h3 className="text-xs font-semibold text-[#FAFAFA]">
                  Unduh hasil karya
                </h3>
                <button
                  type="button"
                  disabled={exporting !== null}
                  onClick={() => handleExport("pdf")}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#E5E5E5] px-4 py-2.5 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  <FileDown className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>
                    {exporting === "pdf"
                      ? "Menyiapkan PDF..."
                      : `Unduh PDF (${pages.length} halaman A4)`}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={exporting !== null}
                  onClick={() => handleExport("png")}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/18 bg-[#171717] px-4 py-2.5 text-xs font-semibold text-[#FAFAFA] hover:bg-[#262626] disabled:opacity-50"
                >
                  <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>
                    {exporting === "png"
                      ? "Menyiapkan PNG..."
                      : "Unduh gambar PNG (Resolusi 2×)"}
                  </span>
                </button>
              </section>

              <section className="space-y-2 border-t border-white/11 pt-4">
                <label className="block">
                  <span className="text-xs font-semibold text-[#FAFAFA]">
                    Kombinasi tipografi komik
                  </span>
                  <select
                    aria-label="Pilih kombinasi Google Font"
                    value={fontPreset}
                    onChange={(e) =>
                      handleFontChange(e.target.value as FontPresetKey)
                    }
                    className="mt-1.5 min-h-[40px] w-full cursor-pointer rounded-xl border border-white/15 bg-[#171717] px-3 py-2 text-xs font-medium text-[#FAFAFA]"
                  >
                    {Object.entries(FONT_PRESETS).map(([key, val]) => (
                      <option key={key} value={key}>
                        {val.label}
                      </option>
                    ))}
                  </select>
                </label>
              </section>

              <section className="space-y-2 border-t border-white/11 pt-4">
                <h3 className="text-xs font-semibold text-[#FAFAFA]">
                  Berkas proyek &amp; utilitas
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleSaveJson}
                    className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#171717] px-3 text-xs font-medium text-[#FAFAFA] hover:bg-[#262626]"
                  >
                    <Save className="h-3.5 w-3.5 text-[#00D294]" strokeWidth={1.75} aria-hidden="true" />
                    <span>Simpan JSON</span>
                  </button>

                  <label className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#171717] px-3 text-xs font-medium text-[#FAFAFA] hover:bg-[#262626]">
                    <FolderOpen className="h-3.5 w-3.5 text-[#00D294]" strokeWidth={1.75} aria-hidden="true" />
                    <span>Muat JSON</span>
                    <input
                      type="file"
                      accept="application/json"
                      onChange={handleImportJson}
                      className="hidden"
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    dispatch({ type: "SET_DOC", doc: createInitialDocument() });
                    setSelectedId(null);
                    setExportSheetOpen(false);
                    flashStatus("Kanvas dikembalikan ke awal.");
                  }}
                  className="flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#FF6568]/35 bg-[#FF6568]/10 px-3 text-xs font-medium text-[#FF6568] hover:bg-[#FF6568]/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Reset kanvas ke templat awal</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setExportSheetOpen(false);
                    setShowRplModal(true);
                  }}
                  className="flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 bg-[#171717] px-3 text-xs font-medium text-white/70 hover:bg-[#262626] hover:text-[#FAFAFA]"
                >
                  <Code2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Info teknis RPL &amp; arsitektur</span>
                </button>
              </section>
            </div>
          </aside>
        </div>
      )}

      <NusantaraAtlasModal
        open={atlasModal.open}
        initialMode={atlasModal.mode}
        onClose={() => setAtlasModal((m) => ({ ...m, open: false }))}
        activeStoryId={doc.storyId}
        onSelectStory={(storyId) => {
          dispatch({ type: "LOAD_STORY", storyId });
          setSelectedId(null);
          enterStudio();
          flashStatus("Cerita dimuat ke kanvas.");
        }}
        onCreateCustomStory={(input) => {
          dispatch({ type: "CREATE_CUSTOM_STORY", input });
          setSelectedId(null);
          enterStudio();
          flashStatus("Cerita daerah siap diedit.");
        }}
      />

      <StoryReaderModal
        open={showReaderModal}
        onClose={() => setShowReaderModal(false)}
        doc={doc}
        fontPreset={fontPreset}
      />

      <RplShowcaseModal
        open={showRplModal}
        onClose={() => setShowRplModal(false)}
        doc={doc}
        historyDepth={{
          past: history.past.length,
          future: history.future.length,
        }}
      />
    </>
  );
}
