"use client";

import React, { useEffect, useRef, useState } from "react";
import { Compass, Feather } from "lucide-react";
import { FONT_PRESETS, type FontPresetKey } from "../lib/pilihanFont";
import FlexCarousel, { type FlexCarouselItem } from "./FlexCarousel";
import { LenteraLogo } from "./LogoLentera";

interface WelcomeScreenProps {
  fontPreset: FontPresetKey;
  onChangeFont: (key: FontPresetKey) => void;
  hasConsented: boolean;
  onConsentChange: (checked: boolean) => void;
  savedDraftInfo: { title: string; storyId: string; pageCount: number } | null;
  onResumeDraft: () => void;
  onDiscardDraft: () => void;
  onOpenAtlas: () => void;
  onOpenCustomWizard: () => void;
  onSkipToStudio: () => void;
}

const PANEL =
  "relative overflow-hidden rounded-md border-[3px] border-[#171717] bg-[#FFFDF8]";

const TIMUN_MAS_ITEMS: FlexCarouselItem[] = [
  {
    src: "/assets/folklore/timun-1.webp",
    alt: "Mbok Sirni berdoa di kebun agar dikaruniai seorang anak",
    title: "Doa Mbok Sirni",
    subtitle: "Awal mula Timun Mas · Jawa Tengah",
  },
  {
    src: "/assets/folklore/timun-2.webp",
    alt: "Timun emas raksasa bersinar terbelah dan melahirkan bayi perempuan",
    title: "Lahir dari Timun",
    subtitle: "Hadiah mentimun emas yang dijaga",
  },
  {
    src: "/assets/folklore/timun-3.webp",
    alt: "Timun Mas berlari sambil menebar biji mentimun, Buto Ijo sibuk melahap mentimun di kebun",
    title: "Empat Pusaka Timun Mas",
    subtitle: "Ibu memberi Timun Mas empat bekal.",
  },
  {
    src: "/assets/folklore/timun-4.webp",
    alt: "Timun Mas melempar jarum, Buto Ijo terjepit di hutan bambu berduri",
    title: "Hutan Bambu",
    subtitle: "Hutan bambu, tahan dia!",
  },
  {
    src: "/assets/folklore/timun-5.webp",
    alt: "Timun Mas menebar garam di pantai, Buto Ijo tenggelam di lautan",
    title: "Lautan Garam",
    subtitle: "Garam, jadilah lautan!",
  },
  {
    src: "/assets/folklore/timun-6.webp",
    alt: "Buto Ijo tenggelam di lautan lumpur mendidih setelah terasi dilempar",
    title: "Lumpur Terasi",
    subtitle: "Pusaka terakhir melumpuhkan Buto Ijo",
  },
];

