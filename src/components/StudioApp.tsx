"use client";

import React, { useEffect, useMemo, useReducer, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Code2,
  Compass,
  Download,
  FileDown,
  FolderOpen,
  Grid,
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

const STORAGE_KEY = "lentera-studio-doc-v1";

export function StudioApp() {
  const [history, dispatch] = useReducer(
    studioReducer,
    undefined,
    createInitialHistory
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(0.62);
  const [exporting, setExporting] = useState<"png" | "pdf" | null>(null);
  const [showRplModal, setShowRplModal] = useState(false);
  const [showAtlasModal, setShowAtlasModal] = useState(false);
  const [showReaderModal, setShowReaderModal] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const doc = history.present;
  const pages = useMemo(() => getDocPages(doc), [doc]);
  const activePageIndex = doc.activePageIndex ?? 0;
  const missions = useMemo(() => evaluateLenteraMissions(doc), [doc]);

  // Hydrate saved work from localStorage once on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StudioDocument;
        if (parsed && Array.isArray(parsed.layers) && Array.isArray(parsed.panels)) {
          dispatch({
            type: "SET_DOC",
            doc: normalizeDocument(parsed),
            record: false,
          });
        }
      }
    } catch {
      // ignore invalid cache
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
    } catch {
      // ignore storage quota errors
    }
  }, [doc, hydrated]);

  // Global keyboard shortcuts (Undo, Redo, Delete)
  useEffect(() => {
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
  }, [selectedId]);

  function flashStatus(msg: string) {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 2800);
  }

  async function handleExport(kind: "png" | "pdf") {
    try {
      setExporting(kind);
      if (kind === "png") {
        await exportDocumentAsPng(doc);
        flashStatus("PNG halaman aktif (2×) berhasil diunduh.");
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

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#ECE7DD] text-[#161614]">
      {/* Top Printmaking Studio Bar */}
      <header className="flex h-13 shrink-0 items-center justify-between gap-3 border-b border-[#D4CCC0] bg-[#FAF8F4] px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#161614] bg-[#1B4D3E] font-serif text-base font-bold text-[#FAF8F4]">
            L
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-sm font-bold tracking-tight text-[#161614]">
                LENTERA Studio
              </h1>
              <button
                type="button"
                onClick={() => setShowAtlasModal(true)}
                className="flex items-center gap-1 rounded-sm border border-[#1B4D3E] bg-[#1B4D3E]/8 px-2 py-0.5 text-[11px] font-semibold text-[#1B4D3E] hover:bg-[#1B4D3E] hover:text-[#FAF8F4] transition"
              >
                <Compass className="h-3 w-3" />
                Atlas Nusantara
              </button>
            </div>
            <p className="max-w-[240px] truncate text-[11px] text-[#635E55]">
              {doc.title}
            </p>
          </div>
        </div>

        {/* Center Controls: History, Guides, Zoom */}
        <div className="hidden items-center gap-1.5 lg:flex">
          <button
            type="button"
            disabled={history.past.length === 0}
            onClick={() => dispatch({ type: "UNDO" })}
            title="Urungkan (Cmd/Ctrl+Z)"
            className="rounded-sm border border-[#D4CCC0] bg-[#FAF8F4] p-1.5 text-[#161614] hover:bg-[#F1ECE2] disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={history.future.length === 0}
            onClick={() => dispatch({ type: "REDO" })}
            title="Ulangi (Cmd/Ctrl+Shift+Z)"
            className="rounded-sm border border-[#D4CCC0] bg-[#FAF8F4] p-1.5 text-[#161614] hover:bg-[#F1ECE2] disabled:opacity-35"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>

          <div className="mx-1 h-4 w-px bg-[#D4CCC0]" />

          <button
            type="button"
            onClick={() =>
              dispatch({ type: "UPDATE_META", patch: { showGrid: !doc.showGrid } })
            }
            className={`flex items-center gap-1 rounded-sm border px-2.5 py-1 text-xs font-semibold transition ${
              doc.showGrid
                ? "border-[#1B4D3E] bg-[#1B4D3E]/10 text-[#1B4D3E]"
                : "border-[#D4CCC0] bg-[#FAF8F4] text-[#635E55]"
            }`}
          >
            <Grid className="h-3.5 w-3.5" />
            Grid
          </button>
          <button
            type="button"
            onClick={() =>
              dispatch({
                type: "UPDATE_META",
                patch: { showSafeMargin: !doc.showSafeMargin },
              })
            }
            className={`flex items-center gap-1 rounded-sm border px-2.5 py-1 text-xs font-semibold transition ${
              doc.showSafeMargin
                ? "border-[#B83B24] bg-[#B83B24]/10 text-[#B83B24]"
                : "border-[#D4CCC0] bg-[#FAF8F4] text-[#635E55]"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Margin
          </button>

          <div className="mx-1 h-4 w-px bg-[#D4CCC0]" />

          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.35, +(z - 0.1).toFixed(2)))}
            aria-label="Perkecil kanvas"
            className="rounded-sm border border-[#D4CCC0] bg-[#FAF8F4] p-1 text-[#161614] hover:bg-[#F1ECE2]"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="w-11 text-center font-mono text-xs tabular-nums text-[#161614]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(2)))}
            aria-label="Perbesar kanvas"
            className="rounded-sm border border-[#D4CCC0] bg-[#FAF8F4] p-1 text-[#161614] hover:bg-[#F1ECE2]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Right Actions: Putar Cerita, File, Export */}
        <div className="flex items-center gap-1.5">
          {statusMsg && (
            <span className="hidden rounded-sm border border-[#1B4D3E]/30 bg-[#1B4D3E]/10 px-2.5 py-1 text-[11px] font-semibold text-[#1B4D3E] xl:inline-block">
              {statusMsg}
            </span>
          )}

          <button
            type="button"
            onClick={() => setShowReaderModal(true)}
            className="flex items-center gap-1.5 rounded-sm border border-[#161614] bg-[#B83B24] px-3 py-1.5 text-xs font-bold text-[#FAF8F4] hover:bg-[#9B301C] transition"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Putar Cerita
          </button>

          <button
            type="button"
            onClick={() => setShowRplModal(true)}
            title="Arsitektur Teknis RPL"
            className="rounded-sm border border-[#D4CCC0] bg-[#FAF8F4] p-1.5 text-[#635E55] hover:bg-[#F1ECE2] hover:text-[#161614]"
          >
            <Code2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleSaveJson}
            title="Simpan Proyek JSON"
            className="rounded-sm border border-[#D4CCC0] bg-[#FAF8F4] p-1.5 text-[#635E55] hover:bg-[#F1ECE2] hover:text-[#161614]"
          >
            <Save className="h-4 w-4" />
          </button>
          <label
            title="Muat Proyek JSON"
            className="cursor-pointer rounded-sm border border-[#D4CCC0] bg-[#FAF8F4] p-1.5 text-[#635E55] hover:bg-[#F1ECE2] hover:text-[#161614]"
          >
            <FolderOpen className="h-4 w-4" />
            <input
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
          </label>
          <button
            type="button"
            title="Reset ke Template Awal"
            onClick={() => {
              dispatch({ type: "SET_DOC", doc: createInitialDocument() });
              setSelectedId(null);
              flashStatus("Kanvas dikembalikan ke template awal.");
            }}
            className="rounded-sm border border-[#D4CCC0] bg-[#FAF8F4] p-1.5 text-[#635E55] hover:bg-[#F1ECE2] hover:text-[#161614]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => handleExport("png")}
            className="flex items-center gap-1 rounded-sm border border-[#D4CCC0] bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-semibold text-[#161614] hover:bg-[#F1ECE2] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting === "png" ? "..." : "PNG"}
          </button>
          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => handleExport("pdf")}
            className="flex items-center gap-1.5 rounded-sm bg-[#1B4D3E] px-3 py-1.5 text-xs font-bold text-[#FAF8F4] hover:bg-[#153D31] disabled:opacity-50"
          >
            <FileDown className="h-3.5 w-3.5" />
            {exporting === "pdf" ? "Proses..." : "Ekspor PDF"}
          </button>
        </div>
      </header>

      {/* Secondary Strip: Multi-Page Strip + Live 4-Pillar Mission Progress */}
      <div className="flex h-9 shrink-0 items-center justify-between gap-4 border-b border-[#D4CCC0] bg-[#F1ECE2] px-4 text-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <span className="mr-1 font-semibold text-[#635E55]">Halaman:</span>
          {pages.map((p, idx) => {
            const active = idx === activePageIndex;
            return (
              <div
                key={p.id}
                className={`flex items-center rounded-sm border text-[11px] transition ${
                  active
                    ? "border-[#161614] bg-[#FAF8F4] font-bold text-[#161614]"
                    : "border-transparent bg-transparent text-[#635E55] hover:bg-[#FAF8F4]/70"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    dispatch({ type: "SELECT_PAGE", index: idx });
                    setSelectedId(null);
                  }}
                  className="px-2 py-0.5"
                >
                  {idx + 1}. {p.title}
                </button>
                {pages.length > 1 && active && (
                  <button
                    type="button"
                    title="Hapus halaman ini"
                    onClick={() => {
                      dispatch({ type: "DELETE_PAGE", index: idx });
                      setSelectedId(null);
                    }}
                    className="pr-1.5 text-[#635E55] hover:text-[#B83B24]"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
          <button
            type="button"
            onClick={() => {
              dispatch({ type: "ADD_PAGE" });
              setSelectedId(null);
              flashStatus("Halaman baru ditambahkan.");
            }}
            className="flex items-center gap-1 rounded-sm border border-dashed border-[#A89F91] px-2 py-0.5 text-[11px] font-semibold text-[#1B4D3E] hover:bg-[#FAF8F4]"
          >
            <Plus className="h-3 w-3" />
            Tambah halaman
          </button>
        </div>

        {/* Live 4-Pillar LENTERA Strip */}
        <div className="hidden items-center gap-3 md:flex">
          <span className="text-[11px] font-semibold text-[#635E55]">
            Misi LENTERA:
          </span>
          {missions.map((m) => (
            <button
              key={m.id}
              type="button"
              title={m.detail}
              onClick={() => setSelectedId(null)}
              className={`flex items-center gap-1 text-[11px] font-semibold ${
                m.done ? "text-[#1B4D3E]" : "text-[#635E55]"
              }`}
            >
              {m.done ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-[#1B4D3E]" />
              ) : (
                <Circle className="h-3.5 w-3.5 text-[#ACA395]" />
              )}
              {m.pillar}
            </button>
          ))}
        </div>
      </div>

      {/* Main 3-Pane Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <LeftSidebar
          doc={doc}
          onOpenAtlas={() => setShowAtlasModal(true)}
          onLoadStory={(storyId) => {
            dispatch({ type: "LOAD_STORY", storyId });
            setSelectedId(null);
            flashStatus("Template cerita rakyat dimuat.");
          }}
          onSetPreset={(presetId) => dispatch({ type: "SET_PRESET", presetId })}
          onSetLayout={(layoutId) => dispatch({ type: "SET_LAYOUT", layoutId })}
          onUpdateMeta={(patch) => dispatch({ type: "UPDATE_META", patch })}
          onAddLayer={(layer) => {
            dispatch({ type: "ADD_LAYER", layer });
            setSelectedId(layer.id);
          }}
        />

        <CanvasStage
          doc={doc}
          zoom={zoom}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onUpdateLayer={(id, patch, record) =>
            dispatch({ type: "UPDATE_LAYER", id, patch, record })
          }
        />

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
      </div>

      <NusantaraAtlasModal
        open={showAtlasModal}
        onClose={() => setShowAtlasModal(false)}
        activeStoryId={doc.storyId}
        onSelectStory={(storyId) => {
          dispatch({ type: "LOAD_STORY", storyId });
          setSelectedId(null);
          flashStatus("Naskah cerita Nusantara dimuat ke kanvas.");
        }}
        onCreateCustomStory={(input) => {
          dispatch({ type: "CREATE_CUSTOM_STORY", input });
          setSelectedId(null);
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
    </div>
  );
}
