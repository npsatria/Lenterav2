"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileDown,
  MessageSquarePlus,
  PanelLeft,
  PanelRight,
  Play,
  Plus,
  Sparkles,
  Sticker,
  X,
} from "lucide-react";
import { FOLKLORE_STORIES } from "../data/ceritaRakyat";
import type {
  BubbleStyle,
  LenteraMissionStatus,
  StudioDocument,
} from "../types/tipeStudio";

export type GuideTab = "saran" | "tour";

interface StudioGuideAssistantProps {
  open: boolean;
  avoidRightPanel?: boolean;
  activeTab: GuideTab;
  onChangeTab: (tab: GuideTab) => void;
  onToggleOpen: (next: boolean) => void;
  hasConsented: boolean;
  onSkipTour: () => void;
  onCompleteTour: () => void;
  onCloseGuide: () => void;
  doc: StudioDocument;
  missions: LenteraMissionStatus[];
  onAddPage: () => void;
  onOpenLeft: () => void;
  onOpenRight: () => void;
  onOpenAtlas: () => void;
  onOpenReader: () => void;
  onExportPdf: () => void;
  onBackToWelcome: () => void;
  onInsertHelperBubble: (style: BubbleStyle, text: string, name: string) => void;
  onInsertHelperSticker: () => void;
}

const TOUR_STEPS = [
  {
    title: "1. Pilih cerita dan panel",
    body: "Buka laci Alat di kiri untuk mengganti susunan panel, menambah stiker, atau memilih cerita di Atlas.",
  },
  {
    title: "2. Edit di kanvas dan cek margin",
    body: "Geser elemen di kanvas, klik ganda teks untuk mengubah isinya, lalu cek batas margin di Properti.",
  },
  {
    title: "3. Putar cerita dan ekspor",
    body: "Klik Putar Cerita untuk mendengar narasi dan mencoba kuis, lalu unduh hasilnya sebagai PNG atau PDF.",
  },
];

