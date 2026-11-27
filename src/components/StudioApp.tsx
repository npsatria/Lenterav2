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
import type { StudioDocument } from "../types/studio";
import { CanvasStage } from "./CanvasStage";
import { LeftSidebar } from "./LeftSidebar";
import { NusantaraAtlasModal } from "./NusantaraAtlasModal";
import { RightInspector } from "./RightInspector";
import { RplShowcaseModal } from "./RplShowcaseModal";
import { StoryReaderModal } from "./StoryReaderModal";
import {
  applyFontPreset,
  FONT_PRESETS,
  WelcomeScreen,
  type FontPresetKey,
} from "./WelcomeScreen";

const STORAGE_KEY = "lentera-studio-doc-v1";
const CONSENT_KEY = "lentera-studio-consent";
const VISITED_KEY = "lentera-studio-visited";
const FONT_KEY = "lentera-studio-font";

const COACH_STEPS = [
  {
    title: "1. Buka laci Alat di kiri",
    body: "Pilih cerita rakyat langka, atur tata letak panel, tambahkan stiker Nusantara, atau sisipkan balon dialog.",
  },
  {
    title: "2. Sunting langsung di kanvas",
    body: "Geser elemen di meja kerja, klik ganda teks untuk mengedit isi, lalu buka Properti di kanan untuk cek margin aman.",
  },
  {
    title: "3. Putar Cerita dan Ekspor",
    body: "Uji karya lewat mode Putar Cerita bersuara dan kuis numerasi, lalu unduh sebagai PDF multi-halaman atau PNG 2x.",
  },
];

function readConsentCookieOrStorage(): boolean {
  if (typeof window === "undefined") return false;
  const hasCookie = document.cookie
    .split(";")
    .some((c) => c.trim().startsWith("lentera_consent=1"));
  const hasStorage = localStorage.getItem(CONSENT_KEY) === "1";
  return hasCookie || hasStorage;
}

