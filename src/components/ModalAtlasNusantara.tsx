"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Compass, Feather, MapPin, Sparkles, X } from "lucide-react";
import {
  FOLKLORE_STORIES,
  type FolkloreStory,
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

// Built from each story's starter document, so the atlas always matches the studio.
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

const ACT_LABELS = ["Awal", "Konflik", "Akhir"];

export function NusantaraAtlasModal({
  open,
  initialMode = "atlas",
  onClose,
  activeStoryId,
  onSelectStory,
  onCreateCustomStory,
}: NusantaraAtlasModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<"atlas" | "custom">(initialMode);
  const [islandFilter, setIslandFilter] = useState<NusantaraIsland | "all">("all");
  const [previewId, setPreviewId] = useState<string>(activeStoryId);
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
    setMode(initialMode);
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

  if (!open) return null;

  const filtered =
    islandFilter === "all"
      ? FOLKLORE_STORIES
      : FOLKLORE_STORIES.filter((s) => s.island === islandFilter);

  const selectedStory: FolkloreStory =
    FOLKLORE_STORIES.find((s) => s.id === previewId) ??
    filtered[0] ??
    FOLKLORE_STORIES[0];
  // Sumber versi cerita hanya ada untuk naskah yang benar-benar dibaca (Ruang Baca).
  const sumberCerita =
    BACAAN.find((b) => b.ceritaId === selectedStory?.id)?.sumber ?? [];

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
      className="m-auto flex max-h-[90vh] w-[min(96vw,64rem)] flex-col overflow-hidden rounded-md border border-[#171717] bg-[#FAF8F4] p-0 text-[#171717] shadow-[8px_8px_0px_#171717]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] bg-[#F1ECE2] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <Compass className="h-5 w-5 text-[#1B4D3E]" aria-hidden="true" />
          <div>
            <h1
              id="atlas-dialog-title"
              className="font-display text-lg font-bold tracking-tight"
            >
              Atlas cerita rakyat Nusantara
            </h1>
            <p className="font-subtitle text-xs text-[#5C574F]">
              Pilih cerita daerah dari peta atau tulis cerita lisan daerahmu sendiri.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-sm border border-[#E5E0D8] bg-[#FAF8F4] p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode("atlas")}
              className={`min-block-size-[2.125rem] rounded-xs px-3 py-1 transition ${
                mode === "atlas"
                  ? "bg-[#1B4D3E] text-[#FAF8F4]"
                  : "text-[#5C574F] hover:text-[#171717]"
              }`}
            >
              Peta cerita
            </button>
            <button
              type="button"
              onClick={() => setMode("custom")}
              className={`min-block-size-[2.125rem] rounded-xs px-3 py-1 transition ${
                mode === "custom"
                  ? "bg-[#1B4D3E] text-[#FAF8F4]"
                  : "text-[#5C574F] hover:text-[#171717]"
              }`}
            >
              Tulis cerita daerah
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Atlas Nusantara"
            className="rounded-sm border border-transparent p-2 text-[#5C574F] hover:border-[#E5E0D8] hover:bg-[#FAF8F4] hover:text-[#171717]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {mode === "atlas" ? (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row">
          {/* Left: map + story list */}
          <div className="flex flex-col border-b border-[#E5E0D8] md:w-[55%] md:border-r md:border-b-0">
            <div className="border-b border-[#E5E0D8] bg-[#ECE7DD] p-4">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[#5C574F]">
                  {islandFilter === "all"
                    ? "Klik pulau untuk memperbesar, atau titik untuk membuka cerita."
                    : `${REGION_LABELS[islandFilter]}: ${filtered.length} cerita`}
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectIsland("all")}
                  disabled={islandFilter === "all"}
                  className="rounded-sm border border-[#171717] bg-[#FAF8F4] px-2.5 py-1 text-xs font-semibold text-[#171717] hover:bg-white disabled:border-[#E5E0D8] disabled:text-[#5C574F]"
                >
                  {islandFilter === "all"
                    ? `${FOLKLORE_STORIES.length} cerita`
                    : "Lihat seluruh peta"}
                </button>
              </div>

              <NusantaraMap
                stories={FOLKLORE_STORIES}
                covers={covers}
                activeRegion={islandFilter}
                selectedStoryId={selectedStory.id}
                onSelectRegion={handleSelectIsland}
                onSelectStory={setPreviewId}
              />

              <p className="mt-2 flex items-center gap-3 text-[11px] text-[#5C574F]">
                <span className="flex items-center gap-1">
                  <span className="inline-block h-2.5 w-2.5 rounded-full border border-[#171717] bg-[#B83B24]" />
                  Cerita langka
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block h-2.5 w-2.5 rounded-full border border-[#171717] bg-[#1B4D3E]" />
                  Cerita klasik
                </span>
              </p>
            </div>

            {/* Story list */}
            <div className="flex-1 divide-y divide-[#E5E0D8] overflow-y-auto">
              {filtered.map((story) => {
                const isSelected = story.id === selectedStory.id;
                const cover = templates[story.id]?.cover;
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => setPreviewId(story.id)}
                    aria-current={isSelected}
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition ${
                      isSelected ? "bg-[#E7E0D3]" : "hover:bg-[#F5F1E8]"
                    }`}
                  >
                    {cover ? (
                      <img
                        src={cover}
                        alt=""
                        className="h-11 w-[4.5rem] shrink-0 rounded-xs border border-[#171717] object-cover"
                      />
                    ) : (
                      <span className="h-11 w-[4.5rem] shrink-0 rounded-xs border border-[#E5E0D8] bg-[#F1ECE2]" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-bold text-[#171717]">
                          {story.title}
                        </span>
                        {story.rarity === "langka" && (
                          <span className="rounded-xs bg-[#B83B24] px-1.5 py-0.5 text-[10px] font-bold text-[#FAF8F4]">
                            Langka
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-[#5C574F]">
                        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                        {story.region}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: story detail */}
          <div className="flex flex-1 flex-col justify-between overflow-y-auto">
            <article className="space-y-5 p-5">
              {info?.cover && (
                <img
                  src={info.cover}
                  alt={`Ilustrasi pembuka ${selectedStory.title}`}
                  className="max-h-80 w-full rounded-sm border-2 border-[#171717] bg-[#ECE7DD] object-contain"
                />
              )}

              <header>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-xs border border-[#E5E0D8] bg-[#F1ECE2] px-2 py-0.5 text-xs font-semibold text-[#171717]">
                    {selectedStory.region}
                  </span>
                  <span
                    className={`rounded-xs px-2 py-0.5 text-xs font-semibold ${
                      selectedStory.rarity === "langka"
                        ? "bg-[#B83B24]/12 text-[#B83B24]"
                        : "bg-[#1B4D3E]/12 text-[#1B4D3E]"
                    }`}
                  >
                    {selectedStory.rarity === "langka" ? "Cerita langka" : "Cerita klasik"}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-bold text-[#171717]">
                  {selectedStory.title}
                </h2>
                <p className="font-subtitle mt-1 text-xs text-[#5C574F]">
                  Dituturkan dalam {selectedStory.oralSource}
                </p>
              </header>

              <p className="measure-prose text-sm leading-relaxed text-[#2C2A26]">
                {selectedStory.summary}
              </p>

              <section className="border-t border-[#E5E0D8] pt-3">
                <h3 className="text-xs font-bold text-[#171717]">Siapa saja dan di mana</h3>
                <dl className="mt-1.5 space-y-1 text-xs">
                  {selectedStory.characters.map((c) => (
                    <div key={c.name} className="flex gap-2">
                      <dt className="shrink-0 font-bold text-[#171717]">{c.name}</dt>
                      <dd className="text-[#5C574F]">{c.role}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-2 text-xs leading-relaxed text-[#2C2A26]">
                  {selectedStory.setting}
                </p>
              </section>

              <section className="border-t border-[#E5E0D8] pt-3">
                <h3 className="text-xs font-bold text-[#171717]">Jalan ceritanya</h3>
                <ol className="mt-2 space-y-2">
                  {selectedStory.acts.map((act, i) => (
                    <li key={i} className="flex items-start gap-3">
                      {info?.images[i] ? (
                        <img
                          src={info.images[i]}
                          alt=""
                          className="h-12 w-20 shrink-0 rounded-xs border border-[#171717] object-cover"
                        />
                      ) : (
                        <span className="h-12 w-20 shrink-0 rounded-xs border border-[#E5E0D8] bg-[#F1ECE2]" />
                      )}
                      <p className="text-xs leading-relaxed text-[#2C2A26]">
                        <span className="font-bold text-[#B83B24]">{ACT_LABELS[i]}. </span>
                        {act}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>

              {info && info.pages.length > 0 && (
                <section className="border-t border-[#E5E0D8] pt-3">
                  <h3 className="text-xs font-bold text-[#171717]">Yang terbuka di studio</h3>
                  <p className="mt-1 text-xs text-[#5C574F]">
                    {info.pages.length} halaman A4, {info.images.length} ilustrasi siap diedit.
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#2C2A26]">
                    {info.pages.map((p, i) => (
                      <li key={i}>
                        Halaman {i + 1}: {p.title} ({p.layout}, {p.panels} panel)
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="border-t border-[#E5E0D8] pt-3">
                <h3 className="text-xs font-bold text-[#171717]">Jejaknya hari ini</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#2C2A26]">
                  {selectedStory.heritage}
                </p>
                <h4 className="mt-2 text-xs font-semibold text-[#171717]">Sumber cerita</h4>
                {sumberCerita.length > 0 ? (
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-[#5C574F]">
                    {sumberCerita.map((s) => (
                      <li key={s.judul}>
                        {s.url ? (
                          <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">
                            {s.judul}
                          </a>
                        ) : (
                          s.judul
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-[#5C574F]">Belum ada rujukan.</p>
                )}
                <h4 className="mt-2 text-xs font-semibold text-[#171717]">Rujukan fakta</h4>
                {selectedStory.sources.length > 0 ? (
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-[#5C574F]">
                    {selectedStory.sources.map((src) => (
                      <li key={src}>{src}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-xs text-[#5C574F]">Belum ada rujukan.</p>
                )}
              </section>

              <section className="border-t border-[#E5E0D8] pt-3">
                <h3 className="text-xs font-bold text-[#1B4D3E]">Angka dalam cerita</h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#2C2A26]">
                  {selectedStory.numerasiFacts.map((fact, idx) => (
                    <li key={idx}>{fact}</li>
                  ))}
                </ul>
              </section>

              {selectedStory.glossary.length > 0 && (
                <section className="border-t border-[#E5E0D8] pt-3">
                  <h3 className="text-xs font-bold text-[#171717]">Kata-kata daerah</h3>
                  <dl className="mt-1.5 space-y-1.5 text-xs">
                    {selectedStory.glossary.map((g) => (
                      <div key={g.term} className="flex gap-2">
                        <dt className="shrink-0 font-bold text-[#171717]">{g.term}</dt>
                        <dd className="text-[#5C574F]">{g.meaning}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              <div className="rounded-sm border border-[#E5E0D8] bg-[#F1ECE2] p-3 text-xs">
                <span className="font-bold text-[#171717]">Coba tulis: </span>
                <span className="text-[#2C2A26]">{selectedStory.literasiPrompt}</span>
              </div>
            </article>

            <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-[#E5E0D8] bg-[#FAF8F4] px-5 py-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-sm border border-[#E5E0D8] px-4 py-2 text-xs font-semibold text-[#5C574F] hover:bg-[#F1ECE2] hover:text-[#171717]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectStory(selectedStory.id);
                  onClose();
                }}
                className="flex items-center gap-1.5 rounded-sm bg-[#1B4D3E] px-4 py-2 text-xs font-bold text-[#FAF8F4] hover:bg-[#153D31]"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Buka di studio
              </button>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleCustomSubmit} className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-2xl space-y-4">
            <div className="flex items-start gap-3 rounded-sm border border-[#E5E0D8] bg-[#F1ECE2] p-3.5 text-xs text-[#2C2A26]">
              <Feather className="mt-0.5 h-4 w-4 shrink-0 text-[#B83B24]" aria-hidden="true" />
              <p className="measure-prose">
                Punya cerita daerah dari keluarga atau arsip sekolah? Isi data
                singkat di bawah untuk membuat kerangka komik 2 halaman.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="font-semibold text-[#171717]">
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
                  className="mt-1 w-full rounded-sm border border-[#E5E0D8] bg-white px-3 py-2 text-xs focus:border-[#1B4D3E] focus:outline-none"
                />
              </label>

              <label className="block text-xs">
                <span className="font-semibold text-[#171717]">
                  Asal daerah / provinsi
                </span>
                <input
                  type="text"
                  placeholder="Contoh: Jayapura, Papua"
                  value={customForm.region}
                  onChange={(e) =>
                    setCustomForm((f) => ({ ...f, region: e.target.value }))
                  }
                  className="mt-1 w-full rounded-sm border border-[#E5E0D8] bg-white px-3 py-2 text-xs focus:border-[#1B4D3E] focus:outline-none"
                />
              </label>
            </div>

            <label className="block text-xs">
              <span className="font-semibold text-[#171717]">
                Sumber lisan
              </span>
              <input
                type="text"
                placeholder="Contoh: Tutur lisan keluarga atau arsip daerah"
                value={customForm.oralSource}
                onChange={(e) =>
                  setCustomForm((f) => ({ ...f, oralSource: e.target.value }))
                }
                className="mt-1 w-full rounded-sm border border-[#E5E0D8] bg-white px-3 py-2 text-xs focus:border-[#1B4D3E] focus:outline-none"
              />
            </label>

            <label className="block text-xs">
              <span className="font-semibold text-[#171717]">
                Ringkasan pembuka
              </span>
              <textarea
                rows={3}
                placeholder="Tuliskan tokoh utama, latar tempat, dan awal konflik cerita..."
                value={customForm.summary}
                onChange={(e) =>
                  setCustomForm((f) => ({ ...f, summary: e.target.value }))
                }
                className="mt-1 w-full rounded-sm border border-[#E5E0D8] bg-white px-3 py-2 text-xs focus:border-[#1B4D3E] focus:outline-none"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="font-semibold text-[#171717]">
                  Fakta angka / geografi
                </span>
                <input
                  type="text"
                  placeholder="Contoh: Luas danau sekitar 9.360 ha dengan 22 pulau"
                  value={customForm.numerasiFact}
                  onChange={(e) =>
                    setCustomForm((f) => ({ ...f, numerasiFact: e.target.value }))
                  }
                  className="mt-1 w-full rounded-sm border border-[#E5E0D8] bg-white px-3 py-2 text-xs focus:border-[#1B4D3E] focus:outline-none"
                />
              </label>

              <label className="block text-xs">
                <span className="font-semibold text-[#171717]">Pesan moral</span>
                <input
                  type="text"
                  placeholder="Contoh: Gotong royong menjaga alam"
                  value={customForm.moral}
                  onChange={(e) =>
                    setCustomForm((f) => ({ ...f, moral: e.target.value }))
                  }
                  className="mt-1 w-full rounded-sm border border-[#E5E0D8] bg-white px-3 py-2 text-xs focus:border-[#1B4D3E] focus:outline-none"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#E5E0D8] pt-4">
              <button
                type="button"
                onClick={() => setMode("atlas")}
                className="rounded-sm border border-[#E5E0D8] px-4 py-2 text-xs font-semibold text-[#5C574F] hover:bg-[#F1ECE2]"
              >
                Kembali ke peta
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-sm bg-[#B83B24] px-4 py-2 text-xs font-bold text-[#FAF8F4] hover:bg-[#992F1C]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Buat komik 2 halaman
              </button>
            </div>
          </div>
        </form>
      )}
    </dialog>
  );
}