export function StudioGuideAssistant({
  open,
  avoidRightPanel = false,
  activeTab,
  onChangeTab,
  onToggleOpen,
  hasConsented,
  onSkipTour,
  onCompleteTour,
  onCloseGuide,
  doc,
  missions,
  onAddPage,
  onOpenLeft,
  onOpenRight,
  onOpenAtlas,
  onOpenReader,
  onExportPdf,
  onBackToWelcome,
  onInsertHelperBubble,
  onInsertHelperSticker,
}: StudioGuideAssistantProps) {
  const [tourIndex, setTourIndex] = useState(0);

  const doneCount = missions.filter((m) => m.done).length;
  const nextIncomplete = missions.find((m) => !m.done) ?? null;
  const activeStory = FOLKLORE_STORIES.find((s) => s.id === doc.storyId);
  const positionClass = avoidRightPanel ? "right-4 lg:right-[304px]" : "right-4";

  function renderSmartSuggestion() {
    if (!nextIncomplete) {
      return (
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#00D294]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Semua 4 pilar Bonbori terpenuhi.
          </div>
          <p className="text-xs leading-relaxed text-white/65">
            Komik ini sudah bisa diputar dengan suara atau diunduh ke PDF.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenReader}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#00D294] px-3 py-1.5 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              Putar cerita
            </button>
            <button
              type="button"
              onClick={onExportPdf}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#E5E5E5] px-3 py-1.5 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              Unduh PDF
            </button>
          </div>
        </div>
      );
    }

    if (nextIncomplete.id === "visual") {
      return (
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-[#FCBB00]">
            Berikutnya · Komik visual
          </div>
          <p className="text-xs leading-relaxed text-white/65">
            {nextIncomplete.detail}. Tambah halaman baru atau masukkan gambar lewat laci Alat.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onAddPage}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#E5E5E5] px-3 py-1.5 text-xs font-semibold text-[#171717] hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Tambah halaman
            </button>
            <button
              type="button"
              onClick={onOpenLeft}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-[#171717] px-3 py-1.5 text-xs font-medium text-[#FAFAFA] hover:bg-[#262626]"
            >
              <PanelLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Buka alat
            </button>
          </div>
        </div>
      );
    }

    if (nextIncomplete.id === "literasi") {
      const sampleDialog =
        activeStory?.literasiPrompt ??
        "Tulis dialog tokoh utama sesuai pesan cerita.";
      return (
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-[#FCBB00]">
            Berikutnya · Literasi
          </div>
          <p className="text-xs leading-relaxed text-white/65">
            {nextIncomplete.detail}. Tambah satu balon dialog lagi agar percakapan tokoh lebih jelas.
          </p>
          <button
            type="button"
            onClick={() =>
              onInsertHelperBubble("speech", sampleDialog, "Dialog Tambahan")
            }
            className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#E5E5E5] px-3 py-1.5 text-xs font-semibold text-[#171717] hover:opacity-90"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
            Tambah balon dialog
          </button>
        </div>
      );
    }

    if (nextIncomplete.id === "numerasi") {
      const factText =
        activeStory?.numerasiFacts[0] ??
        "3 babak cerita disusun dengan margin cetak 40px.";
      return (
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-[#FCBB00]">
            Berikutnya · Numerasi
          </div>
          <p className="text-xs leading-relaxed text-white/65">
            {nextIncomplete.detail}. Masukkan satu fakta angka daerah atau rapikan posisi elemen di dalam margin.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                onInsertHelperBubble(
                  "narration",
                  `Fakta numerasi: ${factText}`,
                  "Kotak Fakta Numerasi"
                )
              }
              className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#E5E5E5] px-3 py-1.5 text-xs font-semibold text-[#171717] hover:opacity-90"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
              Tambah fakta numerasi
            </button>
            <button
              type="button"
              onClick={onOpenRight}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-[#171717] px-3 py-1.5 text-xs font-medium text-[#FAFAFA] hover:bg-[#262626]"
            >
              <PanelRight className="h-3.5 w-3.5" aria-hidden="true" />
              Buka properti
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-2.5">
        <div className="text-xs font-semibold text-[#FCBB00]">
          Berikutnya · Terampil berkarya
        </div>
        <p className="text-xs leading-relaxed text-white/65">
          {nextIncomplete.detail}. Pasang satu stiker daerah atau pakai gaya balon yang berbeda.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onInsertHelperSticker}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#E5E5E5] px-3 py-1.5 text-xs font-semibold text-[#171717] hover:opacity-90"
          >
            <Sticker className="h-3.5 w-3.5" aria-hidden="true" />
            Pasang stiker
          </button>
          <button
            type="button"
            onClick={() =>
              onInsertHelperBubble(
                "shout",
                "Awas! Ada bahaya di depan!",
                "Balon Teriak"
              )
            }
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-[#171717] px-3 py-1.5 text-xs font-medium text-[#FAFAFA] hover:bg-[#262626]"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
            Tambah balon teriak
          </button>
        </div>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => onToggleOpen(true)}
        aria-label="Buka panduan Bonbori"
        className={`fixed bottom-4 z-40 flex cursor-pointer items-center gap-2 rounded-full border border-white/18 bg-[#141414]/95 px-3.5 py-2 text-xs font-semibold text-[#FAFAFA] shadow-[0_14px_34px_rgba(0,0,0,0.72)] backdrop-blur-md transition hover:bg-[#262626] ${positionClass}`}
      >
        <Sparkles className="h-4 w-4 text-[#FCBB00]" aria-hidden="true" />
        <span>Panduan</span>
        <span className="font-ui-mono rounded-full bg-[#00D294]/18 px-1.5 py-0.5 text-[11px] font-semibold text-[#00D294]">
          {doneCount}/4
        </span>
      </button>
    );
  }

  const currentTour = TOUR_STEPS[tourIndex];

  return (
    <section
      aria-label="Panduan Bonbori Studio"
      className={`fixed bottom-4 z-40 flex max-h-[calc(100dvh-5rem)] w-[min(92vw,22rem)] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#141414]/95 text-[#FAFAFA] shadow-[0_20px_50px_rgba(0,0,0,0.75)] backdrop-blur-md ${positionClass}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/11 bg-[#171717] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#FCBB00]" aria-hidden="true" />
          <span className="font-heading text-sm font-semibold text-[#FAFAFA]">
            Panduan Bonbori
          </span>
          <span className="font-ui-mono rounded-full bg-[#00D294]/15 px-1.5 py-0.5 text-[11px] font-semibold text-[#00D294]">
            {doneCount}/4
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseGuide}
          aria-label="Tutup panel panduan"
          className="cursor-pointer rounded-full p-1 text-white/60 hover:bg-white/[0.08] hover:text-[#FAFAFA]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Mode Switch Tabs */}
      <div className="grid grid-cols-2 border-b border-white/11 bg-[#141414] text-xs font-semibold">
        <button
          type="button"
          onClick={() => onChangeTab("saran")}
          className={`cursor-pointer py-2 transition ${
            activeTab === "saran"
              ? "border-b-2 border-[#00D294] text-[#00D294]"
              : "text-white/60 hover:text-[#FAFAFA]"
          }`}
        >
          Saran
        </button>
        <button
          type="button"
          onClick={() => onChangeTab("tour")}
          className={`cursor-pointer py-2 transition ${
            activeTab === "tour"
              ? "border-b-2 border-[#00D294] text-[#00D294]"
              : "text-white/60 hover:text-[#FAFAFA]"
          }`}
        >
          Tur singkat
        </button>
      </div>

      {/* Body */}
      <div className="space-y-4 p-4">
        {activeTab === "saran" ? (
          <>
            {renderSmartSuggestion()}

            <div className="border-t border-white/11 pt-3">
              <div className="mb-2 text-[11px] font-medium text-white/55">
                Pintasan
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={onOpenAtlas}
                  className="flex cursor-pointer items-center gap-1 rounded-full border border-white/12 bg-[#171717] px-2.5 py-1 text-[11px] font-medium text-[#FAFAFA] hover:bg-[#262626]"
                >
                  <Compass className="h-3 w-3 text-[#00D294]" aria-hidden="true" />
                  Ganti cerita
                </button>
                <button
                  type="button"
                  onClick={onOpenLeft}
                  className="flex cursor-pointer items-center gap-1 rounded-full border border-white/12 bg-[#171717] px-2.5 py-1 text-[11px] font-medium text-[#FAFAFA] hover:bg-[#262626]"
                >
                  <PanelLeft className="h-3 w-3" aria-hidden="true" />
                  Alat
                </button>
                <button
                  type="button"
                  onClick={onOpenRight}
                  className="flex cursor-pointer items-center gap-1 rounded-full border border-white/12 bg-[#171717] px-2.5 py-1 text-[11px] font-medium text-[#FAFAFA] hover:bg-[#262626]"
                >
                  <PanelRight className="h-3 w-3" aria-hidden="true" />
                  Properti
                </button>
                <button
                  type="button"
                  onClick={onBackToWelcome}
                  className="flex cursor-pointer items-center gap-1 rounded-full border border-white/12 bg-[#171717] px-2.5 py-1 text-[11px] font-medium text-[#FAFAFA] hover:bg-[#262626]"
                >
                  <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                  Layar awal
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-3">
            <div className="font-ui-mono text-xs font-semibold text-[#FCBB00]">
              Langkah {tourIndex + 1} dari {TOUR_STEPS.length}
            </div>
            <h2 className="font-heading text-base font-semibold text-[#FAFAFA]">
              {currentTour.title}
            </h2>
            <p className="text-xs leading-relaxed text-white/65">
              {currentTour.body}
            </p>

            {/* Step Contextual Quick Action */}
            <div className="pt-0.5">
              {tourIndex === 0 && (
                <button
                  type="button"
                  onClick={onOpenLeft}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#00D294]/35 bg-[#00D294]/12 px-2.5 py-1.5 text-xs font-semibold text-[#00D294] hover:bg-[#00D294] hover:text-[#171717]"
                >
                  <PanelLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Buka laci alat
                </button>
              )}
              {tourIndex === 1 && (
                <button
                  type="button"
                  onClick={onOpenRight}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#00D294]/35 bg-[#00D294]/12 px-2.5 py-1.5 text-xs font-semibold text-[#00D294] hover:bg-[#00D294] hover:text-[#171717]"
                >
                  <PanelRight className="h-3.5 w-3.5" aria-hidden="true" />
                  Buka properti
                </button>
              )}
              {tourIndex === 2 && (
                <button
                  type="button"
                  onClick={onOpenReader}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#00D294]/35 bg-[#00D294]/12 px-2.5 py-1.5 text-xs font-semibold text-[#00D294] hover:bg-[#00D294] hover:text-[#171717]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  Buka Putar Cerita
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-white/11 pt-3">
              <button
                type="button"
                onClick={() => {
                  onSkipTour();
                  onChangeTab("saran");
                }}
                className="cursor-pointer text-xs font-medium text-white/60 hover:text-[#FAFAFA]"
              >
                Lewati
              </button>
              <div className="flex items-center gap-1.5">
                {tourIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => setTourIndex((i) => Math.max(0, i - 1))}
                    className="flex cursor-pointer items-center gap-0.5 rounded-lg border border-white/12 bg-[#171717] px-2.5 py-1 text-xs font-medium text-[#FAFAFA] hover:bg-[#262626]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Kembali
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (tourIndex < TOUR_STEPS.length - 1) {
                      setTourIndex((i) => i + 1);
                    } else {
                      onCompleteTour();
                      onChangeTab("saran");
                    }
                  }}
                  className="flex cursor-pointer items-center gap-0.5 rounded-lg bg-[#E5E5E5] px-3 py-1 text-xs font-semibold text-[#171717] hover:opacity-90"
                >
                  {tourIndex < TOUR_STEPS.length - 1 ? "Lanjut" : "Selesai"}
                  {tourIndex < TOUR_STEPS.length - 1 && (
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {hasConsented ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onCompleteTour();
                    onToggleOpen(false);
                  }}
                  className="cursor-pointer text-[11px] font-medium text-white/55 underline hover:text-[#FAFAFA]"
                >
                  Jangan tampilkan lagi
                </button>
              </div>
            ) : (
              <p className="text-[11px] leading-snug text-white/55">
                Panduan ini muncul lagi saat halaman dimuat ulang selama penyimpanan otomatis belum dicentang.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