export function StudioApp() {
  const [history, dispatch] = useReducer(
    studioReducer,
    undefined,
    createInitialHistory
  );
  const [view, setView] = useState<"welcome" | "studio">("welcome");
  const [fontPreset, setFontPreset] = useState<FontPresetKey>("opsi-a");
  const [hasConsented, setHasConsented] = useState(false);
  const [savedDraft, setSavedDraft] = useState<StudioDocument | null>(null);

  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(false);
  const [coachStep, setCoachStep] = useState<number | null>(null);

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
      const savedFont = localStorage.getItem(FONT_KEY) as FontPresetKey | null;
      if (savedFont && savedFont in FONT_PRESETS) {
        setFontPreset(savedFont);
        applyFontPreset(savedFont);
      } else {
        applyFontPreset("opsi-a");
      }

      const consented = readConsentCookieOrStorage();
      setHasConsented(consented);

      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StudioDocument;
        if (parsed && Array.isArray(parsed.layers) && Array.isArray(parsed.panels)) {
          setSavedDraft(normalizeDocument(parsed));
        }
      }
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
    if (checked) {
      document.cookie =
        "lentera_consent=1; max-age=31536000; path=/; SameSite=Lax";
      try {
        localStorage.setItem(CONSENT_KEY, "1");
      } catch {
        // ignore
      }
    }
  }

  function enterStudio() {
    setView("studio");
    try {
      const visited = localStorage.getItem(VISITED_KEY) === "1";
      if (!visited) {
        setCoachStep(0);
      }
    } catch {
      // ignore
    }
  }

  function closeCoachTour() {
    setCoachStep(null);
    try {
      localStorage.setItem(VISITED_KEY, "1");
    } catch {
      // ignore
    }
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
        flashStatus("PNG halaman aktif (2x) berhasil diunduh.");
      } else {
        await exportDocumentAsPdf(doc);
        flashStatus(`PDF (${pages.length} halaman) berhasil diunduh.`);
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
    flashStatus("File proyek JSON disimpan.");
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
        flashStatus("Proyek JSON berhasil dimuat.");
      } catch {
        flashStatus("Gagal membaca file proyek JSON.");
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
                className="flex items-center gap-1.5 rounded-sm border border-[#E5E0D8] bg-white px-2 py-1.5 text-xs font-semibold text-[#171717] hover:bg-[#F1ECE2]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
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
                className="hidden rounded-sm border border-[#E5E0D8] bg-white px-2 py-1.5 text-xs font-medium text-[#171717] xl:block"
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
                onClick={() => setCoachStep(0)}
                aria-label="Panduan singkat studio"
                title="Panduan Singkat"
                className="rounded-sm border border-[#E5E0D8] bg-white p-1.5 text-[#5C574F] hover:bg-[#F1ECE2] hover:text-[#171717]"
              >
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setShowRplModal(true)}
                aria-label="Arsitektur teknis RPL"
                title="Arsitektur Teknis RPL"
                className="rounded-sm border border-[#E5E0D8] bg-white p-1.5 text-[#5C574F] hover:bg-[#F1ECE2] hover:text-[#171717]"
              >
                <Code2 className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleSaveJson}
                aria-label="Simpan proyek JSON"
                title="Simpan Proyek JSON"
                className="rounded-sm border border-[#E5E0D8] bg-white p-1.5 text-[#5C574F] hover:bg-[#F1ECE2] hover:text-[#171717]"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
              </button>

              <label
                aria-label="Muat proyek JSON"
                title="Muat Proyek JSON"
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
                aria-label="Reset ke templat awal"
                title="Reset ke Templat Awal"
                onClick={() => {
                  dispatch({ type: "SET_DOC", doc: createInitialDocument() });
                  setSelectedId(null);
                  flashStatus("Kanvas dikembalikan ke templat awal.");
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
                  flashStatus("Templat cerita rakyat dimuat.");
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
                      flashStatus("Halaman baru ditambahkan.");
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

            {/* Optional 3-Step First-Run Spotlight Coach-Mark */}
            {coachStep !== null && (
              <div
                role="region"
                aria-label="Panduan cepat studio"
                className="absolute top-4 right-4 z-40 w-[min(90vw,21rem)] rounded-md border border-[#171717] bg-[#FAF8F4] p-4 shadow-[6px_6px_0px_#171717]"
              >
                <div className="text-xs font-bold text-[#B83B24]">
                  Panduan Langkah {coachStep + 1} dari {COACH_STEPS.length}
                </div>
                <h2 className="mt-1 font-display text-base font-bold text-[#171717]">
                  {COACH_STEPS[coachStep].title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#5C574F]">
                  {COACH_STEPS[coachStep].body}
                </p>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={closeCoachTour}
                    className="text-xs font-semibold text-[#5C574F] hover:text-[#171717]"
                  >
                    Lewati
                  </button>
                  <div className="flex items-center gap-1.5">
                    {coachStep > 0 && (
                      <button
                        type="button"
                        onClick={() => setCoachStep((s) => (s ? s - 1 : 0))}
                        className="rounded-sm border border-[#E5E0D8] bg-white px-2.5 py-1 text-xs font-semibold text-[#171717] hover:bg-[#F1ECE2]"
                      >
                        Kembali
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (coachStep < COACH_STEPS.length - 1) {
                          setCoachStep(coachStep + 1);
                        } else {
                          closeCoachTour();
                        }
                      }}
                      className="rounded-sm bg-[#1B4D3E] px-3 py-1 text-xs font-bold text-[#FAF8F4] hover:bg-[#153D31]"
                    >
                      {coachStep < COACH_STEPS.length - 1 ? "Lanjut" : "Selesai"}
                    </button>
                  </div>
                </div>
              </div>
            )}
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
          flashStatus("Naskah cerita Nusantara dimuat ke kanvas.");
        }}
        onCreateCustomStory={(input) => {
          dispatch({ type: "CREATE_CUSTOM_STORY", input });
          setSelectedId(null);
          enterStudio();
          flashStatus("Cerita daerah baru siap dirakit di studio.");
        }}
      />

      <StoryReaderModal
        open={showReaderModal}
        onClose={() => setShowReaderModal(false)}
        doc={doc}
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
