"use client";

import React, { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { FOLKLORE_STORIES } from "../data/ceritaRakyat";
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  ChevronDown,
  Code2,
  Compass,
  Download,
  FileDown,
  FolderOpen,
  Grid,
  HelpCircle,
  MessageSquarePlus,
  PanelRight,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Sticker,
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
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiMessages, setAiMessages] = useState<
    { role: "agent" | "user"; text: string }[]
  >([]);
  // Selama draf belum dilanjutkan, dibuang, atau diganti, autosave tidak boleh menimpanya.
  const drafTertahanRef = useRef(false);
  const pinchDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(0.62);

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

  function handleCanvasWheel(e: React.WheelEvent<HTMLDivElement>) {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    setZoom((z) =>
      Math.max(0.35, Math.min(1.4, +(z - e.deltaY * 0.002).toFixed(2)))
    );
  }

  function handleCanvasTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    if (e.touches.length !== 2) return;
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    pinchDistRef.current = Math.hypot(dx, dy);
    pinchStartZoomRef.current = zoom;
  }

  function handleCanvasTouchMove(e: React.TouchEvent<HTMLDivElement>) {
    if (e.touches.length !== 2 || pinchDistRef.current === null) return;
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    const dist = Math.hypot(dx, dy);
    const ratio = dist / Math.max(1, pinchDistRef.current);
    setZoom(
      Math.max(
        0.35,
        Math.min(1.4, +(pinchStartZoomRef.current * ratio).toFixed(2))
      )
    );
  }

  function handleCanvasTouchEnd() {
    pinchDistRef.current = null;
  }

  function buildAiGuideReply(question: string): string {
    const q = question.toLowerCase();
    const story = FOLKLORE_STORIES.find((s) => s.id === doc.storyId);
    const nextMission = missions.find((m) => !m.done);

    if (q.includes("margin") || q.includes("grid") || q.includes("kanvas")) {
      return `Kanvas "${doc.title}" memakai ukuran ${doc.width}×${doc.height}px (${Math.round(zoom * 100)}%). ${
        doc.showSafeMargin ? "Margin aman aktif." : "Aktifkan Margin di bar atas agar teks tidak terpotong."
      } Gunakan cubit 2 jari atau Ctrl+Scroll untuk zoom.`;
    }
    if (q.includes("dialog") || q.includes("ide") || q.includes("cerita")) {
      return story
        ? `Untuk "${story.title}", coba sorot pesan: "${story.moral}" atau fakta "${story.numerasiFacts[0] ?? ""}". Klik "+ Dialog" di bawah untuk langsung menaruh balon bicara.`
        : `Klik "+ Dialog" di bawah untuk menambahkan balon percakapan pada halaman ${activePageIndex + 1}.`;
    }
    if (nextMission) {
      return `Fokus berikutnya (${nextMission.pillar}): "${nextMission.label}" — ${nextMission.detail}. Gunakan tombol aksi cepat di bawah.`;
    }
    return `Semua 4 pilar misi di "${doc.title}" (${pages.length} halaman) sudah lengkap. Klik "Putar Cerita" atau "Ekspor PDF".`;
  }

  function handleAskAiAgent(rawPrompt: string) {
    const text = rawPrompt.trim();
    if (!text) return;
    const reply = buildAiGuideReply(text);
    setAiMessages((prev) => [
      ...prev.slice(-4),
      { role: "user", text },
      { role: "agent", text: reply },
    ]);
    setAiPrompt("");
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
        textColor: style === "shout" ? "#B83B24" : "#1E293B",
        fillColor:
          style === "shout"
            ? "#FEF08A"
            : isNarration
            ? "#F1ECE2"
            : "#FFFFFF",
        strokeColor: "#1E293B",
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
        name: "Stempel Bonbori",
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
        <div className="flex h-screen flex-col overflow-hidden bg-[#0B1120] text-[#F8FAFC]">
          {/* Opsi A Topbar 3-Zona Gelap (Hick's Law & Anti-Clipping) */}
          <header className="flex h-14 shrink-0 items-center justify-between gap-2 overflow-x-auto border-b border-white/11 bg-[#1E293B]/90 px-3 whitespace-nowrap backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {/* Zona Kiri: Awal + Pengalih Cerita Aktif */}
            <div className="flex shrink-0 items-center gap-2 md:min-w-0 md:flex-1">
              <button
                type="button"
                onClick={() => setView("welcome")}
                aria-label="Kembali ke halaman awal"
                title="Halaman Awal"
                className="flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-[#111827] px-2.5 text-xs font-medium text-[#F8FAFC] hover:bg-[#334155] sm:min-h-[36px] sm:px-3"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-white/70" strokeWidth={1.75} aria-hidden="true" />
                <span>Awal</span>
              </button>

              <button
                type="button"
                onClick={() => setAtlasModal({ open: true, mode: "atlas" })}
                aria-label={`Ganti cerita: ${doc.title}`}
                title={doc.title}
                className="flex min-h-[34px] max-w-[165px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-[#111827] px-2.5 text-xs font-semibold text-[#F8FAFC] hover:bg-[#334155] sm:min-h-[36px] sm:max-w-[240px] sm:px-3 lg:max-w-[340px]"
              >
                <Compass className="h-3.5 w-3.5 shrink-0 text-[#22C55E]" strokeWidth={1.75} aria-hidden="true" />
                <span className="truncate">{doc.title}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-white/60" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {/* Zona Tengah: Segmented Pill Tampilan & Putar Cerita */}
            <div className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#334155] p-1">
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
                    ? "bg-[#111827] font-semibold text-[#F8FAFC]"
                    : "text-white/60 hover:text-[#F8FAFC]"
                }`}
              >
                <Grid className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Grid</span>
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
                    ? "bg-[#111827] font-semibold text-[#F59E0B]"
                    : "text-white/60 hover:text-[#F8FAFC]"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Margin</span>
              </button>

              <button
                type="button"
                onClick={() => setShowReaderModal(true)}
                aria-label="Putar Cerita"
                title="Putar Cerita"
                className="flex min-h-[28px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#22C55E] px-3 text-xs font-semibold text-[#1E293B] transition-opacity hover:opacity-90"
              >
                <Play className="h-3 w-3 fill-current" strokeWidth={1.75} aria-hidden="true" />
                <span>Putar Cerita</span>
              </button>
            </div>

            {/* Zona Kanan: Status Toast, Properti, Panduan & Slide-Over Ekspor */}
            <div className="flex shrink-0 items-center justify-end gap-1.5 whitespace-nowrap md:flex-1">
              {statusMsg && (
                <span className="hidden rounded-full border border-[#22C55E]/35 bg-[#22C55E]/12 px-3 py-1 text-xs font-medium text-[#22C55E] xl:inline-block">
                  {statusMsg}
                </span>
              )}

              <button
                type="button"
                onClick={() => openRightPanel(!rightOpen)}
                aria-label={
                  rightOpen ? "Tutup inspektur properti" : "Buka inspektur properti"
                }
                className={`flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition sm:min-h-[36px] sm:px-3 ${
                  rightOpen
                    ? "border-[#818CF8] bg-[#334155] font-semibold text-[#F8FAFC]"
                    : "border-white/15 bg-[#111827] text-white/80 hover:bg-[#334155] hover:text-[#F8FAFC]"
                }`}
              >
                <PanelRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Properti</span>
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
                className={`flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition sm:min-h-[36px] sm:px-3 ${
                  guideOpen
                    ? "border-[#F59E0B]/50 bg-[#F59E0B]/15 text-[#F59E0B]"
                    : "border-white/15 bg-[#111827] text-white/80 hover:bg-[#334155] hover:text-[#F8FAFC]"
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Panduan</span>
              </button>

              <button
                type="button"
                onClick={() => setExportSheetOpen(true)}
                aria-label="Ekspor"
                title="Ekspor"
                className="flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full bg-[#818CF8] px-3 text-xs font-semibold text-[#1E293B] transition-opacity hover:opacity-90 sm:min-h-[36px] sm:px-4"
              >
                <FileDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Ekspor</span>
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
            <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#0B1120]">
              <div
                onWheel={handleCanvasWheel}
                onTouchStart={handleCanvasTouchStart}
                onTouchMove={handleCanvasTouchMove}
                onTouchEnd={handleCanvasTouchEnd}
                className="flex min-h-0 flex-1 flex-col pb-28 md:pb-16"
              >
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
                className={`pointer-events-none absolute inset-x-2 bottom-14 z-30 flex flex-wrap items-center justify-center gap-1.5 sm:inset-x-3 sm:gap-2 md:inset-x-4 md:bottom-4 md:justify-start ${
                  guideOpen ? "hidden md:flex md:pr-[23.5rem]" : "md:pr-[10.5rem]"
                }`}
              >
                <div className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-white/15 bg-[#1E293B]/90 px-1.5 py-0.5 text-[11px] shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-md sm:gap-1 sm:px-2.5 sm:py-1 sm:text-xs">
                  <button
                    type="button"
                    disabled={history.past.length === 0}
                    onClick={() => dispatch({ type: "UNDO" })}
                    aria-label="Urungkan"
                    title="Urungkan (Cmd/Ctrl+Z)"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#F8FAFC] hover:bg-[#334155] disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
                  >
                    <Undo2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={history.future.length === 0}
                    onClick={() => dispatch({ type: "REDO" })}
                    aria-label="Ulangi"
                    title="Ulangi (Cmd/Ctrl+Shift+Z)"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#F8FAFC] hover:bg-[#334155] disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
                  >
                    <Redo2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </button>

                  <div className="mx-0.5 h-3.5 w-px bg-white/15 sm:mx-1 sm:h-4" />

                  <button
                    type="button"
                    onClick={() =>
                      setZoom((z) => Math.max(0.35, +(z - 0.1).toFixed(2)))
                    }
                    aria-label="Perkecil kanvas"
                    title="Perkecil"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#F8FAFC] hover:bg-[#334155] sm:h-8 sm:w-8"
                  >
                    <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(0.62)}
                    title="Reset zoom ke pas layar (62%)"
                    className="font-ui-mono min-h-[28px] cursor-pointer rounded-full px-1.5 text-center text-[11px] font-medium text-[#F8FAFC] hover:bg-[#334155] sm:min-h-[32px] sm:px-2 sm:text-xs"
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
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#F8FAFC] hover:bg-[#334155] sm:h-8 sm:w-8"
                  >
                    <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>

                <div className="pointer-events-auto flex flex-wrap items-center gap-1 whitespace-nowrap rounded-full border border-white/15 bg-[#1E293B]/90 px-2 py-0.5 text-[11px] shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-md sm:gap-2 sm:px-3 sm:py-1 sm:text-xs">
                  <div className="flex items-center gap-1">
                    {pages.map((p, idx) => {
                      const active = idx === activePageIndex;
                      return (
                        <div
                          key={p.id}
                          className={`flex items-center rounded-full ${
                            active
                              ? "bg-[#818CF8] font-semibold text-[#1E293B]"
                              : "text-white/70 hover:bg-[#334155] hover:text-[#F8FAFC]"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              dispatch({ type: "SELECT_PAGE", index: idx });
                              setSelectedId(null);
                            }}
                            className="min-h-[28px] cursor-pointer px-2 py-0.5 text-[11px] sm:min-h-[32px] sm:px-3 sm:py-1 sm:text-xs"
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
                              className="flex h-6 w-5 cursor-pointer items-center justify-center pr-1 text-[#1E293B]/70 hover:text-[#B83B24] sm:h-7 sm:w-6 sm:pr-1.5"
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
                      className="flex min-h-[28px] cursor-pointer items-center gap-1 rounded-full border border-dashed border-white/25 px-2 py-0.5 text-[11px] font-medium text-[#F8FAFC] hover:bg-[#334155] sm:min-h-[32px] sm:px-2.5 sm:py-1 sm:text-xs"
                    >
                      <Plus className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                      <span>Hal</span>
                    </button>
                  </div>

                  <div className="h-3.5 w-px bg-white/15 sm:h-4" />

                  <button
                    type="button"
                    onClick={() => {
                      setRightTab("misi");
                      openRightPanel(true);
                    }}
                    className="font-ui-mono flex min-h-[28px] cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-[#22C55E] hover:bg-[#334155] sm:min-h-[32px] sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-xs"
                  >
                    <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={1.75} aria-hidden="true" />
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
                className="absolute inset-0 z-30 cursor-default bg-[#0B1120]/50 lg:hidden"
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

            {!guideOpen && (
              <StudioGuideAssistant
                open={false}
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
            )}

            {guideOpen && (
              <section
                aria-label="Agen AI Bonbori Studio"
                className={`fixed bottom-4 z-40 flex max-h-[calc(100dvh-5rem)] w-[min(92vw,22rem)] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#111827]/95 text-[#F8FAFC] shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-md ${
                  rightOpen ? "right-4 lg:right-[304px]" : "right-4"
                }`}
              >
                <div className="flex items-center justify-between border-b border-white/11 bg-[#1E293B] px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#22C55E]/15 text-[#22C55E]">
                      <Bot className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-heading text-xs font-semibold text-[#F8FAFC]">
                          Agen AI Bonbori
                        </span>
                        <span className="rounded-full bg-[#22C55E]/18 px-1.5 py-0.5 text-[10px] font-semibold text-[#22C55E]">
                          {doneMissionCount}/4
                        </span>
                      </div>
                      <p className="text-[10px] text-white/55">
                        Asisten kanvas · Hal {activePageIndex + 1}/{pages.length}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCloseGuide}
                    aria-label="Tutup agen panduan"
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-[#F8FAFC]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto p-3.5 text-xs">
                  <div className="rounded-xl border border-[#22C55E]/25 bg-[#22C55E]/10 p-2.5 leading-relaxed text-white/85">
                    <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-[#22C55E]">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Arahan aktif</span>
                    </div>
                    <p>{buildAiGuideReply("langkah berikutnya")}</p>
                  </div>

                  {aiMessages.length > 0 && (
                    <div className="space-y-2">
                      {aiMessages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`rounded-xl px-3 py-2 text-[11px] leading-relaxed ${
                            msg.role === "user"
                              ? "ml-6 border border-white/12 bg-white/[0.06] text-[#F8FAFC]"
                              : "mr-4 border border-white/10 bg-[#1B1B1B] text-white/80"
                          }`}
                        >
                          {msg.text}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {["Langkah berikutnya", "Cek margin", "Ide dialog"].map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleAskAiAgent(q)}
                        className="cursor-pointer rounded-full border border-white/12 bg-[#1E293B] px-2.5 py-1 text-[11px] text-white/75 hover:border-white/25 hover:text-[#F8FAFC]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 border-t border-white/10 pt-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        insertHelperBubble(
                          "speech",
                          "Mari kita lanjutkan kisahnya!",
                          "Balon Dialog AI"
                        )
                      }
                      className="flex min-h-[32px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-white/12 bg-[#1E293B] px-2 text-[11px] font-medium text-[#F8FAFC] hover:bg-[#334155]"
                    >
                      <MessageSquarePlus className="h-3 w-3 text-[#F59E0B]" aria-hidden="true" />
                      <span>Dialog</span>
                    </button>
                    <button
                      type="button"
                      onClick={insertHelperSticker}
                      className="flex min-h-[32px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-white/12 bg-[#1E293B] px-2 text-[11px] font-medium text-[#F8FAFC] hover:bg-[#334155]"
                    >
                      <Sticker className="h-3 w-3 text-[#22C55E]" aria-hidden="true" />
                      <span>Stiker</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRightTab("misi");
                        openRightPanel(true);
                      }}
                      className="flex min-h-[32px] cursor-pointer items-center justify-center gap-1 rounded-lg border border-white/12 bg-[#1E293B] px-2 text-[11px] font-medium text-[#F8FAFC] hover:bg-[#334155]"
                    >
                      <CheckCircle2 className="h-3 w-3 text-[#22C55E]" aria-hidden="true" />
                      <span>Misi</span>
                    </button>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAskAiAgent(aiPrompt);
                  }}
                  className="flex items-center gap-1.5 border-t border-white/11 bg-[#1E293B] p-2.5"
                >
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Tanya agen AI komik..."
                    className="min-h-[34px] flex-1 rounded-lg border border-white/12 bg-[#0F172A] px-2.5 text-xs text-[#F8FAFC] placeholder:text-white/40 focus:border-[#22C55E] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Kirim ke agen AI"
                    className="flex h-[34px] w-[34px] shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#22C55E] text-[#1E293B] hover:opacity-90"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </form>
              </section>
            )}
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
            className="flex-1 cursor-pointer bg-[#0B1120]/65 backdrop-blur-xs"
          />
          <aside
            aria-label="Panel ekspor dan proyek"
            className="flex h-full w-[min(92vw,24rem)] flex-col border-l border-white/15 bg-[#111827] text-[#F8FAFC] shadow-[-12px_0_40px_rgba(0,0,0,0.75)]"
          >
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/11 px-5">
              <div>
                <h2 className="font-heading text-base font-semibold text-[#F8FAFC]">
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
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#1E293B] text-white/70 hover:bg-[#334155] hover:text-[#F8FAFC]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              <section className="space-y-2.5">
                <h3 className="text-xs font-semibold text-[#F8FAFC]">
                  Unduh hasil karya
                </h3>
                <button
                  type="button"
                  disabled={exporting !== null}
                  onClick={() => handleExport("pdf")}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#818CF8] px-4 py-2.5 text-xs font-semibold text-[#1E293B] transition-opacity hover:opacity-90 disabled:opacity-50"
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
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/18 bg-[#1E293B] px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] hover:bg-[#334155] disabled:opacity-50"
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
                <h3 className="text-xs font-semibold text-[#F8FAFC]">
                  Berkas proyek &amp; utilitas
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleSaveJson}
                    className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#1E293B] px-3 text-xs font-medium text-[#F8FAFC] hover:bg-[#334155]"
                  >
                    <Save className="h-3.5 w-3.5 text-[#22C55E]" strokeWidth={1.75} aria-hidden="true" />
                    <span>Simpan JSON</span>
                  </button>

                  <label className="flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#1E293B] px-3 text-xs font-medium text-[#F8FAFC] hover:bg-[#334155]">
                    <FolderOpen className="h-3.5 w-3.5 text-[#22C55E]" strokeWidth={1.75} aria-hidden="true" />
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
                  className="flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 bg-[#1E293B] px-3 text-xs font-medium text-white/70 hover:bg-[#334155] hover:text-[#F8FAFC]"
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