export function WelcomeScreen({
  fontPreset,
  onChangeFont,
  hasConsented,
  onConsentChange,
  savedDraftInfo,
  onResumeDraft,
  onDiscardDraft,
  onOpenAtlas,
  onOpenCustomWizard,
  onSkipToStudio,
}: WelcomeScreenProps) {
  const resumeDialogRef = useRef<HTMLDialogElement>(null);
  const [dismissedDraftModal, setDismissedDraftModal] = useState(false);

  const showDraftDialog = Boolean(
    savedDraftInfo && hasConsented && !dismissedDraftModal
  );

  useEffect(() => {
    const dialog = resumeDialogRef.current;
    if (!dialog) return;
    if (showDraftDialog && !dialog.open) {
      dialog.showModal();
    } else if (!showDraftDialog && dialog.open) {
      dialog.close();
    }
  }, [showDraftDialog]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4] text-[#171717]">
      {/* Masthead Header */}
      <header className="border-b border-[#E5E0D8] bg-[#FAF8F4]">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <LenteraLogo variant="lockup" size={34} />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <label className="flex items-center gap-2 text-xs text-[#5C574F]">
              <span>Font:</span>
              <select
                aria-label="Pilih kombinasi Google Font"
                value={fontPreset}
                onChange={(e) => onChangeFont(e.target.value as FontPresetKey)}
                className="min-block-size-[2.5rem] cursor-pointer rounded-sm border border-[#D4CCC0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
              >
                {Object.entries(FONT_PRESETS).map(([key, val]) => (
                  <option key={key} value={key}>
                    {val.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={onSkipToStudio}
              className="min-block-size-[2.5rem] cursor-pointer rounded-sm border border-[#D4CCC0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#171717] transition-colors hover:border-[#171717] hover:bg-[#F1ECE2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
            >
              Buka studio
            </button>
          </div>
        </div>
      </header>

      {/* Hero: satu halaman komik. Panel teks lebih dulu di DOM agar h1 dan aksi terbaca duluan. */}
      <main className="flex flex-1 items-center px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-3.5 sm:grid-cols-2 lg:max-w-[min(80rem,max(60rem,calc((100dvh-9rem)*1.7)))] lg:grid-cols-[1fr_1fr_0.9fr]">
          <section
            className={`${PANEL} flex flex-col justify-between gap-6 p-5 sm:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:p-6`}
          >
            <div className="my-auto space-y-5">
              <h1
                style={{
                  fontSize: "clamp(2rem, 1.35rem + 1.6vw, 3.25rem)",
                  lineHeight: 1.08,
                }}
                className="font-display font-bold tracking-tight text-[#171717]"
              >
                Tulis ulang cerita rakyat jadi komik.
              </h1>

              <p className="font-subtitle max-w-[46ch] text-[1.0625rem] leading-relaxed text-[#5C574F]">
                Ada 13 cerita, 8 di antaranya jarang muncul di buku pelajaran.
                Atur panel dan dialognya, lalu unduh jadi PDF atau dengarkan di
                browser.
              </p>

              <div className="flex flex-col items-stretch gap-3">
                <button
                  type="button"
                  onClick={onOpenAtlas}
                  className="inline-flex min-block-size-[3rem] cursor-pointer items-center justify-center gap-2 rounded-sm border-2 border-[#171717] bg-[#1B4D3E] px-5 py-2.5 text-sm font-bold text-[#FAF8F4] transition-colors hover:bg-[#153D31] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>Buka atlas cerita</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenCustomWizard}
                  className="inline-flex min-block-size-[3rem] cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#171717] bg-white px-4 py-2.5 text-sm font-semibold text-[#171717] transition-colors hover:bg-[#F1ECE2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
                >
                  <Feather className="h-4 w-4 text-[#B83B24]" aria-hidden="true" />
                  <span>Tulis cerita daerah</span>
                </button>
              </div>

              {!hasConsented && (
                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#5C574F]">
                  <input
                    type="checkbox"
                    checked={hasConsented}
                    onChange={(e) => onConsentChange(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#1B4D3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
                  />
                  <span className="measure-prose leading-relaxed">
                    Simpan draf saya di browser ini tanpa login. Cukup centang
                    sekali.
                  </span>
                </label>
              )}
            </div>

            <p className="text-xs text-[#5C574F]">
              LENTERA: Literasi, Numerasi, Terampil Berkarya
            </p>
          </section>

          <div
            className={`${PANEL} flex flex-col sm:col-span-2 lg:col-span-2 lg:col-start-1 lg:row-span-2 lg:row-start-1`}
          >
            <div className="relative h-[360px] w-full flex-1 sm:h-[420px] lg:min-h-[480px]">
              <FlexCarousel
                items={TIMUN_MAS_ITEMS}
                preset="liquid"
                cardHeight={0.56}
                radius={8}
                gap={16}
                fit="landscape"
                autoplay
                interval={4.5}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t-[2.5px] border-[#171717] bg-[#FFFDF8] px-3.5 py-2 text-xs text-[#5C574F]">
              <span className="font-bold text-[#171717]">
                Pratinjau Komik: Timun Mas
              </span>
              <span>Geser, gulir, atau klik panel untuk memperbesar</span>
            </div>
          </div>
        </div>
      </main>

      {/* Native <dialog> Popup for Returning User with Saved Draft */}
      <dialog
        ref={resumeDialogRef}
        aria-labelledby="resume-draft-title"
        onCancel={() => setDismissedDraftModal(true)}
        className="m-auto w-[min(92vw,28rem)] rounded-md border border-[#171717] bg-[#FAF8F4] p-6 text-[#171717] shadow-[8px_8px_0px_#171717]"
      >
        {savedDraftInfo && (
          <div className="space-y-4">
            <div>
              <h2
                id="resume-draft-title"
                className="font-display text-xl font-bold text-[#171717]"
              >
                Lanjutkan draf terakhir?
              </h2>
              <p className="measure-prose mt-1.5 text-sm leading-relaxed text-[#5C574F]">
                Ada draf <strong>{savedDraftInfo.title}</strong> (
                {savedDraftInfo.pageCount} halaman) di browser ini. Mau lanjut
                mengedit atau mulai cerita baru?
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDismissedDraftModal(true);
                  onDiscardDraft();
                }}
                className="min-block-size-[2.5rem] cursor-pointer rounded-sm border border-[#E5E0D8] bg-white px-4 py-2 text-xs font-semibold text-[#5C574F] hover:bg-[#F1ECE2] hover:text-[#171717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
              >
                Mulai cerita baru
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  setDismissedDraftModal(true);
                  onResumeDraft();
                }}
                className="min-block-size-[2.5rem] cursor-pointer rounded-sm bg-[#1B4D3E] px-4 py-2 text-xs font-bold text-[#FAF8F4] hover:bg-[#153D31] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
              >
                Lanjutkan draf
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
