"use client";

import React, { useEffect, useMemo, useReducer, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Code2,
  Compass,
  Download,
  FileDown,
  FolderOpen,
  Grid,
  HelpCircle,
  PanelLeft,
  PanelRight,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { exportDocumentAsPdf, exportDocumentAsPng } from "../lib/exportCanvas";
import { evaluateLenteraMissions, getDocPages } from "../lib/geometry";
import {
  createInitialDocument,
  createInitialHistory,
  normalizeDocument,
  studioReducer,
} from "../lib/studioReducer";
import type { BubbleStyle, StudioDocument } from "../types/studio";
import { CanvasStage } from "./CanvasStage";
import { LeftSidebar } from "./LeftSidebar";
import { LenteraLogo } from "./LenteraLogo";
import { NusantaraAtlasModal } from "./NusantaraAtlasModal";
import { RightInspector } from "./RightInspector";
import { RplShowcaseModal } from "./RplShowcaseModal";
import { StoryReaderModal } from "./StoryReaderModal";
import { StudioGuideAssistant, type GuideTab } from "./StudioGuideAssistant";
import {
  cleanupStaleOnboardingState,
  persistConsentStatus,
  readConsentStatus,
  recordGuideComplete,
  recordGuideSkip,
  resetStudioGuide,
  shouldAutoShowStudioGuide,
} from "../lib/onboarding";
import {
  applyFontPreset,
  DEFAULT_FONT_PRESET,
  FONT_PRESETS,
  normalizeFontPresetKey,
  type FontPresetKey,
} from "../lib/typography";
import { WelcomeScreen } from "./WelcomeScreen";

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
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId, view]);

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
    setSelectedId(id);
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
    setSelectedId(id);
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
        />
      ) : (
        <div className="flex h-screen flex-col overflow-hidden bg-[#ECE7DD] text-[#171717]">
          {/* Single Clean Top Bar */}
          <header className="flex min-block-size-[3.25rem] shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#E5E0D8] bg-[#FAF8F4] px-3 py-1.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setView("welcome")}
                aria-label="Kembali ke halaman awal"
                title="Halaman Awal"
                className="flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#E5E0D8] bg-white px-2 py-1 text-xs font-semibold text-[#171717] hover:bg-[#F1ECE2]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#5C574F]" aria-hidden="true" />
                <LenteraLogo variant="mark" size={22} />
                <span className="hidden sm:inline">Awal</span>
              </button>

              <button
                type="button"
                onClick={() => setLeftOpen((v) => !v)}
                aria-label={leftOpen ? "Tutup panel alat" : "Buka panel alat"}
                className={`flex items-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-xs font-semibold transition ${
                  leftOpen
                    ? "border-[#1B4D3E] bg-[#1B4D3E] text-[#FAF8F4]"
                    : "border-[#E5E0D8] bg-white text-[#171717] hover:bg-[#F1ECE2]"
                }`}
              >
                <PanelLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Alat
              </button>

              <button
                type="button"
                onClick={() => setAtlasModal({ open: true, mode: "atlas" })}
                className="flex items-center gap-1.5 rounded-sm border border-[#1B4D3E]/40 bg-[#1B4D3E]/8 px-2.5 py-1.5 text-xs font-semibold text-[#1B4D3E] hover:bg-[#1B4D3E] hover:text-[#FAF8F4]"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden md:inline">Atlas Nusantara</span>
              </button>

              <select
                aria-label="Pilih kombinasi Google Font"
                value={fontPreset}
                onChange={(e) => handleFontChange(e.target.value as FontPresetKey)}
                className="hidden shrink-0 whitespace-nowrap rounded-sm border border-[#E5E0D8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#171717] xl:block"
              >
                {Object.entries(FONT_PRESETS).map(([key, val]) => (
                  <option key={key} value={key}>
                    {val.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Center: Accessible on all viewports */}
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                disabled={history.past.length === 0}
                onClick={() => dispatch({ type: "UNDO" })}
                aria-label="Urungkan"
                title="Urungkan (Cmd/Ctrl+Z)"
                className="rounded-sm border border-[#E5E0D8] bg-white p-1.5 text-[#171717] hover:bg-[#F1ECE2] disabled:opacity-35"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={history.future.length === 0}
                onClick={() => dispatch({ type: "REDO" })}
                aria-label="Ulangi"
                title="Ulangi (Cmd/Ctrl+Shift+Z)"
                className="rounded-sm border border-[#E5E0D8] bg-white p-1.5 text-[#171717] hover:bg-[#F1ECE2] disabled:opacity-35"
              >
                <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label="Tampilkan atau sembunyikan grid"
                onClick={() =>
                  dispatch({
                    type: "UPDATE_META",
                    patch: { showGrid: !doc.showGrid },
                  })
                }
                className={`rounded-sm border px-2 py-1.5 text-xs font-semibold ${
                  doc.showGrid
                    ? "border-[#1B4D3E] bg-[#1B4D3E]/10 text-[#1B4D3E]"
                    : "border-[#E5E0D8] bg-white text-[#5C574F]"
                }`}
              >
                <Grid className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                aria-label="Tampilkan atau sembunyikan margin aman"
                onClick={() =>
                  dispatch({
                    type: "UPDATE_META",
                    patch: { showSafeMargin: !doc.showSafeMargin },
                  })
                }
                className={`rounded-sm border px-2 py-1.5 text-xs font-semibold ${
                  doc.showSafeMargin
                    ? "border-[#B83B24] bg-[#B83B24]/10 text-[#B83B24]"
                    : "border-[#E5E0D8] bg-white text-[#5C574F]"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.max(0.35, +(z - 0.1).toFixed(2)))
                }
                aria-label="Perkecil kanvas"
                className="rounded-sm border border-[#E5E0D8] bg-white p-1.5 text-[#171717] hover:bg-[#F1ECE2]"
              >
                <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="font-mono-num w-10 text-center text-xs text-[#171717]">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(2)))
                }
                aria-label="Perbesar kanvas"
                className="rounded-sm border border-[#E5E0D8] bg-white p-1.5 text-[#171717] hover:bg-[#F1ECE2]"
              >
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Right: Reader, Properties, File & Export */}
            <div className="flex flex-wrap items-center gap-1.5">
              {statusMsg && (
                <span className="hidden rounded-sm border border-[#1B4D3E]/30 bg-[#1B4D3E]/10 px-2.5 py-1 text-xs font-semibold text-[#1B4D3E] 2xl:inline-block">
                  {statusMsg}
                </span>
              )}

              <button
                type="button"
                onClick={() => setShowReaderModal(true)}
                className="flex items-center gap-1.5 rounded-sm border border-[#171717] bg-[#B83B24] px-3 py-1.5 text-xs font-bold text-[#FAF8F4] hover:bg-[#9B301C]"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                Putar Cerita
              </button>

              <button
                type="button"
                onClick={() => setRightOpen((v) => !v)}
                aria-label={
                  rightOpen ? "Tutup inspektur properti" : "Buka inspektur properti"
                }
                className={`flex items-center gap-1 rounded-sm border px-2.5 py-1.5 text-xs font-semibold transition ${
                  rightOpen
                    ? "border-[#1B4D3E] bg-[#1B4D3E] text-[#FAF8F4]"
                    : "border-[#E5E0D8] bg-white text-[#171717] hover:bg-[#F1ECE2]"
                }`}
              >
                <PanelRight className="h-3.5 w-3.5" aria-hidden="true" />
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
                className={`flex items-center gap-1 rounded-sm border px-2.5 py-1.5 text-xs font-semibold transition ${
                  guideOpen
                    ? "border-[#B83B24] bg-[#B83B24]/10 text-[#B83B24]"
                    : "border-[#E5E0D8] bg-white text-[#5C574F] hover:bg-[#F1ECE2] hover:text-[#171717]"
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Panduan</span>
              </button>

              <button
                type="button"
                onClick={() => setShowRplModal(true)}
                aria-label="Info teknis RPL"
                title="Info teknis RPL"
                className="rounded-sm border border-[#E5E0D8] bg-white p-1.5 text-[#5C574F] hover:bg-[#F1ECE2] hover:text-[#171717]"
              >
                <Code2 className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleSaveJson}
                aria-label="Simpan proyek JSON"
                title="Simpan JSON"
                className="rounded-sm border border-[#E5E0D8] bg-white p-1.5 text-[#5C574F] hover:bg-[#F1ECE2] hover:text-[#171717]"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
              </button>

              <label
                aria-label="Muat proyek JSON"
                title="Muat JSON"
                className="cursor-pointer rounded-sm border border-[#E5E0D8] bg-white p-1.5 text-[#5C574F] hover:bg-[#F1ECE2] hover:text-[#171717]"
              >
                <FolderOpen className="h-4 w-4" aria-hidden="true" />
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImportJson}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                aria-label="Reset templat awal"
                title="Reset templat"
                onClick={() => {
                  dispatch({ type: "SET_DOC", doc: createInitialDocument() });
                  setSelectedId(null);
                  flashStatus("Kanvas dikembalikan ke awal.");
                }}
                className="rounded-sm border border-[#E5E0D8] bg-white p-1.5 text-[#5C574F] hover:bg-[#F1ECE2] hover:text-[#171717]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                disabled={exporting !== null}
                onClick={() => handleExport("png")}
                className="flex items-center gap-1 rounded-sm border border-[#E5E0D8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#171717] hover:bg-[#F1ECE2] disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {exporting === "png" ? "..." : "PNG"}
              </button>
              <button
                type="button"
                disabled={exporting !== null}
                onClick={() => handleExport("pdf")}
                className="flex items-center gap-1.5 rounded-sm bg-[#1B4D3E] px-3 py-1.5 text-xs font-bold text-[#FAF8F4] hover:bg-[#153D31] disabled:opacity-50"
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                {exporting === "pdf" ? "Proses..." : "PDF"}
              </button>
            </div>
          </header>

          {/* Spacious Main Workspace */}
          <div className="relative flex min-h-0 flex-1 overflow-hidden">
            {leftOpen && (
              <LeftSidebar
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
                  setSelectedId(layer.id);
                }}
              />
            )}

            <CanvasStage
              doc={doc}
              zoom={zoom}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onUpdateLayer={(id, patch, record) =>
                dispatch({ type: "UPDATE_LAYER", id, patch, record })
              }
            />

            {rightOpen && (
              <RightInspector
                doc={doc}
                selectedId={selectedId}
                onSelect={setSelectedId}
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

            {/* Floating Bottom-Center Page & Mission Dock */}
            <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex justify-center px-4">
              <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-md border border-[#171717] bg-[#FAF8F4]/95 px-3 py-1.5 text-xs shadow-[4px_4px_0px_rgba(23,23,23,0.18)] backdrop-blur-xs">
                <div className="flex items-center gap-1">
                  {pages.map((p, idx) => {
                    const active = idx === activePageIndex;
                    return (
                      <div
                        key={p.id}
                        className={`flex items-center rounded-xs border ${
                          active
                            ? "border-[#171717] bg-[#F1ECE2] font-bold text-[#171717]"
                            : "border-transparent text-[#5C574F] hover:bg-[#F1ECE2]/70"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            dispatch({ type: "SELECT_PAGE", index: idx });
                            setSelectedId(null);
                          }}
                          className="px-2 py-1 text-xs"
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
                            className="pr-1.5 text-[#5C574F] hover:text-[#B83B24]"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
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
                    className="flex items-center gap-1 rounded-xs border border-dashed border-[#A89F91] px-2 py-1 text-xs font-semibold text-[#1B4D3E] hover:bg-[#F1ECE2]"
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                    Hal
                  </button>
                </div>

                <div className="h-4 w-px bg-[#E5E0D8]" />

                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(null);
                    setRightOpen(true);
                  }}
                  className="flex items-center gap-1.5 rounded-xs px-2 py-1 text-xs font-semibold text-[#1B4D3E] hover:bg-[#F1ECE2]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Misi {doneMissionCount}/4
                </button>
              </div>
            </div>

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
                setSelectedId(null);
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
