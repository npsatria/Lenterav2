"use client";

import React, { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { FOLKLORE_STORIES } from "../data/ceritaRakyat";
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
import { WelcomeScreen } from "./LayarAwal";

const STORAGE_KEY = "lentera-studio-doc-v1";

export function StudioApp() {
  const [history, dispatch] = useReducer(
    studioReducer,
    undefined,
    createInitialHistory
  );
  const [view, setView] = useState<"welcome" | "studio">("welcome");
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
  // Selama draf belum dilanjutkan, dibuang, atau diganti, autosave tidak boleh menimpanya.
  const drafTertahanRef = useRef(false);

  const doc = history.present;
  const pages = useMemo(() => getDocPages(doc), [doc]);
  const activePageIndex = doc.activePageIndex ?? 0;
  const missions = useMemo(() => evaluateLenteraMissions(doc), [doc]);
  const doneMissionCount = missions.filter((m) => m.done).length;

  function isCompactViewport() {
    return typeof window !== "undefined" && window.matchMedia("(max-width: 1023.98px)").matches;
  }

  function openLeftPanel(v: boolean) {
    setLeftOpen(v);
    if (v && isCompactViewport()) setRightOpen(false);
  }

  function openRightPanel(v: boolean) {
    setRightOpen(v);
    if (v && isCompactViewport()) setLeftOpen(false);
  }

  useEffect(() => {
    if (view !== "studio") return;
    const raf = requestAnimationFrame(() => {
      const bottomReserve = window.innerWidth < 768 ? 112 : 64;
      const availW = window.innerWidth - 57 - 64;
      const availH = window.innerHeight - 56 - bottomReserve - 64;
      const fit = Math.min(availW / doc.width, availH / doc.height);
      setZoom(Math.max(0.35, Math.min(0.62, +fit.toFixed(2))));
    });
    return () => cancelAnimationFrame(raf);
    // Hanya sesuaikan zoom awal setiap kali masuk tampilan studio.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  useEffect(() => {
    try {
      const consented = readConsentStatus();
      setHasConsented(consented);

      let parsedDraft: StudioDocument | null = null;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StudioDocument;
        if (parsed && Array.isArray(parsed.layers) && Array.isArray(parsed.panels)) {
          parsedDraft = normalizeDocument(parsed);
          setSavedDraft(parsedDraft);
          drafTertahanRef.current = true;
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
    if (!hydrated || !hasConsented || drafTertahanRef.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
    } catch {
      setStatusMsg(
        "Penyimpanan browser penuh. Sambungkan Cloudinary untuk menyimpan gambar."
      );
    }
  }, [doc, hydrated, hasConsented]);

  // Tautan "Jadikan komik" dari Ruang Baca: /?cerita=<id>
  useEffect(() => {
    if (!hydrated) return;
    const url = new URL(window.location.href);
    const storyId = url.searchParams.get("cerita");
    if (storyId === null) return;
    // Parameter dihapus lebih dulu agar muat ulang tidak mengganti draf lagi.
    url.searchParams.delete("cerita");
    window.history.replaceState(window.history.state, "", url);
    if (!FOLKLORE_STORIES.some((s) => s.id === storyId)) return;
    if (!bolehGantiDraf()) return;
    dispatch({ type: "LOAD_STORY", storyId });
    enterStudio();
    flashStatus("Template cerita dimuat ke kanvas.");
    // Hanya sekali setelah hidrasi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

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

  /** Dipanggil sebelum membuka dokumen lain selagi draf tersimpan belum disentuh. */
  function bolehGantiDraf() {
    return (
      !drafTertahanRef.current ||
      window.confirm("Draf tersimpan akan diganti. Lanjutkan?")
    );
  }

  function enterStudio() {
    drafTertahanRef.current = false;
    // Salinan draf lama tidak boleh ditawarkan lagi setelah studio dibuka.
    setSavedDraft(null);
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
            drafTertahanRef.current = false;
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
          onSkipToStudio={() => {
            if (bolehGantiDraf()) enterStudio();
          }}
          onSelectStoryTemplate={(storyId) => {
            if (!bolehGantiDraf()) return;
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
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <button
                type="button"
                onClick={() => setView("welcome")}
                aria-label="Kembali ke halaman awal"
                title="Halaman Awal"
                className="flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-[#141414] px-3 text-xs font-medium text-[#FAFAFA] hover:bg-[#262626]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-white/70" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden sm:inline">Awal</span>
              </button>

              <button
                type="button"
                onClick={() => setAtlasModal({ open: true, mode: "atlas" })}
                aria-label={`Ganti cerita: ${doc.title}`}
                title={doc.title}
                className="flex min-h-[36px] min-w-0 max-w-[350px] shrink cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-[#141414] px-3 text-xs font-semibold text-[#FAFAFA] hover:bg-[#262626]"
              >
                <Compass className="h-3.5 w-3.5 shrink-0 text-[#00D294]" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden truncate sm:inline">{doc.title}</span>
                <ChevronDown className="hidden h-3.5 w-3.5 shrink-0 text-white/60 sm:block" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {/* Zona Tengah: Segmented Pill Tampilan & Putar Cerita */}
            <div className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#262626] p-1">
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
                aria-label="Putar Cerita"
                title="Putar Cerita"
                className="flex min-h-[28px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#00D294] px-3 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90"
              >
                <Play className="h-3 w-3 fill-current" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden md:inline">Putar Cerita</span>
              </button>
            </div>

            {/* Zona Kanan: Status Toast, Properti, Panduan & Slide-Over Ekspor */}
            <div className="flex flex-1 shrink-0 items-center justify-end gap-1.5 whitespace-nowrap">
              {statusMsg && (
                <span className="hidden rounded-full border border-[#00D294]/35 bg-[#00D294]/12 px-3 py-1 text-xs font-medium text-[#00D294] xl:inline-block">
                  {statusMsg}
                </span>
              )}

              <button
                type="button"
                onClick={() => openRightPanel(!rightOpen)}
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
                aria-label="Ekspor"
                title="Ekspor"
                className="flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-[#E5E5E5] px-3 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90 sm:px-4"
              >
                <FileDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden sm:inline">Ekspor</span>
              </button>
            </div>
          </header>

          {/* Main Workspace */}
          <div className="relative flex min-h-0 flex-1 overflow-hidden">
            {/* Icon Rail Permanen + Collapsible Drawer (Overlay di < lg) */}
            <div className="relative z-40 flex w-[57px] shrink-0 lg:w-auto">
              <LeftSidebar
                open={leftOpen}
                onToggleOpen={openLeftPanel}
                hasConsented={hasConsented}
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
            </div>

            {/* Kanvas + Floating Glass Docks */}
            <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-black">
              <div className="flex min-h-0 flex-1 flex-col pb-28 md:pb-16">
                <CanvasStage
                  doc={doc}
                  zoom={zoom}
                  selectedId={selectedId}
                  onSelect={handleSelectLayer}
                  onUpdateLayer={(id, patch, record) =>
                    dispatch({ type: "UPDATE_LAYER", id, patch, record })
                  }
                />
              </div>

              {/* Floating Bottom Glass Docks (Unified Responsif) */}
              <div
                className={`pointer-events-none absolute inset-x-3 bottom-16 z-30 flex flex-wrap items-center justify-center gap-2 md:inset-x-4 md:bottom-4 md:justify-start ${
                  guideOpen ? "hidden md:flex md:pr-[23.5rem]" : "md:pr-[10.5rem]"
                }`}
              >
                <div className="pointer-events-auto hidden items-center gap-1 rounded-full border border-white/15 bg-[#171717]/90 px-2.5 py-1 text-xs shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-md md:flex">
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

                <div className="pointer-events-auto flex flex-wrap items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-[#171717]/90 px-3 py-1 text-xs shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-md">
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
                      openRightPanel(true);
                    }}
                    className="font-ui-mono flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-[#00D294] hover:bg-[#262626]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>Misi {doneMissionCount}/4</span>
                  </button>
                </div>
              </div>
            </div>

            {(leftOpen || rightOpen) && (
              <button
                type="button"
                aria-label="Tutup panel"
                onClick={() => {
                  setLeftOpen(false);
                  setRightOpen(false);
                }}
                className="absolute inset-0 z-30 cursor-default bg-black/50 lg:hidden"
              />
            )}

            {rightOpen && (
              <div className="absolute inset-y-0 right-0 z-40 flex lg:static lg:z-auto">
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
              </div>
            )}

            {/* Always-Accessible Interactive AI Guide Assistant */}
            <StudioGuideAssistant
              open={guideOpen}
              avoidRightPanel={rightOpen}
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
              onOpenLeft={() => openLeftPanel(true)}
              onOpenRight={() => {
                setRightTab("misi");
                openRightPanel(true);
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
          if (!bolehGantiDraf()) return;
          dispatch({ type: "LOAD_STORY", storyId });
          setSelectedId(null);
          enterStudio();
          flashStatus("Cerita dimuat ke kanvas.");
        }}
        onCreateCustomStory={(input) => {
          if (!bolehGantiDraf()) return;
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
