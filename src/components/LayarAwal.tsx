"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Feather,
  FileDown,
  Flame,
  Layers,
  RefreshCw,
  Sparkles,
  Volume2,
} from "lucide-react";
import { FOLKLORE_IMAGES, FOLKLORE_STORIES } from "../data/ceritaRakyat";
import FlexCarousel, { type FlexCarouselItem } from "./FlexCarousel";

interface WelcomeScreenProps {
  fontPreset?: string;
  onChangeFont?: (key: never) => void;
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

const NAV_ITEMS = [
  { id: "pratinjau", label: "Pratinjau" },
  { id: "template-cerita", label: "Template" },
  { id: "tanya-jawab", label: "Tanya Jawab" },
] as const;

type NavSectionId = (typeof NAV_ITEMS)[number]["id"];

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

function StoryCardImage({ src, alt }: { src: string; alt: string }) {
  const [retryCount, setRetryCount] = useState(0);
  const [failed, setFailed] = useState(false);

  const effectiveSrc = retryCount > 0 ? `${src}?r=${retryCount}` : src;

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#171717] px-4 text-center text-xs text-white/60">
        <BookOpen className="h-4 w-4 text-white/50" strokeWidth={1.75} aria-hidden="true" />
        <button
          type="button"
          onClick={() => {
            setFailed(false);
            setRetryCount((c) => c + 1);
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-[#FAFAFA] transition-colors hover:bg-white/[0.14]"
        >
          <RefreshCw className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
          <span>Muat ulang gambar</span>
        </button>
      </div>
    );
  }

  return (
    <img
      key={effectiveSrc}
      src={effectiveSrc}
      alt={alt}
      loading="eager"
      decoding="async"
      onError={() => {
        if (retryCount < 1) {
          setRetryCount((c) => c + 1);
        } else {
          setFailed(true);
        }
      }}
      className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
    />
  );
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function WelcomeScreen({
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
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Partial<Record<NavSectionId, HTMLAnchorElement | null>>>({});
  const scrollAnimRef = useRef<number | null>(null);

  const [dismissedDraftModal, setDismissedDraftModal] = useState(false);
  const [templateFilter, setTemplateFilter] = useState<
    "all" | "langka" | "klasik"
  >("all");
  const [activeSection, setActiveSection] = useState<NavSectionId | null>(null);
  const [hoveredSection, setHoveredSection] = useState<NavSectionId | null>(null);
  const [pillStyle, setPillStyle] = useState<{
    left: number;
    width: number;
    visible: boolean;
  }>({ left: 0, width: 0, visible: false });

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

  // Pantau seksi aktif saat scroll agar indikator pill navbar ikut berpindah halus
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 260) {
          setActiveSection(null);
          return;
        }
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveSection(visible[0].target.id as NavSectionId);
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0.15, 0.4, 0.7],
      }
    );

    sections.forEach((sec) => observer.observe(sec));

