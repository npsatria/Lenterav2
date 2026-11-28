"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Feather,
  FileDown,
  Layers,
  Sparkles,
  Volume2,
} from "lucide-react";
import { FOLKLORE_IMAGES, FOLKLORE_STORIES } from "../data/ceritaRakyat";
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
  onSelectStoryTemplate?: (storyId: string) => void;
}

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

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Pilih atau tulis kisah",
    desc: "Mulai dari 13 pustaka Nusantara atau tulis cerita daerah sendiri dengan panduan tiga babak.",
    icon: Compass,
  },
  {
    step: "02",
    title: "Susun panel & dialog",
    desc: "Atur grid komik, pasang ilustrasi, tempel stiker adat, dan cek fakta numerasi di tiap adegan.",
    icon: Layers,
  },
  {
    step: "03",
    title: "Ekspor PDF 2× / Suara",
    desc: "Unduh lembar komik siap cetak ukuran A4 atau putar pembacaan cerita langsung di browser.",
    icon: FileDown,
  },
];

const FAQ_ITEMS = [
  {
    q: "Apakah siswa atau guru perlu membuat akun untuk berkarya?",
    a: "Tidak perlu login. Seluruh editor berjalan di browser dan draf otomatis tersimpan lokal setelah Anda mencentang izin simpan draf.",
  },
  {
    q: "Format hasil apa saja yang bisa diunduh dari LENTERA Studio?",
    a: "Anda dapat mengekspor halaman komik menjadi PNG resolusi 2×, dokumen PDF multi-halaman siap cetak (A4), serta berkas proyek JSON.",
  },
  {
    q: "Apa maksud 4 pilar misi di ruang kerja editor?",
    a: "Setiap komik diajak memenuhi unsur Literasi (judul & dialog bermakna), Numerasi (fakta hitung atau data wilayah), Budaya (aset Nusantara), dan kerapian Margin Aman.",
  },
  {
    q: "Bisakah menulis cerita rakyat daerah yang belum ada di daftar?",
    a: "Bisa. Gunakan tombol Tulis cerita daerah untuk menyusun naskah kustom beserta tokoh dan alur 3 babak yang langsung berubah menjadi kanvas komik.",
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
  onSelectStoryTemplate,
}: WelcomeScreenProps) {
  const resumeDialogRef = useRef<HTMLDialogElement>(null);
  const [dismissedDraftModal, setDismissedDraftModal] = useState(false);
  const [templateFilter, setTemplateFilter] = useState<
    "all" | "langka" | "klasik"
  >("all");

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

  const curatedStories = useMemo(() => {
    const filtered =
      templateFilter === "all"
        ? FOLKLORE_STORIES
        : FOLKLORE_STORIES.filter((s) => s.rarity === templateFilter);

    const withImageFirst = [...filtered].sort((a, b) => {
      const aHasImg = FOLKLORE_IMAGES.some((img) => img.storyId === a.id) ? 0 : 1;
      const bHasImg = FOLKLORE_IMAGES.some((img) => img.storyId === b.id) ? 0 : 1;
      return aHasImg - bHasImg;
    });

    return withImageFirst.slice(0, 6);
  }, [templateFilter]);

  function handleUseTemplate(storyId: string) {
    if (onSelectStoryTemplate) {
      onSelectStoryTemplate(storyId);
    } else {
      onOpenAtlas();
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-black text-[#FAFAFA]">
      {/* Sticky Frosted Header (Jakob's Law: 64px nav bar ala Pryzm) */}
      <header className="sticky top-0 z-30 border-b border-white/11 bg-[#171717]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-7">
            <LenteraLogo variant="lockup" tone="dark" size={30} />
            <nav
              aria-label="Navigasi halaman awal"
              className="hidden items-center gap-6 text-xs font-medium text-white/60 md:flex"
            >
              <a
                href="#pratinjau"
                className="transition-colors hover:text-[#FAFAFA]"
              >
                Pratinjau
              </a>
              <a
                href="#template-cerita"
                className="transition-colors hover:text-[#FAFAFA]"
              >
                Template
              </a>
              <a
                href="#tanya-jawab"
                className="transition-colors hover:text-[#FAFAFA]"
              >
                Tanya Jawab
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              aria-label="Pilih kombinasi Google Font komik"
              value={fontPreset}
              onChange={(e) => onChangeFont(e.target.value as FontPresetKey)}
              className="min-h-[40px] max-w-[170px] cursor-pointer rounded-full border border-white/15 bg-[#141414] px-3.5 text-xs font-medium text-[#FAFAFA] transition-colors hover:border-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5] sm:max-w-none"
            >
              {Object.entries(FONT_PRESETS).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onSkipToStudio}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#E5E5E5] px-4 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
            >
              <span>Buka studio</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Section 1 — Opsi A: Cinema Hero Pryzm (Karya visual di atas + Split Anchor bawah) */}
        <section className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-6xl flex-col justify-between gap-8 px-4 pt-6 pb-14 sm:px-6">
          {/* Showcase Komik */}
          <div className="overflow-hidden rounded-2xl border border-white/11 bg-[#141414] shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
            <div className="relative h-[330px] w-full sm:h-[400px] lg:h-[440px]">
              <FlexCarousel
                items={TIMUN_MAS_ITEMS}
                preset="liquid"
                cardHeight={0.56}
                radius={10}
                gap={16}
                fit="landscape"
                autoplay
                interval={4.5}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/11 bg-[#171717] px-4 py-2.5 text-xs text-white/60">
              <span className="font-medium text-[#FAFAFA]">
                Pratinjau Komik: Timun Mas
              </span>
              <span className="font-ui-mono text-[11px]">
                Geser atau klik panel untuk memperbesar
              </span>
            </div>
          </div>

          {/* Bottom Split Anchor (Kiri H1, Kanan Subtitle + 2 Pill CTA >= 48px) */}
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#141414] px-3.5 py-1.5 text-xs font-medium text-[#FAFAFA]">
                <Sparkles className="h-3.5 w-3.5 text-[#00D294]" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  {FOLKLORE_STORIES.length} cerita rakyat · 8 kisah langka Nusantara
                </span>
              </div>

              <h1
                style={{
                  fontSize: "clamp(2rem, 1.3rem + 2vw, 3.15rem)",
                  lineHeight: 1.08,
                }}
                className="font-heading font-semibold text-[#FAFAFA]"
              >
                Tulis ulang cerita rakyat jadi komik.
              </h1>
            </div>

            <div className="space-y-4">
              <p className="max-w-[48ch] text-sm leading-relaxed text-white/60 sm:text-base">
                Susun panel, balon dialog, dan fakta numerasi Nusantara di ruang
                kerja minimalis, lalu unduh PDF cetak atau dengarkan di browser.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenAtlas}
                  className="inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#E5E5E5] px-5 py-2.5 text-sm font-semibold text-[#171717] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
                >
                  <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Buka atlas cerita</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onOpenCustomWizard}
                  className="inline-flex min-h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/18 bg-[#141414] px-5 py-2.5 text-sm font-semibold text-[#FAFAFA] transition-colors hover:bg-[#262626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
                >
                  <Feather className="h-4 w-4 text-[#FCBB00]" strokeWidth={1.75} aria-hidden="true" />
                  <span>Tulis cerita daerah</span>
                </button>
              </div>

              {!hasConsented && (
                <label className="flex cursor-pointer items-start gap-2.5 text-xs text-white/60">
                  <input
                    type="checkbox"
                    checked={hasConsented}
                    onChange={(e) => onConsentChange(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#E5E5E5]"
                  />
                  <span className="leading-relaxed">
                    Simpan draf saya di browser ini tanpa login. Cukup centang sekali.
                  </span>
                </label>
              )}
            </div>
          </div>
        </section>

        {/* Section 2 — Studio Preview Frame (Adaptasi Pryzm Try the Studio) */}
        <section
          id="pratinjau"
          className="border-t border-white/11 px-4 py-20 sm:px-6 sm:py-24"
        >
          <div className="mx-auto max-w-6xl space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="font-ui-mono text-xs font-medium tracking-wider text-white/60 uppercase">
                  Alur Studio
                </p>
                <h2 className="font-heading text-2xl font-semibold text-[#FAFAFA] sm:text-3xl">
                  Dari naskah daerah ke komik cetak dalam tiga langkah.
                </h2>
              </div>
              <button
                type="button"
                onClick={onSkipToStudio}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-sm font-medium text-[#FAFAFA] transition-opacity hover:opacity-75"
              >
                <span>Masuk ke Studio</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/11 bg-[#141414]">
              <div className="flex items-center justify-between border-b border-white/11 bg-[#171717] px-5 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  <span className="font-ui-mono ml-2 text-xs text-white/60">
                    LENTERA Studio · Kanvas ISO A4
                  </span>
                </div>
                <span className="hidden items-center gap-1.5 text-xs font-medium text-[#00D294] sm:inline-flex">
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Pembaca suara aktif
                </span>
              </div>

              <div className="grid grid-cols-1 divide-y divide-white/11 md:grid-cols-3 md:divide-x md:divide-y-0">
                {WORKFLOW_STEPS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.step} className="space-y-3 p-6">
                      <div className="flex items-center justify-between">
                        <span className="font-ui-mono rounded-full bg-[#262626] px-2.5 py-1 text-[11px] font-medium text-[#FAFAFA]">
                          {item.step}
                        </span>
                        <Icon
                          className="h-4 w-4 text-white/60"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="font-heading text-lg font-semibold text-[#FAFAFA]">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-white/60">
                        {item.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3 — Galeri Template Cerita (Adaptasi Pryzm Remix Gallery) */}
        <section
          id="template-cerita"
          className="border-t border-white/11 px-4 py-20 sm:px-6 sm:py-24"
        >
          <div className="mx-auto max-w-6xl space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="font-ui-mono text-xs font-medium tracking-wider text-white/60 uppercase">
                  Pustaka Cerita
                </p>
                <h2 className="font-heading text-2xl font-semibold text-[#FAFAFA] sm:text-3xl">
                  Mulai dari template, bukan kanvas kosong.
                </h2>
              </div>

              {/* Filter Pill 3 Pilihan (Hick's Law) */}
              <div
                role="tablist"
                aria-label="Filter template cerita"
                className="inline-flex rounded-full bg-[#262626] p-1"
              >
                {(
                  [
                    ["all", "Semua"],
                    ["langka", "Kisah Langka"],
                    ["klasik", "Cerita Klasik"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={templateFilter === key}
                    onClick={() => setTemplateFilter(key)}
                    className={`min-h-[36px] cursor-pointer rounded-full px-4 text-xs font-medium transition-colors ${
                      templateFilter === key
                        ? "bg-[#E5E5E5] font-semibold text-[#171717]"
                        : "text-white/60 hover:text-[#FAFAFA]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {curatedStories.map((story) => {
                const thumb = FOLKLORE_IMAGES.find(
                  (img) => img.storyId === story.id
                );
                return (
                  <article
                    key={story.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-white/11 bg-[#141414] transition-colors hover:border-white/25"
                  >
                    <div className="relative h-44 w-full overflow-hidden border-b border-white/11 bg-[#171717]">
                      {thumb ? (
                        <img
                          src={thumb.src}
                          alt={thumb.label}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center gap-2 px-4 text-center text-xs text-white/60">
                          <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                          <span>Siap disusun di kanvas</span>
                        </div>
                      )}
                      <span
                        className={`font-ui-mono absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                          story.rarity === "langka"
                            ? "bg-[#FCBB00] text-[#171717]"
                            : "bg-[#171717]/85 text-[#FAFAFA] backdrop-blur-xs"
                        }`}
                      >
                        {story.rarity === "langka" ? "Langka" : "Klasik"}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-white/60">
                          {story.region}
                        </p>
                        <h3 className="font-heading text-lg font-semibold text-[#FAFAFA]">
                          {story.title}
                        </h3>
                        <p className="line-clamp-2 text-xs leading-relaxed text-white/60">
                          {story.summary}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleUseTemplate(story.id)}
                        className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#171717] px-4 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#E5E5E5] hover:text-[#171717]"
                      >
                        <span>Pakai template</span>
                        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={onOpenAtlas}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-white/18 bg-[#141414] px-6 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#262626]"
              >
                <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  Lihat seluruh {FOLKLORE_STORIES.length} cerita di Atlas Nusantara
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Section 4 — FAQ 2 Kolom Sticky & Pre-Footer CTA */}
        <section
          id="tanya-jawab"
          className="border-t border-white/11 px-4 py-20 sm:px-6 sm:py-24"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="space-y-3 lg:sticky lg:top-24 lg:self-start">
              <p className="font-ui-mono text-xs font-medium tracking-wider text-white/60 uppercase">
                Tanya Jawab
              </p>
              <h2 className="font-heading text-2xl font-semibold text-[#FAFAFA] sm:text-3xl">
                Pertanyaan umum, terjawab ringkas.
              </h2>
              <p className="text-sm leading-relaxed text-white/60">
                Berjalan penuh di peramban siswa maupun guru tanpa instalasi.
              </p>
            </div>

            <dl className="divide-y divide-white/11 border-y border-white/11">
              {FAQ_ITEMS.map((item) => (
                <div key={item.q} className="space-y-2 py-5">
                  <dt className="font-heading text-base font-semibold text-[#FAFAFA]">
                    {item.q}
                  </dt>
                  <dd className="text-sm leading-relaxed text-white/60">
                    {item.a}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Pre-Footer CTA */}
        <section className="border-t border-white/11 px-4 py-20 sm:px-6">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
            <h2 className="font-heading text-2xl font-semibold text-[#FAFAFA] sm:text-4xl">
              Komik daerah berikutnya siap dibuat.
            </h2>
            <p className="max-w-[50ch] text-sm text-white/60">
              Pilih kisah dari peta Nusantara atau langsung masuk ke kanvas studio.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenAtlas}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#E5E5E5] px-6 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90"
              >
                <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Buka atlas cerita</span>
              </button>
              <button
                type="button"
                onClick={onSkipToStudio}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-white/18 bg-[#141414] px-6 text-xs font-semibold text-[#FAFAFA] transition-colors hover:bg-[#262626]"
              >
                <span>Buka studio</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/11 bg-black px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-xs text-white/60">
          <span>LENTERA Studio · Literasi, Numerasi, Terampil Berkarya</span>
          <span className="font-ui-mono">Berjalan di browser · Tanpa login</span>
        </div>
      </footer>

      {/* Native <dialog> Popup for Returning User with Saved Draft */}
      <dialog
        ref={resumeDialogRef}
        aria-labelledby="resume-draft-title"
        onCancel={() => setDismissedDraftModal(true)}
        className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-white/15 bg-[#141414] p-6 text-[#FAFAFA] shadow-[0_20px_60px_rgba(0,0,0,0.75)]"
      >
        {savedDraftInfo && (
          <div className="space-y-4">
            <div>
              <h2
                id="resume-draft-title"
                className="font-heading text-xl font-semibold text-[#FAFAFA]"
              >
                Lanjutkan draf terakhir?
              </h2>
              <p className="measure-prose mt-1.5 text-sm leading-relaxed text-white/60">
                Ada draf <strong className="text-[#FAFAFA]">{savedDraftInfo.title}</strong> (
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
                className="min-h-[40px] cursor-pointer rounded-full border border-white/15 bg-[#171717] px-4 py-2 text-xs font-medium text-white/80 hover:bg-[#262626] hover:text-[#FAFAFA]"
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
                className="min-h-[40px] cursor-pointer rounded-full bg-[#E5E5E5] px-4 py-2 text-xs font-semibold text-[#171717] hover:opacity-90"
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
