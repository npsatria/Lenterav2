"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Feather,
  Layers,
  MapPin,
  Maximize2,
  Minimize2,
  Sparkles,
  X,
} from "lucide-react";
import {
  FOLKLORE_STORIES,
  type FolkloreStory,
  type NumerasiChallenge,
  type NusantaraIsland,
} from "../data/ceritaRakyat";
import { BACAAN } from "../data/bacaan";
import type { CustomStoryInput } from "../lib/pengelolaState";
import { PANEL_LAYOUT_META } from "../lib/hitunganKanvas";
import type { ImageLayer } from "../types/tipeStudio";
import { NusantaraMap, REGION_LABELS } from "./PetaNusantara";

interface NusantaraAtlasModalProps {
  open: boolean;
  initialMode?: "atlas" | "custom";
  onClose: () => void;
  activeStoryId: string;
  onSelectStory: (storyId: string) => void;
  onCreateCustomStory: (input: CustomStoryInput) => void;
}

interface TemplateInfo {
  cover?: string;
  images: string[];
  pages: { title: string; layout: string; panels: number }[];
}

const MODAL_TABS = [
  { id: "atlas", label: "Peta cerita" },
  { id: "custom", label: "Tulis cerita daerah" },
] as const;

type ModalMode = (typeof MODAL_TABS)[number]["id"];

const ACT_LABELS = ["Awal", "Konflik", "Akhir"];

const NUMBER_UNIT_PATTERN =
  /(\b\d+(?:[.,]\d+)?(?:\s?(?:halaman|pusaka|menit|detik|tahun|pulau|orang|candi|babak|panel|km²|km|ha|cm|px|jam|hari|kali|ekor|buah|%|m|×)(?![A-Za-z]))?)/gi;

function renderFormattedNumbers(text: string): React.ReactNode {
  const parts = text.split(NUMBER_UNIT_PATTERN);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (/^\d/.test(part)) {
      return (
        <span
          key={idx}
          className="font-ui-mono mx-0.5 inline-block rounded-md border border-white/12 bg-white/[0.08] px-1.5 py-0.5 text-[11px] font-semibold text-[#FAFAFA] tabular-nums"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function buildTemplateInfo(story: FolkloreStory): TemplateInfo {
  const pages = story.buildStarterDoc().pages ?? [];
  const images = pages.flatMap((p) =>
    p.layers
      .filter((l): l is ImageLayer => l.type === "image")
      .sort((x, y) => x.y - y.y || x.x - y.x)
      .map((l) => l.src)
  );
  return {
    cover: images[0],
    images,
    pages: pages.map((p) => ({
      title: p.title,
      layout: PANEL_LAYOUT_META.find((m) => m.id === p.layoutId)?.label ?? p.layoutId,
      panels: p.panels.length,
    })),
  };
}

function SpotlightCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 0, y: 0, opacity: 0 });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      opacity: 1,
    });
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setSpot((prev) => ({ ...prev, opacity: 0 }))}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        style={{
          opacity: spot.opacity,
          background: `radial-gradient(280px circle at ${spot.x}px ${spot.y}px, rgba(255, 255, 255, 0.06), transparent 65%)`,
        }}
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
      />
      {children}
    </div>
  );
}