    const handleScrollTop = () => {
      if (window.scrollY < 260) {
        setActiveSection(null);
      }
    };
    window.addEventListener("scroll", handleScrollTop, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScrollTop);
    };
  }, []);

  const syncPillPosition = useCallback((targetId: NavSectionId | null) => {
    const navEl = navRef.current;
    if (!targetId || !navEl) {
      setPillStyle((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const linkEl = linkRefs.current[targetId];
    if (!linkEl) return;

    const navRect = navEl.getBoundingClientRect();
    const linkRect = linkEl.getBoundingClientRect();
    setPillStyle({
      left: linkRect.left - navRect.left,
      width: linkRect.width,
      visible: true,
    });
  }, []);

  useEffect(() => {
    const targetId = hoveredSection ?? activeSection;
    const raf = requestAnimationFrame(() => syncPillPosition(targetId));
    return () => cancelAnimationFrame(raf);
  }, [activeSection, hoveredSection, syncPillPosition]);

  useEffect(() => {
    const onResize = () => syncPillPosition(hoveredSection ?? activeSection);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeSection, hoveredSection, syncPillPosition]);

  useEffect(() => {
    return () => {
      if (scrollAnimRef.current !== null) {
        cancelAnimationFrame(scrollAnimRef.current);
      }
    };
  }, []);

  function smoothScrollToY(targetY: number) {
    if (scrollAnimRef.current !== null) {
      cancelAnimationFrame(scrollAnimRef.current);
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo({ top: targetY, behavior: "auto" });
      return;
    }

    const startY = window.scrollY;
    const diff = targetY - startY;
    if (Math.abs(diff) < 2) return;

    const duration = 560;
    const startTime = performance.now();

    function step(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      window.scrollTo(0, startY + diff * easeInOutCubic(progress));
      if (progress < 1) {
        scrollAnimRef.current = requestAnimationFrame(step);
      } else {
        scrollAnimRef.current = null;
      }
    }

    scrollAnimRef.current = requestAnimationFrame(step);
  }

  function handleNavClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    id: NavSectionId
  ) {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    setActiveSection(id);
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 72);
    smoothScrollToY(top);
    window.history.replaceState(null, "", `#${id}`);
  }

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
      {/* Header Kaca Redup dengan Sliding Pill Nav Halus */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.07] bg-gradient-to-b from-black/85 via-black/55 to-black/25 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => {
                setActiveSection(null);
                smoothScrollToY(0);
              }}
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-lg py-1 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 bg-white/[0.08]">
                <Flame
                  className="h-4 w-4 text-[#FCBB00]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </span>
              <span className="font-heading text-[15px] font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                LENTERA
              </span>
            </button>

            <nav
              ref={navRef}
              aria-label="Navigasi halaman awal"
              onMouseLeave={() => setHoveredSection(null)}
              className="relative hidden items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1 md:flex"
            >
              <span
                aria-hidden="true"
                style={{
                  transform: `translateX(${pillStyle.left}px)`,
                  width: `${pillStyle.width}px`,
                  opacity: pillStyle.visible ? 1 : 0,
                }}
                className="pointer-events-none absolute inset-y-1 left-0 rounded-full bg-white/[0.12] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
              {NAV_ITEMS.map((item) => {
                const isActive = (hoveredSection ?? activeSection) === item.id;
                return (
                  <a
                    key={item.id}
                    ref={(el) => {
                      linkRefs.current[item.id] = el;
                    }}
                    href={`#${item.id}`}
                    onMouseEnter={() => setHoveredSection(item.id)}
                    onFocus={() => setHoveredSection(item.id)}
                    onBlur={() => setHoveredSection(null)}
                    onClick={(e) => handleNavClick(e, item.id)}
                    className={`relative z-10 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5] ${
                      isActive ? "text-[#FAFAFA]" : "text-white/60 hover:text-[#FAFAFA]"
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSkipToStudio}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-white/18 bg-white/[0.12] px-3 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-white/[0.20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
            >
              <span>Buka studio</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Section 1 — Welcome Screen Full-Bleed 100svh (60-30-10 & Visual Scanning Funnel) */}
        <section className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-black pt-16">
          {/* 60% Dominan: Stage Karya Komik Melayang Langsung di Ruang Hitam */}
          <div className="relative h-[44svh] min-h-[300px] w-full flex-1 sm:h-[54svh] lg:absolute lg:inset-x-0 lg:top-16 lg:bottom-[210px] lg:h-auto">
            <FlexCarousel
              items={TIMUN_MAS_ITEMS}
              preset="liquid"
              cardHeight={0.72}
              radius={12}
              gap={20}
              fit="landscape"
              captions={false}
              autoplay
              interval={4.5}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/70 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black via-black/60 to-transparent"
            />
          </div>

          {/* 30% Scrim + 10% Fokus Puncak (H1 #FAFAFA + 1 CTA Solid #E5E5E5) */}
          <div className="relative z-20 w-full bg-gradient-to-t from-black via-black/95 to-transparent pt-8 pb-10 sm:pt-12 sm:pb-14">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
              <div className="mb-4 flex items-center justify-between gap-3 text-[11px] text-white/45">
                <span className="font-ui-mono">
                  Pratinjau: Timun Mas · Jawa Tengah
                </span>
                <span className="hidden sm:inline">
                  Geser atau klik panel untuk memperbesar
                </span>
              </div>

              <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
                {/* Fokus #1: Announcement Pill Tenang + H1 48px */}
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-white/11 bg-[#141414]/80 px-3 py-1 text-xs font-medium text-white/65 backdrop-blur-sm">
                    <Sparkles
                      className="h-3.5 w-3.5 text-white/60"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>
                      {FOLKLORE_STORIES.length} cerita rakyat · 8 kisah langka Nusantara
                    </span>
                  </div>

                  <h1 className="font-heading max-w-[16ch] text-[2.25rem] leading-[1.05] font-semibold tracking-[-0.02em] text-[#FAFAFA] sm:text-[3rem]">
                    Tulis ulang cerita rakyat jadi komik.
                  </h1>
                </div>

                {/* Fokus #2: Subjudul 2-Baris + 1 CTA Primer (#E5E5E5) + 1 CTA Sekunder Kaca */}
                <div className="space-y-4">
                  <p className="max-w-[36ch] text-sm leading-relaxed font-normal text-white/60">
                    Susun panel, dialog, dan fakta numerasi Nusantara, lalu unduh
                    PDF cetak atau dengarkan di browser.
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={onOpenAtlas}
                      className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#E5E5E5] px-5 text-[13px] font-semibold text-[#171717] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
                    >
                      <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>Buka atlas cerita</span>
                      <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={onOpenCustomWizard}
                      className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.06] px-4 text-[13px] font-medium text-[#FAFAFA] backdrop-blur-xs transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
                    >
                      <Feather
                        className="h-4 w-4 text-white/75"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>Tulis cerita daerah</span>
                    </button>
                  </div>

                  {!hasConsented && (
                    <label className="flex cursor-pointer items-start gap-2 text-[11px] text-white/45 transition-colors hover:text-white/65">
                      <input
                        type="checkbox"
                        checked={hasConsented}
                        onChange={(e) => onConsentChange(e.target.checked)}
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 cursor-pointer accent-[#E5E5E5]"
                      />
                      <span className="leading-relaxed">
                        Simpan draf saya di browser ini tanpa login. Cukup centang sekali.
                      </span>
                    </label>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2 — Studio Preview Frame */}
        <section
          id="pratinjau"
          className="scroll-mt-20 border-t border-white/11 px-4 py-20 sm:px-6 sm:py-24"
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
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-sm font-medium text-white/80 transition-colors hover:text-[#FAFAFA]"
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
                <span className="hidden items-center gap-1.5 text-xs font-medium text-white/70 sm:inline-flex">
                  <Volume2 className="h-3.5 w-3.5 text-[#00D294]" strokeWidth={1.75} aria-hidden="true" />
                  Pembaca suara aktif
                </span>
              </div>

              <div className="grid grid-cols-1 divide-y divide-white/11 md:grid-cols-3 md:divide-x md:divide-y-0">
                {WORKFLOW_STEPS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.step} className="space-y-3 p-6">
                      <div className="flex items-center justify-between">
                        <span className="font-ui-mono rounded-md bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-white/70">
                          {item.step}
                        </span>
                        <Icon
                          className="h-4 w-4 text-white/55"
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

        {/* Section 3 — Galeri Template Cerita (Pustaka Cerita) */}
        <section
          id="template-cerita"
          className="scroll-mt-20 border-t border-white/11 px-4 py-20 sm:px-6 sm:py-24"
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

              <div
                role="tablist"
                aria-label="Filter template cerita"
                className="inline-flex rounded-full border border-white/11 bg-[#171717] p-1"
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
                    className={`min-h-[34px] cursor-pointer rounded-full px-4 text-xs font-medium transition-colors ${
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
                    key={`${templateFilter}-${story.id}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-white/11 bg-[#141414] transition-colors hover:border-white/25"
                  >
                    <div className="relative h-44 w-full overflow-hidden border-b border-white/11 bg-[#171717]">
                      {thumb ? (
                        <StoryCardImage src={thumb.src} alt={thumb.label} />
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
                            : "bg-black/75 text-[#FAFAFA] backdrop-blur-xs"
                        }`}
                      >
                        {story.rarity === "langka" ? "Langka" : "Klasik"}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-white/55">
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
                        className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-4 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-[#E5E5E5] hover:font-semibold hover:text-[#171717]"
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
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-white/[0.05] px-5 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-white/[0.12]"
              >
                <Compass className="h-4 w-4 text-white/75" strokeWidth={1.75} aria-hidden="true" />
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
          className="scroll-mt-20 border-t border-white/11 px-4 py-20 sm:px-6 sm:py-24"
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
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[#E5E5E5] px-5 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90"
              >
                <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Buka atlas cerita</span>
              </button>
              <button
                type="button"
                onClick={onSkipToStudio}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-white/[0.06] px-5 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-white/[0.12]"
              >
                <span>Buka studio</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer: White Space Kosong */}
      <footer aria-hidden="true" className="h-28 bg-black sm:h-36" />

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
                className="min-h-[40px] cursor-pointer rounded-lg border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white/80 hover:bg-white/[0.12] hover:text-[#FAFAFA]"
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
                className="min-h-[40px] cursor-pointer rounded-lg bg-[#E5E5E5] px-4 py-2 text-xs font-semibold text-[#171717] hover:opacity-90"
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
