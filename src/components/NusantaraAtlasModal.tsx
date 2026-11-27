"use client";

import React, { useEffect, useRef, useState } from "react";
import { BookOpen, Compass, Feather, MapPin, Sparkles, X } from "lucide-react";
import {
  FOLKLORE_STORIES,
  type FolkloreStory,
  type NusantaraIsland,
} from "../data/folklore";
import type { CustomStoryInput } from "../lib/studioReducer";

interface NusantaraAtlasModalProps {
  open: boolean;
  initialMode?: "atlas" | "custom";
  onClose: () => void;
  activeStoryId: string;
  onSelectStory: (storyId: string) => void;
  onCreateCustomStory: (input: CustomStoryInput) => void;
}

const ISLAND_LABELS: Record<NusantaraIsland | "all", string> = {
  all: "Semua Wilayah",
  sumatera: "Sumatera",
  "jawa-bali": "Jawa & Bali",
  "nusa-tenggara": "Nusa Tenggara",
  kalimantan: "Kalimantan",
  sulawesi: "Sulawesi",
  "maluku-papua": "Maluku & Papua",
};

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

  function handleSelectIsland(island: NusantaraIsland) {
    setIslandFilter(island);
    const firstMatch = FOLKLORE_STORIES.find((s) => s.island === island);
    if (firstMatch) setPreviewId(firstMatch.id);
  }

  function handleCustomSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customForm.title.trim()) return;
    onCreateCustomStory(customForm);
    onClose();
  }

  const countByIsland = (island: NusantaraIsland) =>
    FOLKLORE_STORIES.filter((s) => s.island === island).length;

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
              Atlas Cerita Rakyat Nusantara
            </h1>
            <p className="text-xs text-[#5C574F]">
              Jelajahi kisah langka dari berbagai pulau atau tulis cerita lisan daerahmu sendiri.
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
              Peta Pustaka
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
              Angkat Cerita Daerah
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
          {/* Left: Interactive Archipelago Map + List */}
          <div className="flex flex-col border-b border-[#E5E0D8] md:w-[55%] md:border-r md:border-b-0">
            <div className="border-b border-[#E5E0D8] bg-[#ECE7DD] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#5C574F]">
                  Pilih pulau untuk menyaring cerita
                </span>
                <button
                  type="button"
                  onClick={() => setIslandFilter("all")}
                  className={`rounded-sm border px-2.5 py-1 text-xs font-semibold ${
                    islandFilter === "all"
                      ? "border-[#171717] bg-[#171717] text-[#FAF8F4]"
                      : "border-[#E5E0D8] bg-[#FAF8F4] text-[#5C574F] hover:text-[#171717]"
                  }`}
                >
                  Semua ({FOLKLORE_STORIES.length})
                </button>
              </div>

              <svg
                viewBox="0 0 640 230"
                className="h-44 w-full rounded-sm border border-[#E5E0D8] bg-[#E3ECF0]"
                role="img"
                aria-label="Peta interaktif wilayah Nusantara"
              >
                <path
                  d="M0 76 H640 M0 152 H640 M160 0 V230 M320 0 V230 M480 0 V230"
                  stroke="#CBD7DE"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />

                {/* Sumatera */}
                <g onClick={() => handleSelectIsland("sumatera")} className="cursor-pointer">
                  <path
                    d="M30 38 L88 64 L138 124 L116 144 L62 100 L22 60 Z"
                    fill={islandFilter === "sumatera" ? "#1B4D3E" : "#C9C0AF"}
                    stroke="#171717"
                    strokeWidth="2"
                    className="transition hover:fill-[#2B6855]"
                  />
                  <circle cx="80" cy="94" r="5" fill="#FAF8F4" stroke="#171717" strokeWidth="1.5" />
                  <text x="80" y="160" textAnchor="middle" fontSize="11" fontWeight="700" fill="#171717">
                    Sumatera ({countByIsland("sumatera")})
                  </text>
                </g>

                {/* Jawa & Bali */}
                <g onClick={() => handleSelectIsland("jawa-bali")} className="cursor-pointer">
                  <path
                    d="M132 152 L252 160 L276 168 L248 178 L136 170 Z"
                    fill={islandFilter === "jawa-bali" ? "#1B4D3E" : "#C9C0AF"}
                    stroke="#171717"
                    strokeWidth="2"
                    className="transition hover:fill-[#2B6855]"
                  />
                  <circle cx="206" cy="166" r="5" fill="#FAF8F4" stroke="#171717" strokeWidth="1.5" />
                  <text x="200" y="196" textAnchor="middle" fontSize="11" fontWeight="700" fill="#171717">
                    Jawa &amp; Bali ({countByIsland("jawa-bali")})
                  </text>
                </g>

                {/* Nusa Tenggara */}
                <g onClick={() => handleSelectIsland("nusa-tenggara")} className="cursor-pointer">
                  <path
                    d="M286 168 L342 172 L398 166 L418 178 L368 186 L288 180 Z"
                    fill={islandFilter === "nusa-tenggara" ? "#1B4D3E" : "#B83B24"}
                    stroke="#171717"
                    strokeWidth="2"
                    className="transition hover:opacity-90"
                  />
                  <circle cx="348" cy="176" r="5" fill="#FAF8F4" stroke="#171717" strokeWidth="1.5" />
                  <text x="352" y="206" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B83B24">
                    Nusa Tenggara ({countByIsland("nusa-tenggara")} Langka)
                  </text>
                </g>

                {/* Kalimantan */}
                <g onClick={() => handleSelectIsland("kalimantan")} className="cursor-pointer">
                  <path
                    d="M188 54 L262 36 L294 74 L280 120 L206 124 L182 94 Z"
                    fill={islandFilter === "kalimantan" ? "#1B4D3E" : "#B83B24"}
                    stroke="#171717"
                    strokeWidth="2"
                    className="transition hover:opacity-90"
                  />
                  <circle cx="254" cy="84" r="5.5" fill="#FAF8F4" stroke="#171717" strokeWidth="1.5" />
                  <text x="240" y="26" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B83B24">
                    Kalimantan ({countByIsland("kalimantan")} Langka)
                  </text>
                </g>

                {/* Sulawesi */}
                <g onClick={() => handleSelectIsland("sulawesi")} className="cursor-pointer">
                  <path
                    d="M338 58 L396 52 L402 70 L364 76 L380 102 L366 130 L342 124 L346 94 L330 80 Z"
                    fill={islandFilter === "sulawesi" ? "#1B4D3E" : "#B83B24"}
                    stroke="#171717"
                    strokeWidth="2"
                    className="transition hover:opacity-90"
                  />
                  <circle cx="384" cy="62" r="5.5" fill="#FAF8F4" stroke="#171717" strokeWidth="1.5" />
                  <text x="370" y="40" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B83B24">
                    Sulawesi ({countByIsland("sulawesi")} Langka)
                  </text>
                </g>

                {/* Maluku & Papua */}
                <g onClick={() => handleSelectIsland("maluku-papua")} className="cursor-pointer">
                  <path
                    d="M440 84 L464 76 L468 112 L444 118 Z M496 76 L562 84 L616 124 L614 156 L546 140 L494 114 Z"
                    fill={islandFilter === "maluku-papua" ? "#1B4D3E" : "#B83B24"}
                    stroke="#171717"
                    strokeWidth="2"
                    className="transition hover:opacity-90"
                  />
                  <circle cx="456" cy="96" r="5" fill="#FAF8F4" stroke="#171717" strokeWidth="1.5" />
                  <circle cx="548" cy="112" r="5.5" fill="#FAF8F4" stroke="#171717" strokeWidth="1.5" />
                  <text x="536" y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B83B24">
                    Maluku &amp; Papua ({countByIsland("maluku-papua")} Langka)
                  </text>
                </g>
              </svg>
            </div>

            {/* Story Roster */}
            <div className="flex-1 divide-y divide-[#E5E0D8] overflow-y-auto">
              {filtered.map((story) => {
                const isSelected = story.id === selectedStory.id;
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => setPreviewId(story.id)}
                    className={`flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition ${
                      isSelected ? "bg-[#E7E0D3]" : "hover:bg-[#F5F1E8]"
                    }`}
                  >
                    <div className="min-w-0">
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
                    <span className="shrink-0 text-xs font-semibold text-[#1B4D3E]">
                      {ISLAND_LABELS[story.island]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Story Dossier */}
          <div className="flex flex-1 flex-col justify-between overflow-y-auto p-5">
            <div className="space-y-4">
              <div>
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
                    {selectedStory.rarity === "langka"
                      ? "Cerita Langka Terkurasi"
                      : "Cerita Rakyat Klasik"}
                  </span>
                </div>

                <h2 className="mt-2 font-display text-2xl font-bold text-[#171717]">
                  {selectedStory.title}
                </h2>
                <p className="mt-1 text-xs text-[#5C574F]">
                  Sumber budaya: {selectedStory.oralSource}
                </p>
              </div>

              <p className="measure-prose text-sm leading-relaxed text-[#2C2A26]">
                {selectedStory.summary}
              </p>

              <div className="border-t border-[#E5E0D8] pt-3">
                <h3 className="text-xs font-bold text-[#1B4D3E]">
                  Fakta Numerasi Daerah
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#2C2A26]">
                  {selectedStory.numerasiFacts.map((fact, idx) => (
                    <li key={idx}>{fact}</li>
                  ))}
                </ul>
              </div>

              {selectedStory.glossary.length > 0 && (
                <div className="border-t border-[#E5E0D8] pt-3">
                  <h3 className="text-xs font-bold text-[#171717]">
                    Glosarium Istilah Lokal
                  </h3>
                  <dl className="mt-1.5 space-y-1.5 text-xs">
                    {selectedStory.glossary.map((g) => (
                      <div key={g.term} className="flex gap-2">
                        <dt className="shrink-0 font-bold text-[#171717]">
                          {g.term}:
                        </dt>
                        <dd className="text-[#5C574F]">{g.meaning}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              <div className="rounded-sm border border-[#E5E0D8] bg-[#F1ECE2] p-3 text-xs">
                <span className="font-bold text-[#171717]">Tantangan Literasi: </span>
                <span className="text-[#2C2A26]">{selectedStory.literasiPrompt}</span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2 border-t border-[#E5E0D8] pt-4">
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
                Buka di Meja Studio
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
                Punya cerita rakyat langka dari keluarga atau arsip daerah setempat?
                Isi kerangka di bawah untuk langsung menghasilkan komik 2 halaman yang siap disunting dan dibacakan.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs">
                <span className="font-semibold text-[#171717]">
                  Judul Cerita Rakyat *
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
                  Asal Daerah / Provinsi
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
                Sumber Lisan / Narasumber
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
                Ringkasan Pembuka Cerita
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
                  Fakta Numerasi / Geografis Daerah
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
                <span className="font-semibold text-[#171717]">Pesan Moral</span>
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
                Kembali ke Peta
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-sm bg-[#B83B24] px-4 py-2 text-xs font-bold text-[#FAF8F4] hover:bg-[#992F1C]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Buat Komik 2 Halaman
              </button>
            </div>
          </div>
        </form>
      )}
    </dialog>
  );
}
