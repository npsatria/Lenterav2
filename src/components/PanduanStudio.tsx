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

  function renderSmartSuggestion() {
    if (!nextIncomplete) {
      return (
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#1B4D3E]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Semua 4 pilar LENTERA terpenuhi.
          </div>
          <p className="text-xs leading-relaxed text-[#5C574F]">
            Komik ini sudah bisa diputar dengan suara atau diunduh ke PDF.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onOpenReader}
              className="flex items-center gap-1.5 rounded-sm bg-[#B83B24] px-3 py-1.5 text-xs font-bold text-[#FAF8F4] hover:bg-[#9B301C]"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              Putar cerita
            </button>
            <button
              type="button"
              onClick={onExportPdf}
              className="flex items-center gap-1.5 rounded-sm bg-[#1B4D3E] px-3 py-1.5 text-xs font-bold text-[#FAF8F4] hover:bg-[#153D31]"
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
          <div className="text-xs font-bold text-[#B83B24]">
            Berikutnya · Komik visual
          </div>
          <p className="text-xs leading-relaxed text-[#5C574F]">
            {nextIncomplete.detail}. Tambah halaman baru atau masukkan gambar lewat laci Alat.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onAddPage}
              className="flex items-center gap-1.5 rounded-sm bg-[#1B4D3E] px-3 py-1.5 text-xs font-bold text-[#FAF8F4] hover:bg-[#153D31]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Tambah halaman
            </button>
            <button
              type="button"
              onClick={onOpenLeft}
              className="flex items-center gap-1.5 rounded-sm border border-[#E5E0D8] bg-white px-3 py-1.5 text-xs font-semibold text-[#171717] hover:bg-[#F1ECE2]"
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
          <div className="text-xs font-bold text-[#B83B24]">
            Berikutnya · Literasi
          </div>
          <p className="text-xs leading-relaxed text-[#5C574F]">
            {nextIncomplete.detail}. Tambah satu balon dialog lagi agar percakapan tokoh lebih jelas.
          </p>
          <button
            type="button"
            onClick={() =>
              onInsertHelperBubble("speech", sampleDialog, "Dialog Tambahan")
            }
            className="flex items-center gap-1.5 rounded-sm bg-[#1B4D3E] px-3 py-1.5 text-xs font-bold text-[#FAF8F4] hover:bg-[#153D31]"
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
          <div className="text-xs font-bold text-[#B83B24]">
            Berikutnya · Numerasi
          </div>
          <p className="text-xs leading-relaxed text-[#5C574F]">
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
              className="flex items-center gap-1.5 rounded-sm bg-[#1B4D3E] px-3 py-1.5 text-xs font-bold text-[#FAF8F4] hover:bg-[#153D31]"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
              Tambah fakta numerasi
            </button>
            <button
              type="button"
              onClick={onOpenRight}
              className="flex items-center gap-1.5 rounded-sm border border-[#E5E0D8] bg-white px-3 py-1.5 text-xs font-semibold text-[#171717] hover:bg-[#F1ECE2]"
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
        <div className="text-xs font-bold text-[#B83B24]">
          Berikutnya · Terampil berkarya
        </div>
        <p className="text-xs leading-relaxed text-[#5C574F]">
          {nextIncomplete.detail}. Pasang satu stiker daerah atau pakai gaya balon yang berbeda.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onInsertHelperSticker}
            className="flex items-center gap-1.5 rounded-sm bg-[#1B4D3E] px-3 py-1.5 text-xs font-bold text-[#FAF8F4] hover:bg-[#153D31]"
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
            className="flex items-center gap-1.5 rounded-sm border border-[#E5E0D8] bg-white px-3 py-1.5 text-xs font-semibold text-[#171717] hover:bg-[#F1ECE2]"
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
        aria-label="Buka panduan LENTERA"
        className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-md border border-[#171717] bg-[#FAF8F4] px-3.5 py-2 text-xs font-bold text-[#171717] shadow-[4px_4px_0px_#171717] transition hover:bg-[#F1ECE2]"
      >
        <Sparkles className="h-4 w-4 text-[#B83B24]" aria-hidden="true" />
        <span>Panduan</span>
        <span className="rounded-xs bg-[#1B4D3E] px-1.5 py-0.5 font-mono-num text-[11px] font-bold text-[#FAF8F4]">
          {doneCount}/4
        </span>
      </button>
    );
  }

  const currentTour = TOUR_STEPS[tourIndex];

  return (
    <section
      aria-label="Panduan LENTERA Studio"
      className="fixed right-4 bottom-4 z-40 flex w-[min(92vw,22rem)] flex-col overflow-hidden rounded-md border border-[#171717] bg-[#FAF8F4] text-[#171717] shadow-[6px_6px_0px_#171717]"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E5E0D8] bg-[#F1ECE2] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#B83B24]" aria-hidden="true" />
          <span className="font-display text-sm font-bold">
            Panduan LENTERA
          </span>
          <span className="rounded-xs bg-[#1B4D3E]/12 px-1.5 py-0.5 font-mono-num text-[11px] font-bold text-[#1B4D3E]">
            {doneCount}/4
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseGuide}
          aria-label="Tutup panel panduan"
          className="rounded-sm p-1 text-[#5C574F] hover:bg-white hover:text-[#171717]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Mode Switch Tabs */}
      <div className="grid grid-cols-2 border-b border-[#E5E0D8] bg-[#FAF8F4] text-xs font-semibold">
        <button
          type="button"
          onClick={() => onChangeTab("saran")}
          className={`py-2 transition ${
            activeTab === "saran"
              ? "border-b-2 border-[#1B4D3E] text-[#1B4D3E]"
              : "text-[#5C574F] hover:text-[#171717]"
          }`}
        >
          Saran
        </button>
        <button
          type="button"
          onClick={() => onChangeTab("tour")}
          className={`py-2 transition ${
            activeTab === "tour"
              ? "border-b-2 border-[#1B4D3E] text-[#1B4D3E]"
              : "text-[#5C574F] hover:text-[#171717]"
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

            <div className="border-t border-[#E5E0D8] pt-3">
              <div className="mb-2 text-[11px] font-semibold text-[#5C574F]">
                Pintasan
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={onOpenAtlas}
                  className="flex items-center gap-1 rounded-sm border border-[#E5E0D8] bg-white px-2 py-1 text-[11px] font-semibold text-[#171717] hover:bg-[#F1ECE2]"
                >
                  <Compass className="h-3 w-3 text-[#1B4D3E]" aria-hidden="true" />
                  Ganti cerita
                </button>
                <button
                  type="button"
                  onClick={onOpenLeft}
                  className="flex items-center gap-1 rounded-sm border border-[#E5E0D8] bg-white px-2 py-1 text-[11px] font-semibold text-[#171717] hover:bg-[#F1ECE2]"
                >
                  <PanelLeft className="h-3 w-3" aria-hidden="true" />
                  Alat
                </button>
                <button
                  type="button"
                  onClick={onOpenRight}
                  className="flex items-center gap-1 rounded-sm border border-[#E5E0D8] bg-white px-2 py-1 text-[11px] font-semibold text-[#171717] hover:bg-[#F1ECE2]"
                >
                  <PanelRight className="h-3 w-3" aria-hidden="true" />
                  Properti
                </button>
                <button
                  type="button"
                  onClick={onBackToWelcome}
                  className="flex items-center gap-1 rounded-sm border border-[#E5E0D8] bg-white px-2 py-1 text-[11px] font-semibold text-[#171717] hover:bg-[#F1ECE2]"
                >
                  <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                  Layar awal
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-3">
            <div className="text-xs font-bold text-[#B83B24]">
              Langkah {tourIndex + 1} dari {TOUR_STEPS.length}
            </div>
            <h2 className="font-display text-base font-bold text-[#171717]">
              {currentTour.title}
            </h2>
            <p className="font-subtitle text-xs leading-relaxed text-[#5C574F]">
              {currentTour.body}
            </p>

            {/* Step Contextual Quick Action */}
            <div className="pt-0.5">
              {tourIndex === 0 && (
                <button
                  type="button"
                  onClick={onOpenLeft}
                  className="flex items-center gap-1.5 rounded-sm border border-[#1B4D3E]/40 bg-[#1B4D3E]/8 px-2.5 py-1.5 text-xs font-semibold text-[#1B4D3E] hover:bg-[#1B4D3E] hover:text-[#FAF8F4]"
                >
                  <PanelLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Buka laci alat
                </button>
              )}
              {tourIndex === 1 && (
                <button
                  type="button"
                  onClick={onOpenRight}
                  className="flex items-center gap-1.5 rounded-sm border border-[#1B4D3E]/40 bg-[#1B4D3E]/8 px-2.5 py-1.5 text-xs font-semibold text-[#1B4D3E] hover:bg-[#1B4D3E] hover:text-[#FAF8F4]"
                >
                  <PanelRight className="h-3.5 w-3.5" aria-hidden="true" />
                  Buka properti
                </button>
              )}
              {tourIndex === 2 && (
                <button
                  type="button"
                  onClick={onOpenReader}
                  className="flex items-center gap-1.5 rounded-sm border border-[#B83B24]/40 bg-[#B83B24]/10 px-2.5 py-1.5 text-xs font-semibold text-[#B83B24] hover:bg-[#B83B24] hover:text-[#FAF8F4]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  Buka Putar Cerita
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[#E5E0D8] pt-3">
              <button
                type="button"
                onClick={() => {
                  onSkipTour();
                  onChangeTab("saran");
                }}
                className="text-xs font-semibold text-[#5C574F] hover:text-[#171717]"
              >
                Lewati
              </button>
              <div className="flex items-center gap-1.5">
                {tourIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => setTourIndex((i) => Math.max(0, i - 1))}
                    className="flex items-center gap-0.5 rounded-sm border border-[#E5E0D8] bg-white px-2.5 py-1 text-xs font-semibold text-[#171717] hover:bg-[#F1ECE2]"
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
                  className="flex items-center gap-0.5 rounded-sm bg-[#1B4D3E] px-3 py-1 text-xs font-bold text-[#FAF8F4] hover:bg-[#153D31]"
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
                  className="text-[11px] font-medium text-[#5C574F] underline hover:text-[#171717]"
                >
                  Jangan tampilkan lagi
                </button>
              </div>
            ) : (
              <p className="text-[11px] leading-snug text-[#5C574F]">
                Panduan ini muncul lagi saat halaman dimuat ulang selama penyimpanan otomatis belum dicentang.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