function Magnet({
  children,
  strength = 0.2,
  maxOffset = 4,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  maxOffset?: number;
  className?: string;
}) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({
      x: Math.max(-maxOffset, Math.min(maxOffset, dx)),
      y: Math.max(-maxOffset, Math.min(maxOffset, dy)),
    });
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
      style={{
        transform: `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0)`,
      }}
      className={`inline-block transition-transform duration-300 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

function NumerasiPreviewCard({ challenge }: { challenge: NumerasiChallenge }) {
  const [picked, setPicked] = useState<number | null>(null);
  const isCorrect = picked === challenge.answerIndex;

  return (
    <SpotlightCard className="rounded-xl border border-white/11 bg-[#171717]/80 p-4">
      <div className="relative z-20 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-heading text-xs font-semibold text-[#FAFAFA]">
            Latihan hitungan cerita
          </h3>
          <span className="font-ui-mono rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-0.5 text-[10px] text-[#00D294]">
            Pilih jawaban
          </span>
        </div>
        <p className="text-xs leading-relaxed text-white/80">
          {renderFormattedNumbers(challenge.question)}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {challenge.options.map((opt, idx) => {
            const active = picked === idx;
            const correctOption = idx === challenge.answerIndex;
            let btnClass =
              "border-white/12 bg-[#0D0D0D] text-white/75 hover:border-white/25 hover:text-[#FAFAFA]";
            if (picked !== null) {
              if (correctOption) {
                btnClass = "border-[#00D294]/60 bg-[#00D294]/15 text-[#00D294]";
              } else if (active) {
                btnClass = "border-[#FF6568]/60 bg-[#FF6568]/15 text-[#FF6568]";
              }
            }
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setPicked(idx)}
                className={`min-h-[34px] cursor-pointer rounded-lg border px-3 py-1.5 text-left text-xs font-medium transition-colors ${btnClass}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <p
            className={`text-xs leading-relaxed ${
              isCorrect ? "text-[#00D294]" : "text-[#FCBB00]"
            }`}
          >
            {isCorrect ? "Tepat. " : "Coba lagi. "}
            {challenge.explanation}
          </p>
        )}
      </div>
    </SpotlightCard>
  );
}

