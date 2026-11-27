"use client";

import React, { useState } from "react";
import { BookOpen, Compass, Feather, MapPin, Sparkles, X } from "lucide-react";
import {
  FOLKLORE_STORIES,
  type FolkloreStory,
  type NusantaraIsland,
} from "../data/folklore";
import type { CustomStoryInput } from "../lib/studioReducer";

interface NusantaraAtlasModalProps {
  open: boolean;
  onClose: () => void;
  activeStoryId: string;
  onSelectStory: (storyId: string) => void;
  onCreateCustomStory: (input: CustomStoryInput) => void;
}

const ISLAND_LABELS: Record<NusantaraIsland | "all", string> = {
  all: "Semua Wilayah",
  sumatera: "Sumatera",
  "jawa-bali": "Jawa & Bali",
  kalimantan: "Kalimantan",
  sulawesi: "Sulawesi",
  "maluku-papua": "Maluku & Papua",
};

export function NusantaraAtlasModal({
  open,
  onClose,
  activeStoryId,
  onSelectStory,
  onCreateCustomStory,
}: NusantaraAtlasModalProps) {
  const [mode, setMode] = useState<"atlas" | "custom">("atlas");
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#161614]/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-md border border-[#161614] bg-[#FAF8F4] text-[#161614] shadow-[8px_8px_0px_#161614]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4CCC0] bg-[#F1ECE2] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <Compass className="h-5 w-5 text-[#1B4D3E]" />
            <div>
              <h2 className="font-serif text-lg font-bold tracking-tight">
                Atlas Cerita Rakyat Nusantara
              </h2>
              <p className="text-xs text-[#635E55]">
                Jelajahi kisah langka dari berbagai pulau atau digitalisasi cerita lisan daerahmu sendiri.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded border border-[#D4CCC0] bg-[#FAF8F4] p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setMode("atlas")}
                className={`rounded-xs px-3 py-1 transition ${
                  mode === "atlas"
                    ? "bg-[#1B4D3E] text-[#FAF8F4]"
                    : "text-[#635E55] hover:text-[#161614]"
                }`}
              >
                Peta Pustaka
              </button>
              <button
                type="button"
                onClick={() => setMode("custom")}
                className={`rounded-xs px-3 py-1 transition ${
                  mode === "custom"
                    ? "bg-[#1B4D3E] text-[#FAF8F4]"
                    : "text-[#635E55] hover:text-[#161614]"
                }`}
              >
                Angkat Cerita Daerah
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup atlas"
              className="rounded border border-transparent p-1.5 text-[#635E55] hover:border-[#D4CCC0] hover:bg-[#FAF8F4] hover:text-[#161614]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {mode === "atlas" ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:flex-row">
            {/* Left: Interactive Archipelago Map + List */}
            <div className="flex flex-col border-b border-[#D4CCC0] md:w-[55%] md:border-r md:border-b-0">
              {/* Stylized Interactive SVG Map */}
              <div className="border-b border-[#D4CCC0] bg-[#ECE7DD] p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#635E55]">
                    Klik pulau untuk menyaring cerita
                  </span>
                  <button
                    type="button"
                    onClick={() => setIslandFilter("all")}
                    className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                      islandFilter === "all"
                        ? "border-[#161614] bg-[#161614] text-[#FAF8F4]"
                        : "border-[#D4CCC0] bg-[#FAF8F4] text-[#635E55] hover:text-[#161614]"
                    }`}
                  >
                    Tampilkan semua ({FOLKLORE_STORIES.length})
                  </button>
                </div>

                <svg
                  viewBox="0 0 640 220"
                  className="h-44 w-full rounded border border-[#D4CCC0] bg-[#E3ECF0]"
                  role="img"
                  aria-label="Peta interaktif pulau-pulau Nusantara"
                >
                  {/* Subtle ocean grid lines */}
                  <path
                    d="M0 73 H640 M0 146 H640 M160 0 V220 M320 0 V220 M480 0 V220"
                    stroke="#CBD7DE"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />

                  {/* Sumatera */}
                  <g
                    onClick={() => handleSelectIsland("sumatera")}
                    className="cursor-pointer"
                  >
                    <path
                      d="M34 40 L92 66 L142 128 L120 148 L66 102 L26 62 Z"
                      fill={islandFilter === "sumatera" ? "#1B4D3E" : "#C9C0AF"}
                      stroke="#161614"
                      strokeWidth="2"
                      className="transition hover:fill-[#2B6855]"
                    />
                    <circle cx="84" cy="96" r="5" fill="#FAF8F4" stroke="#161614" strokeWidth="1.5" />
                    <text x="84" y="164" textAnchor="middle" fontSize="11" fontWeight="700" fill="#161614">
                      Sumatera (2)
                    </text>
                  </g>

                  {/* Jawa & Bali */}
                  <g
                    onClick={() => handleSelectIsland("jawa-bali")}
                    className="cursor-pointer"
                  >
                    <path
                      d="M140 156 L278 164 L310 172 L274 184 L144 176 Z"
                      fill={islandFilter === "jawa-bali" ? "#1B4D3E" : "#C9C0AF"}
                      stroke="#161614"
                      strokeWidth="2"
                      className="transition hover:fill-[#2B6855]"
                    />
                    <circle cx="228" cy="170" r="5" fill="#FAF8F4" stroke="#161614" strokeWidth="1.5" />
                    <text x="228" y="202" textAnchor="middle" fontSize="11" fontWeight="700" fill="#161614">
                      Jawa &amp; Bali (3)
                    </text>
                  </g>

                  {/* Kalimantan */}
                  <g
                    onClick={() => handleSelectIsland("kalimantan")}
                    className="cursor-pointer"
                  >
                    <path
                      d="M190 56 L264 38 L296 76 L282 124 L208 128 L184 96 Z"
                      fill={islandFilter === "kalimantan" ? "#1B4D3E" : "#B83B24"}
                      stroke="#161614"
                      strokeWidth="2"
                      className="transition hover:opacity-90"
                    />
                    <circle cx="256" cy="86" r="5.5" fill="#FAF8F4" stroke="#161614" strokeWidth="1.5" />
                    <text x="242" y="28" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B83B24">
                      Kalimantan ★ Langka
                    </text>
                  </g>

                  {/* Sulawesi */}
                  <g
                    onClick={() => handleSelectIsland("sulawesi")}
                    className="cursor-pointer"
                  >
                    <path
                      d="M340 60 L398 54 L404 72 L366 78 L382 104 L368 134 L344 128 L348 96 L332 82 Z"
                      fill={islandFilter === "sulawesi" ? "#1B4D3E" : "#B83B24"}
                      stroke="#161614"
                      strokeWidth="2"
                      className="transition hover:opacity-90"
                    />
                    <circle cx="386" cy="64" r="5.5" fill="#FAF8F4" stroke="#161614" strokeWidth="1.5" />
                    <text x="372" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B83B24">
                      Sulawesi ★ Langka
                    </text>
                  </g>

                  {/* Maluku & Papua */}
                  <g
                    onClick={() => handleSelectIsland("maluku-papua")}
                    className="cursor-pointer"
                  >
                    <path
                      d="M440 84 L462 76 L466 112 L442 118 Z M496 76 L562 84 L616 124 L614 156 L546 140 L494 114 Z"
                      fill={islandFilter === "maluku-papua" ? "#1B4D3E" : "#B83B24"}
                      stroke="#161614"
                      strokeWidth="2"
                      className="transition hover:opacity-90"
                    />
                    <circle cx="454" cy="98" r="5" fill="#FAF8F4" stroke="#161614" strokeWidth="1.5" />
                    <circle cx="548" cy="112" r="5.5" fill="#FAF8F4" stroke="#161614" strokeWidth="1.5" />
                    <text x="536" y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="#B83B24">
                      Maluku &amp; Papua ★ 2 Langka
                    </text>
                  </g>
                </svg>
              </div>

              {/* Story Roster */}
              <div className="flex-1 divide-y divide-[#E4DDD0] overflow-y-auto">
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
                          <span className="font-serif text-sm font-bold text-[#161614]">
                            {story.title}
                          </span>
                          {story.rarity === "langka" && (
                            <span className="rounded-xs bg-[#B83B24] px-1.5 py-0.5 text-[10px] font-bold text-[#FAF8F4]">
                              Langka
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-[#635E55]">
                          <MapPin className="h-3 w-3 shrink-0" />
                          {story.region}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] font-semibold text-[#1B4D3E]">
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
                    <span className="rounded-xs border border-[#D4CCC0] bg-[#F1ECE2] px-2 py-0.5 text-xs font-semibold text-[#161614]">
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

                  <h3 className="mt-2 font-serif text-2xl font-bold text-[#161614]">
                    {selectedStory.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#635E55]">
                    Sumber budaya: {selectedStory.oralSource}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-[#2C2A26]">
                  {selectedStory.summary}
                </p>

                <div className="border-t border-[#E4DDD0] pt-3">
                  <h4 className="text-xs font-bold text-[#1B4D3E]">
                    Fakta Numerasi Daerah
                  </h4>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#2C2A26]">
                    {selectedStory.numerasiFacts.map((fact, idx) => (
                      <li key={idx}>{fact}</li>
                    ))}
                  </ul>
                </div>

                {selectedStory.glossary.length > 0 && (
                  <div className="border-t border-[#E4DDD0] pt-3">
                    <h4 className="text-xs font-bold text-[#161614]">
                      Glosarium Istilah Lokal
                    </h4>
                    <dl className="mt-1.5 space-y-1.5 text-xs">
                      {selectedStory.glossary.map((g) => (
                        <div key={g.term} className="flex gap-2">
                          <dt className="shrink-0 font-bold text-[#161614]">
                            {g.term}:
                          </dt>
                          <dd className="text-[#635E55]">{g.meaning}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                <div className="rounded border border-[#D4CCC0] bg-[#F1ECE2] p-3 text-xs">
                  <span className="font-bold text-[#161614]">Tantangan Literasi: </span>
                  <span className="text-[#2C2A26]">{selectedStory.literasiPrompt}</span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2 border-t border-[#D4CCC0] pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded border border-[#D4CCC0] px-4 py-2 text-xs font-semibold text-[#635E55] hover:bg-[#F1ECE2] hover:text-[#161614]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectStory(selectedStory.id);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 rounded bg-[#1B4D3E] px-4 py-2 text-xs font-bold text-[#FAF8F4] hover:bg-[#153D31]"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Buka di Meja Studio
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Custom Folklore Builder Wizard */
          <form
            onSubmit={handleCustomSubmit}
            className="flex-1 overflow-y-auto p-6"
          >
            <div className="mx-auto max-w-2xl space-y-4">
              <div className="flex items-start gap-3 rounded border border-[#D4CCC0] bg-[#F1ECE2] p-3.5 text-xs text-[#2C2A26]">
                <Feather className="mt-0.5 h-4 w-4 shrink-0 text-[#B83B24]" />
                <p>
                  Punya cerita rakyat langka dari keluarga atau arsip daerah setempat?
                  Isi kerangka di bawah untuk langsung menghasilkan <strong>komik 2 halaman</strong> yang siap diedit dan dibacakan di LENTERA Studio.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="font-semibold text-[#161614]">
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
                    className="mt-1 w-full rounded border border-[#D4CCC0] bg-white px-3 py-2 text-xs focus:border-[#1B4D3E] focus:outline-none"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-[#161614]">
                    Asal Daerah / Provinsi
                  </span>
                  <input
                    type="text"
                    placeholder="Contoh: Jayapura, Papua"
                    value={customForm.region}
                    onChange={(e) =>
                      setCustomForm((f) => ({ ...f, region: e.target.value }))
                    }
                    className="mt-1 w-full rounded border border-[#D4CCC0] bg-white px-3 py-2 text-xs focus:border-[#1B4D3E] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block text-xs">
                <span className="font-semibold text-[#161614]">
                  Sumber Lisan / Narasumber
                </span>
                <input
                  type="text"
                  placeholder="Contoh: Tutur Lisan Kakek / Arsip Perpustakaan Daerah"
                  value={customForm.oralSource}
                  onChange={(e) =>
                    setCustomForm((f) => ({ ...f, oralSource: e.target.value }))
                  }
                  className="mt-1 w-full rounded border border-[#D4CCC0] bg-white px-3 py-2 text-xs focus:border-[#1B4D3E] focus:outline-none"
                />
              </label>

              <label className="block text-xs">
                <span className="font-semibold text-[#161614]">
                  Ringkasan Pembuka Cerita
                </span>
                <textarea
                  rows={3}
                  placeholder="Tuliskan tokoh utama, latar tempat, dan awal konflik cerita..."
                  value={customForm.summary}
                  onChange={(e) =>
                    setCustomForm((f) => ({ ...f, summary: e.target.value }))
                  }
                  className="mt-1 w-full rounded border border-[#D4CCC0] bg-white px-3 py-2 text-xs focus:border-[#1B4D3E] focus:outline-none"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="font-semibold text-[#161614]">
                    Fakta Numerasi / Geografis Daerah
                  </span>
                  <input
                    type="text"
                    placeholder="Contoh: Luas danau ±9.360 ha dengan 22 pulau"
                    value={customForm.numerasiFact}
                    onChange={(e) =>
                      setCustomForm((f) => ({ ...f, numerasiFact: e.target.value }))
                    }
                    className="mt-1 w-full rounded border border-[#D4CCC0] bg-white px-3 py-2 text-xs focus:border-[#1B4D3E] focus:outline-none"
                  />
                </label>

                <label className="block text-xs">
                  <span className="font-semibold text-[#161614]">Pesan Moral</span>
                  <input
                    type="text"
                    placeholder="Contoh: Gotong royong menjaga alam"
                    value={customForm.moral}
                    onChange={(e) =>
                      setCustomForm((f) => ({ ...f, moral: e.target.value }))
                    }
                    className="mt-1 w-full rounded border border-[#D4CCC0] bg-white px-3 py-2 text-xs focus:border-[#1B4D3E] focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[#D4CCC0] pt-4">
                <button
                  type="button"
                  onClick={() => setMode("atlas")}
                  className="rounded border border-[#D4CCC0] px-4 py-2 text-xs font-semibold text-[#635E55] hover:bg-[#F1ECE2]"
                >
                  Kembali ke Peta
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded bg-[#B83B24] px-4 py-2 text-xs font-bold text-[#FAF8F4] hover:bg-[#992F1C]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Buat Komik 2 Halaman
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