export function NusantaraAtlasModal({
  open,
  initialMode = "atlas",
  onClose,
  activeStoryId,
  onSelectStory,
  onCreateCustomStory,
}: NusantaraAtlasModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const tabListRef = useRef<HTMLDivElement>(null);
  const tabBtnRefs = useRef<Partial<Record<ModalMode, HTMLButtonElement | null>>>({});

  const [mode, setMode] = useState<ModalMode>(initialMode);
  const [islandFilter, setIslandFilter] = useState<NusantaraIsland | "all">("all");
  const [mapExpanded, setMapExpanded] = useState(false);
  const [previewId, setPreviewId] = useState<string>(activeStoryId);
  const [tabPill, setTabPill] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const templates = useMemo(
    () =>
      Object.fromEntries(FOLKLORE_STORIES.map((s) => [s.id, buildTemplateInfo(s)])) as Record<
        string,
        TemplateInfo
      >,
    []
  );

  const [customForm, setCustomForm] = useState<CustomStoryInput>({
    title: "",
    region: "",
    oralSource: "",
    summary: "",
    moral: "",
    numerasiFact: "",
  });

  useEffect(() => {
    const raf = requestAnimationFrame(() => setMode(initialMode));
    return () => cancelAnimationFrame(raf);
  }, [initialMode, open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const syncTabPill = useCallback((activeMode: ModalMode) => {
    const btn = tabBtnRefs.current[activeMode];
    if (!btn || !tabListRef.current) return;
    setTabPill({
      left: btn.offsetLeft,
      width: btn.offsetWidth,
      ready: true,
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => syncTabPill(mode));
    const onResize = () => syncTabPill(mode);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [open, mode, syncTabPill]);

  if (!open) return null;

  const filtered =
    islandFilter === "all"
      ? FOLKLORE_STORIES
      : FOLKLORE_STORIES.filter((s) => s.island === islandFilter);

  const selectedStory: FolkloreStory =
    FOLKLORE_STORIES.find((s) => s.id === previewId) ??
    filtered[0] ??
    FOLKLORE_STORIES[0];

  const sumberCerita =
    BACAAN.find((b) => b.ceritaId === selectedStory?.id)?.sumber ?? [];
  const hasBacaan = BACAAN.some((b) => b.ceritaId === selectedStory.id);

  function handleSelectIsland(island: NusantaraIsland | "all") {
    setIslandFilter(island);
    if (island === "all") return;
    const firstMatch = FOLKLORE_STORIES.find((s) => s.island === island);
    if (firstMatch) setPreviewId(firstMatch.id);
  }

  function handleCustomSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customForm.title.trim()) return;
    onCreateCustomStory(customForm);
    onClose();
  }

  const info = templates[selectedStory.id];
  const covers = Object.fromEntries(
    Object.entries(templates).map(([id, t]) => [id, t.cover])
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="atlas-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto flex max-h-[92vh] w-[min(96vw,74rem)] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#141414] p-0 text-[#FAFAFA] shadow-[0_24px_80px_rgba(0,0,0,0.85)] backdrop:bg-black/80 backdrop:backdrop-blur-xs"
    >
      <style>{`
        @keyframes modal-fade-slide {
          0% {
            opacity: 0;
            transform: translateY(6px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .atlas-fade-in {
          animation: modal-fade-slide 280ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .atlas-fade-in {
            animation: none;
          }
        }
      `}</style>

      {/* Header Pryzm Dark + Sliding PillNav Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/11 bg-[#171717] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06]">
            <Compass className="h-4 w-4 text-[#FCBB00]" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <h1
              id="atlas-dialog-title"
              className="font-heading text-base font-semibold tracking-[-0.01em] text-[#FAFAFA] sm:text-lg"
            >
              Atlas Nusantara
            </h1>
            <p className="text-xs text-white/60">
              Pilih kisah dari peta daerah, atau tulis naskah baru dari sekolah dan keluarga.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            ref={tabListRef}
            role="tablist"
            aria-label="Mode Atlas Nusantara"
            className="relative inline-flex rounded-full border border-white/12 bg-[#0D0D0D] p-1 text-xs"
          >
            <span
              aria-hidden="true"
              style={{
                transform: `translateX(${tabPill.left}px)`,
                width: `${tabPill.width}px`,
                opacity: tabPill.ready ? 1 : 0,
              }}
              className="pointer-events-none absolute inset-y-1 left-0 rounded-full bg-[#E5E5E5] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            {MODAL_TABS.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    tabBtnRefs.current[item.id] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(item.id)}
                  className={`relative z-10 min-h-[34px] cursor-pointer rounded-full px-3.5 py-1 transition-colors duration-200 ${
                    active
                      ? "font-semibold text-[#171717]"
                      : "font-medium text-white/65 hover:text-[#FAFAFA]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Atlas Nusantara"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-white/70 transition-colors hover:bg-white/[0.12] hover:text-[#FAFAFA]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      {mode === "atlas" ? (
        <div
          key="atlas-panel"
          className="atlas-fade-in flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row"
        >
          {/* Kiri: Peta Nusantara & Daftar Cerita */}
          <div
            className={`flex flex-col border-b border-white/11 bg-[#111111] transition-[width] duration-300 md:border-r md:border-b-0 ${
              mapExpanded ? "md:w-[66%]" : "md:w-[52%]"
            }`}
          >
            <div className="space-y-3 border-b border-white/11 bg-[#141414] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-white/65">
                  {islandFilter === "all"
                    ? `Seluruh ${FOLKLORE_STORIES.length} cerita Nusantara sudah terpetakan. Klik pulau atau titik cerita.`
                    : `${REGION_LABELS[islandFilter]}: ${filtered.length} cerita`}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSelectIsland("all")}
                    disabled={islandFilter === "all"}
                    className="font-ui-mono cursor-pointer rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-[#FAFAFA] transition-colors hover:bg-white/[0.12] disabled:cursor-default disabled:border-white/10 disabled:bg-transparent disabled:text-white/45"
                  >
                    {islandFilter === "all"
                      ? `${FOLKLORE_STORIES.length} cerita`
                      : "Semua pulau"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapExpanded((v) => !v)}
                    aria-label={mapExpanded ? "Kembalikan ukuran peta" : "Perbesar peta Nusantara"}
                    title={mapExpanded ? "Ukuran normal" : "Perbesar peta"}
                    className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/75 transition-colors hover:bg-white/[0.14] hover:text-[#FAFAFA] md:inline-flex"
                  >
                    {mapExpanded ? (
                      <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-[#2C4A52]/70 bg-[#0D1A1F] p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                <NusantaraMap
                  stories={FOLKLORE_STORIES}
                  covers={covers}
                  activeRegion={islandFilter}
                  selectedStoryId={selectedStory.id}
                  onSelectRegion={handleSelectIsland}
                  onSelectStory={setPreviewId}
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(REGION_LABELS) as NusantaraIsland[]).map((island) => {
                  const active = islandFilter === island;
                  const count = FOLKLORE_STORIES.filter((s) => s.island === island).length;
                  return (
                    <button
                      key={island}
                      type="button"
                      onClick={() => handleSelectIsland(active ? "all" : island)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        active
                          ? "border-[#E5E5E5] bg-[#E5E5E5] text-[#171717]"
                          : "border-white/10 bg-white/[0.04] text-white/70 hover:border-white/25 hover:bg-white/[0.1] hover:text-[#FAFAFA]"
                      }`}
                    >
                      <span>{REGION_LABELS[island]}</span>
                      <span
                        className={`font-ui-mono text-[10px] tabular-nums ${
                          active ? "text-[#171717]/75" : "text-white/45"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Daftar cerita */}
            <div className="flex-1 divide-y divide-white/[0.07] overflow-y-auto">
              {filtered.map((story) => {
                const isSelected = story.id === selectedStory.id;
                const cover = templates[story.id]?.cover;
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => setPreviewId(story.id)}
                    aria-current={isSelected}
                    className={`flex w-full cursor-pointer items-center gap-3.5 px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? "border-l-2 border-[#E5E5E5] bg-white/[0.09]"
                        : "hover:bg-white/[0.04]"
                    }`}
                  >
                    {cover ? (
                      <img
                        src={cover}
                        alt=""
                        className="h-12 w-[4.75rem] shrink-0 rounded-lg border border-white/15 bg-[#0D0D0D] object-cover"
                      />
                    ) : (
                      <span className="h-12 w-[4.75rem] shrink-0 rounded-lg border border-white/10 bg-[#171717]" />
                    )}
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="font-heading truncate text-sm font-semibold text-[#FAFAFA]">
                        {story.title}
                      </div>
                      <p className="flex items-center gap-1.5 text-xs text-white/60">
                        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">{story.region}</span>
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kanan: Detail cerita */}
          <div className="flex flex-1 flex-col justify-between overflow-y-auto bg-[#141414]">
            <article key={selectedStory.id} className="atlas-fade-in space-y-5 p-5 sm:p-6">
              {info?.cover && (
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/12 bg-[#0D0D0D]">
                  <div
                    aria-hidden="true"
                    style={{ backgroundImage: `url(${info.cover})` }}
                    className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-35 blur-xl brightness-75"
                  />
                  <img
                    src={info.cover}
                    alt={`Ilustrasi pembuka ${selectedStory.title}`}
                    className="relative z-10 h-full w-full object-contain p-1.5"
                  />
                </div>
              )}

              <header className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-medium text-[#FAFAFA]">
                    <MapPin className="h-3 w-3 text-[#FCBB00]" aria-hidden="true" />
                    <span>{selectedStory.region}</span>
                  </span>
                </div>
                <h2 className="font-heading text-2xl font-semibold text-[#FAFAFA]">
                  {selectedStory.title}
                </h2>
                <p className="text-xs text-white/55">
                  Sumber tutur: {selectedStory.oralSource}
                </p>
              </header>

              <p className="measure-prose text-sm leading-relaxed text-white/80">
                {selectedStory.summary}
              </p>

              {/* Detail tambahan: Pesan moral cerita */}
              <SpotlightCard className="rounded-xl border border-white/11 bg-[#171717]/80 p-4">
                <div className="relative z-20 space-y-1.5">
                  <h3 className="font-heading text-xs font-semibold text-[#FCBB00]">
                    Pesan cerita
                  </h3>
                  <p className="text-xs leading-relaxed text-white/80">
                    {selectedStory.moral}
                  </p>
                </div>
              </SpotlightCard>

              {/* Detail tambahan: Tantangan angka interaktif */}
              <NumerasiPreviewCard
                key={`num-${selectedStory.id}`}
                challenge={selectedStory.numerasiChallenge}
              />

              <section className="border-t border-white/11 pt-4">
                <h3 className="font-heading text-xs font-semibold text-[#FAFAFA]">
                  Tokoh dan latar
                </h3>
                <dl className="mt-2.5 space-y-2 text-xs">
                  {selectedStory.characters.map((c) => (
                    <div key={c.name} className="flex gap-2.5">
                      <dt className="shrink-0 font-semibold text-[#FAFAFA]">{c.name}</dt>
                      <dd className="text-white/65">{c.role}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-xs leading-relaxed text-white/75">
                  {selectedStory.setting}
                </p>
              </section>

              <section className="border-t border-white/11 pt-4">
                <h3 className="font-heading text-xs font-semibold text-[#FAFAFA]">
                  Alur tiga babak
                </h3>
                <ol className="mt-3 space-y-3">
                  {selectedStory.acts.map((act, i) => (
                    <li key={i} className="flex items-start gap-3">
                      {info?.images[i] ? (
                        <img
                          src={info.images[i]}
                          alt=""
                          className="h-12 w-20 shrink-0 rounded-lg border border-white/15 bg-[#0D0D0D] object-cover"
                        />
                      ) : (
                        <span className="h-12 w-20 shrink-0 rounded-lg border border-white/10 bg-[#171717]" />
                      )}
                      <p className="text-xs leading-relaxed text-white/75">
                        <span className="font-semibold text-[#FCBB00]">{ACT_LABELS[i]}. </span>
                        {act}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>

              {info && info.pages.length > 0 && (
                <section className="border-t border-white/11 pt-4">
                  <h3 className="font-heading text-xs font-semibold text-[#FAFAFA]">
                    Isi kanvas studio
                  </h3>
                  <p className="mt-1 text-xs text-white/65">
                    {renderFormattedNumbers(
                      `${info.pages.length} halaman A4 dan ${info.images.length} ilustrasi siap diedit.`
                    )}
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-white/75">
                    {info.pages.map((p, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Layers className="h-3.5 w-3.5 shrink-0 text-white/45" aria-hidden="true" />
                        <span>
                          Halaman {i + 1}: {p.title} ({p.layout}, {p.panels} panel)
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="border-t border-white/11 pt-4">
                <h3 className="font-heading text-xs font-semibold text-[#00D294]">
                  Hitungan dalam cerita
                </h3>
                <ul className="mt-2.5 grid gap-2">
                  {selectedStory.numerasiFacts.map((fact, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-[#171717]/75 px-3.5 py-2.5 text-xs leading-relaxed text-white/80"
                    >
                      <span className="font-ui-mono mt-0.5 shrink-0 text-[11px] font-semibold text-[#00D294] tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>{renderFormattedNumbers(fact)}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="border-t border-white/11 pt-4">
                <h3 className="font-heading text-xs font-semibold text-[#FAFAFA]">
                  Jejak budaya dan sumber
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                  {selectedStory.heritage}
                </p>
                <h4 className="mt-3 text-xs font-semibold text-[#FAFAFA]">Sumber cerita</h4>
                {sumberCerita.length > 0 ? (
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-white/60">
                    {sumberCerita.map((s) => (
                      <li key={s.judul}>
                        {s.url ? (
                          <a
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline decoration-white/30 underline-offset-4 hover:text-[#FAFAFA]"
                          >
                            {s.judul}
                          </a>
                        ) : (
                          s.judul
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-white/50">Belum ada rujukan.</p>
                )}
                <h4 className="mt-3 text-xs font-semibold text-[#FAFAFA]">Rujukan fakta</h4>
                {selectedStory.sources.length > 0 ? (
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-white/60">
                    {selectedStory.sources.map((src) => (
                      <li key={src}>{src}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-white/50">Belum ada rujukan.</p>
                )}
              </section>

              {selectedStory.glossary.length > 0 && (
                <section className="border-t border-white/11 pt-4">
                  <h3 className="font-heading text-xs font-semibold text-[#FAFAFA]">
                    Kata-kata daerah
                  </h3>
                  <dl className="mt-2 space-y-1.5 text-xs">
                    {selectedStory.glossary.map((g) => (
                      <div key={g.term} className="flex gap-2">
                        <dt className="shrink-0 font-semibold text-[#FAFAFA]">{g.term}</dt>
                        <dd className="text-white/60">{g.meaning}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              <div className="rounded-xl border border-white/12 bg-[#171717] p-3.5 text-xs">
                <span className="font-semibold text-[#FAFAFA]">Coba tulis: </span>
                <span className="text-white/70">{selectedStory.literasiPrompt}</span>
              </div>
            </article>

            <div className="sticky bottom-0 z-30 flex flex-wrap items-center justify-between gap-2 border-t border-white/11 bg-[#141414]/95 px-5 py-3 backdrop-blur-md">
              <div>
                {hasBacaan && (
                  <Link
                    href={`/baca/${selectedStory.id}`}
                    onClick={onClose}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3.5 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-white/[0.12]"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[#00D294]" aria-hidden="true" />
                    <span>Baca naskah</span>
                  </Link>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[38px] cursor-pointer rounded-lg border border-white/15 bg-white/[0.04] px-4 text-xs font-medium text-white/75 transition-colors hover:bg-white/[0.1] hover:text-[#FAFAFA]"
                >
                  Batal
                </button>
                <Magnet>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectStory(selectedStory.id);
                      onClose();
                    }}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#E5E5E5] px-4 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90"
                  >
                    <span>Buka di studio</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </Magnet>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form
          key="custom-panel"
          onSubmit={handleCustomSubmit}
          className="atlas-fade-in flex-1 overflow-y-auto p-5 sm:p-6"
        >
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            {/* Kiri: Form terstruktur */}
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-white/11 bg-[#171717] p-3.5 text-xs text-white/75">
                <Feather
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#FCBB00]"
                  aria-hidden="true"
                />
                <p className="measure-prose leading-relaxed">
                  Tulis kisah dari tuturan keluarga atau arsip sekolah. Setelah dikirim, kerangka komik dua halaman langsung terbuka di studio.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="font-semibold text-[#FAFAFA]">
                    Judul cerita *
                  </span>
                  <input
                    required
                    type="text"
                    placeholder="Contoh: Legenda Danau Sentani"
                    value={customForm.title}
                    onChange={(e) =>
                      setCustomForm((f) => ({ ...f, title: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0D0D0D] px-3 py-2 text-xs text-[#FAFAFA] placeholder:text-white/35 focus:border-[#E5E5E5] focus:outline-none"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-[#FAFAFA]">
                    Asal daerah / provinsi
                  </span>
                  <input
                    type="text"
                    placeholder="Contoh: Jayapura, Papua"
                    value={customForm.region}
                    onChange={(e) =>
                      setCustomForm((f) => ({ ...f, region: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0D0D0D] px-3 py-2 text-xs text-[#FAFAFA] placeholder:text-white/35 focus:border-[#E5E5E5] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block text-xs">
                <span className="font-semibold text-[#FAFAFA]">Sumber lisan</span>
                <input
                  type="text"
                  placeholder="Contoh: Tutur lisan keluarga atau arsip daerah"
                  value={customForm.oralSource}
                  onChange={(e) =>
                    setCustomForm((f) => ({ ...f, oralSource: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0D0D0D] px-3 py-2 text-xs text-[#FAFAFA] placeholder:text-white/35 focus:border-[#E5E5E5] focus:outline-none"
                />
              </label>

              <label className="block text-xs">
                <span className="font-semibold text-[#FAFAFA]">
                  Ringkasan pembuka
                </span>
                <textarea
                  rows={3}
                  placeholder="Tuliskan tokoh utama, latar tempat, dan awal konflik cerita..."
                  value={customForm.summary}
                  onChange={(e) =>
                    setCustomForm((f) => ({ ...f, summary: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0D0D0D] px-3 py-2 text-xs text-[#FAFAFA] placeholder:text-white/35 focus:border-[#E5E5E5] focus:outline-none"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="font-semibold text-[#FAFAFA]">
                    Fakta angka / geografi
                  </span>
                  <input
                    type="text"
                    placeholder="Contoh: Luas danau sekitar 9.360 ha dengan 22 pulau"
                    value={customForm.numerasiFact}
                    onChange={(e) =>
                      setCustomForm((f) => ({
                        ...f,
                        numerasiFact: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0D0D0D] px-3 py-2 text-xs text-[#FAFAFA] placeholder:text-white/35 focus:border-[#E5E5E5] focus:outline-none"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-[#FAFAFA]">Pesan moral</span>
                  <input
                    type="text"
                    placeholder="Contoh: Gotong royong menjaga alam"
                    value={customForm.moral}
                    onChange={(e) =>
                      setCustomForm((f) => ({ ...f, moral: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0D0D0D] px-3 py-2 text-xs text-[#FAFAFA] placeholder:text-white/35 focus:border-[#E5E5E5] focus:outline-none"
                  />
                </label>
              </div>
            </div>

            {/* Kanan: Live preview kerangka studio */}
            <div className="flex flex-col justify-between gap-4">
              <SpotlightCard className="rounded-2xl border border-white/12 bg-[#171717] p-5">
                <div className="relative z-20 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-ui-mono text-[11px] font-medium text-white/55 uppercase">
                      Pratinjau kerangka
                    </span>
                    <span className="font-ui-mono rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-0.5 text-[10px] text-[#00D294]">
                      2 halaman A4
                    </span>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs text-white/55">
                      {customForm.region.trim() || "Daerah belum diisi"}
                    </p>
                    <h2 className="font-heading text-lg font-semibold text-[#FAFAFA]">
                      {customForm.title.trim() || "Judul cerita daerah"}
                    </h2>
                    <p className="line-clamp-3 text-xs leading-relaxed text-white/65">
                      {customForm.summary.trim() ||
                        "Ringkasan pembuka akan tampil sebagai pengantar cerita di halaman pertama."}
                    </p>
                  </div>

                  <ul className="space-y-1.5 border-t border-white/10 pt-3 text-xs text-white/70">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#00D294]" aria-hidden="true" />
                      <span>Halaman 1: Pengenalan tokoh &amp; pembuka cerita</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#00D294]" aria-hidden="true" />
                      <span>Halaman 2: Konflik, angka daerah, &amp; pesan moral</span>
                    </li>
                  </ul>
                </div>
              </SpotlightCard>

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/11 pt-4">
                <button
                  type="button"
                  onClick={() => setMode("atlas")}
                  className="min-h-[40px] cursor-pointer rounded-lg border border-white/15 bg-white/[0.04] px-4 text-xs font-medium text-white/75 transition-colors hover:bg-white/[0.1] hover:text-[#FAFAFA]"
                >
                  Kembali ke peta
                </button>
                <Magnet>
                  <button
                    type="submit"
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#E5E5E5] px-4 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Buat komik 2 halaman</span>
                  </button>
                </Magnet>
              </div>
            </div>
          </div>
        </form>
      )}
    </dialog>
  );
}
