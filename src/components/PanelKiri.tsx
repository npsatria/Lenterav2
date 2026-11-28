"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Compass,
  Grid2x2,
  ImagePlus,
  MessageSquarePlus,
  Type,
  Upload,
} from "lucide-react";
import { FOLKLORE_IMAGES, FOLKLORE_STORIES } from "../data/ceritaRakyat";
import { STICKER_CATALOG } from "../data/stiker";
import { PAGE_PRESETS, PANEL_LAYOUT_META } from "../lib/hitunganKanvas";
import type {
  BubbleStyle,
  NewStudioLayer,
  PagePresetId,
  PanelLayoutId,
  StudioDocument,
} from "../types/tipeStudio";

type LeftTab = "cerita" | "panel" | "aset" | "teks";

interface LeftSidebarProps {
  doc: StudioDocument;
  onOpenAtlas: () => void;
  onLoadStory: (storyId: string) => void;
  onSetPreset: (presetId: PagePresetId) => void;
  onSetLayout: (layoutId: PanelLayoutId) => void;
  onUpdateMeta: (
    patch: Partial<
      Pick<
        StudioDocument,
        "background" | "gridSize" | "gutter" | "safeMargin" | "snapToGrid"
      >
    >
  ) => void;
  onAddLayer: (layer: NewStudioLayer) => void;
}

const BG_SWATCHES = [
  { label: "Kertas Arsip", hex: "#FAF8F4" },
  { label: "Lontar Hangat", hex: "#F5F1E8" },
  { label: "Terakota Pucat", hex: "#F6EAE4" },
  { label: "Hijau Toba", hex: "#F2F7F5" },
  { label: "Putih Bersih", hex: "#FFFFFF" },
  { label: "Tinta Malam", hex: "#1C1917" },
];

export function LeftSidebar({
  doc,
  onOpenAtlas,
  onLoadStory,
  onSetPreset,
  onSetLayout,
  onUpdateMeta,
  onAddLayer,
}: LeftSidebarProps) {
  const [tab, setTab] = useState<LeftTab>("cerita");
  const [assetFilter, setAssetFilter] = useState<string>("all");

  function uid(prefix: string) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
  }

  function addImageAsset(src: string, name: string) {
    const targetPanel = doc.panels[0];
    onAddLayer({
      id: uid("img"),
      type: "image",
      name,
      x: targetPanel ? targetPanel.x + 8 : 60,
      y: targetPanel ? targetPanel.y + 8 : 160,
      w: targetPanel ? Math.min(340, targetPanel.w - 16) : 300,
      h: targetPanel ? Math.min(260, targetPanel.h - 16) : 240,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      src,
      fit: "cover",
    });
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        addImageAsset(reader.result, file.name.replace(/\.[^.]+$/, ""));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function addSticker(stickerId: string) {
    const def = STICKER_CATALOG.find((s) => s.id === stickerId)!;
    onAddLayer({
      id: uid("st"),
      type: "sticker",
      name: def.label,
      x: Math.round(doc.width / 2 - 75),
      y: Math.round(doc.height / 2 - 75),
      w: 150,
      h: 150,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      stickerId: def.id,
      primaryColor: def.defaultPrimary,
      accentColor: def.defaultAccent,
    });
  }

  function addBubble(style: BubbleStyle) {
    const defaults: Record<
      BubbleStyle,
      { label: string; text: string; fill: string; textCol: string; stroke: string }
    > = {
      speech: {
        label: "Balon Bicara",
        text: "Tulis dialog tokoh di sini.",
        fill: "#FFFFFF",
        textCol: "#161614",
        stroke: "#161614",
      },
      thought: {
        label: "Balon Pikiran",
        text: "Apa yang harus kulakukan sekarang?",
        fill: "#FFFFFF",
        textCol: "#161614",
        stroke: "#161614",
      },
      shout: {
        label: "Balon Teriak",
        text: "Awas! Bahaya mendekat!",
        fill: "#FEF08A",
        textCol: "#B83B24",
        stroke: "#161614",
      },
      narration: {
        label: "Kotak Narasi",
        text: "Tulis narasi adegan atau keterangan tempat.",
        fill: "#F1ECE2",
        textCol: "#161614",
        stroke: "#161614",
      },
    };
    const d = defaults[style];
    onAddLayer({
      id: uid("bub"),
      type: "bubble",
      name: d.label,
      x: Math.round(doc.width / 2 - 120),
      y: Math.round(doc.height / 2 - 45),
      w: 240,
      h: 90,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      bubbleStyle: style,
      tailDir: style === "narration" ? "none" : "bl",
      text: d.text,
      fontSize: 13,
      textColor: d.textCol,
      fillColor: d.fill,
      strokeColor: d.stroke,
    });
  }

  function addText(variant: "title" | "subtitle" | "badge" | "body") {
    if (variant === "title") {
      onAddLayer({
        id: uid("txt"),
        type: "text",
        name: "Judul",
        x: doc.safeMargin,
        y: doc.safeMargin,
        w: 480,
        h: 52,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: "Judul cerita Nusantara",
        fontFamily: "display",
        fontSize: 28,
        fontWeight: 800,
        color: "#161614",
        bgColor: "transparent",
        align: "left",
        uppercase: true,
      });
    } else if (variant === "subtitle") {
      onAddLayer({
        id: uid("txt"),
        type: "text",
        name: "Sub-judul",
        x: doc.safeMargin,
        y: doc.safeMargin + 54,
        w: 480,
        h: 34,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: "Asal daerah dan ringkasan singkat",
        fontFamily: "subtitle",
        fontSize: 18,
        fontWeight: 700,
        color: "#5C574F",
        bgColor: "transparent",
        align: "left",
        uppercase: false,
      });
    } else if (variant === "badge") {
      onAddLayer({
        id: uid("txt"),
        type: "text",
        name: "Label pita",
        x: doc.safeMargin,
        y: 100,
        w: 360,
        h: 28,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: "Program LENTERA · Cerita rakyat",
        fontFamily: "mono",
        fontSize: 12,
        fontWeight: 700,
        color: "#FAF8F4",
        bgColor: "#1B4D3E",
        align: "left",
        uppercase: true,
      });
    } else {
      onAddLayer({
        id: uid("txt"),
        type: "text",
        name: "Catatan",
        x: doc.safeMargin,
        y: doc.height - 90,
        w: 420,
        h: 36,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: "Tulis pesan moral atau fakta cerita.",
        fontFamily: "sans",
        fontSize: 13,
        fontWeight: 700,
        color: "#161614",
        bgColor: "#EAE3D2",
        align: "center",
        uppercase: false,
      });
    }
  }

  const activeStory =
    FOLKLORE_STORIES.find((s) => s.id === doc.storyId) ?? null;

  const filteredImages =
    assetFilter === "all"
      ? FOLKLORE_IMAGES
      : FOLKLORE_IMAGES.filter((img) => img.storyId === assetFilter);

  const imageStoryOptions = Array.from(
    new Set(FOLKLORE_IMAGES.map((i) => i.storyId))
  ).map((sid) => ({
    id: sid,
    label: FOLKLORE_STORIES.find((s) => s.id === sid)?.title ?? sid,
  }));

  const tabs: { id: LeftTab; label: string; icon: React.ReactNode }[] = [
    { id: "cerita", label: "Cerita", icon: <BookOpen className="h-3.5 w-3.5" /> },
    { id: "panel", label: "Panel", icon: <Grid2x2 className="h-3.5 w-3.5" /> },
    { id: "aset", label: "Aset", icon: <ImagePlus className="h-3.5 w-3.5" /> },
    { id: "teks", label: "Dialog", icon: <MessageSquarePlus className="h-3.5 w-3.5" /> },
  ];

  return (
    <aside className="flex w-72 shrink-0 flex-col border-r border-[#E5E0D8] bg-[#FAF8F4]">
      {/* Tab Bar */}
      <div className="grid grid-cols-4 border-b border-[#E5E0D8] bg-[#F1ECE2]">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-block-size-[3rem] flex flex-col items-center justify-center gap-1 py-2 text-xs font-semibold transition ${
              tab === t.id
                ? "border-b-2 border-[#1B4D3E] bg-[#FAF8F4] text-[#1B4D3E]"
                : "text-[#5C574F] hover:text-[#171717]"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {tab === "cerita" && (
          <>
            <button
              type="button"
              onClick={onOpenAtlas}
              className="flex w-full items-center justify-center gap-2 rounded-sm border border-[#161614] bg-[#1B4D3E] px-3 py-2 text-xs font-bold text-[#FAF8F4] hover:bg-[#153D31] transition"
            >
              <Compass className="h-4 w-4" />
              Buka peta &amp; tambah cerita daerah
            </button>

            {activeStory && (
              <div className="space-y-2 border-b border-[#D4CCC0] pb-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1B4D3E]">
                    Konteks Aktif ({activeStory.region})
                  </span>
                  {activeStory.rarity === "langka" && (
                    <span className="rounded-xs bg-[#B83B24] px-1.5 py-0.5 text-[10px] font-bold text-[#FAF8F4]">
                      Langka
                    </span>
                  )}
                </div>
                <p className="text-xs leading-relaxed text-[#2C2A26]">
                  <strong>Tantangan literasi:</strong> {activeStory.literasiPrompt}
                </p>
                <div className="rounded-sm border border-[#D4CCC0] bg-[#F1ECE2] p-2.5 text-[11px] text-[#2C2A26]">
                  <div className="font-bold text-[#161614]">Fakta numerasi:</div>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4">
                    {activeStory.numerasiFacts.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div>
              <h2 className="text-xs font-bold text-[#161614]">
                Pustaka cepat ({FOLKLORE_STORIES.length} cerita)
              </h2>
              <div className="mt-2 divide-y divide-[#E4DDD0] border-y border-[#E4DDD0]">
                {FOLKLORE_STORIES.map((story) => {
                  const active = story.id === doc.storyId;
                  return (
                    <div
                      key={story.id}
                      className={`py-2.5 transition ${
                        active ? "bg-[#F1ECE2] px-2 -mx-2 rounded-xs" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-xs font-bold text-[#161614]">
                          {story.title}
                        </span>
                        {story.rarity === "langka" && (
                          <span className="shrink-0 rounded-xs bg-[#B83B24]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#B83B24]">
                            Langka
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#635E55]">
                        {story.region}
                      </p>
                      <button
                        type="button"
                        onClick={() => onLoadStory(story.id)}
                        className="mt-1.5 text-[11px] font-bold text-[#1B4D3E] hover:underline"
                      >
                        {active ? "Muat ulang template" : "Gunakan template ini"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {tab === "panel" && (
          <>
            <div>
              <h2 className="text-xs font-bold text-[#161614]">
                Ukuran &amp; rasio halaman
              </h2>
              <div className="mt-2 space-y-1.5">
                {Object.values(PAGE_PRESETS).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSetPreset(preset.id)}
                    className={`flex w-full items-center justify-between rounded-sm border px-3 py-2 text-left text-xs transition ${
                      doc.presetId === preset.id
                        ? "border-[#1B4D3E] bg-[#1B4D3E]/10 font-bold text-[#1B4D3E]"
                        : "border-[#D4CCC0] bg-white text-[#161614] hover:bg-[#F1ECE2]"
                    }`}
                  >
                    <span>{preset.label}</span>
                    <span className="font-mono text-[10px] tabular-nums text-[#635E55]">
                      {preset.width}×{preset.height}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[#E4DDD0] pt-3">
              <h2 className="text-xs font-bold text-[#161614]">
                Susunan panel komik
              </h2>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {PANEL_LAYOUT_META.map((lay) => (
                  <button
                    key={lay.id}
                    type="button"
                    onClick={() => onSetLayout(lay.id)}
                    className={`rounded-sm border p-2 text-left text-xs transition ${
                      doc.layoutId === lay.id
                        ? "border-[#1B4D3E] bg-[#1B4D3E]/10 text-[#1B4D3E]"
                        : "border-[#D4CCC0] bg-white text-[#161614] hover:bg-[#F1ECE2]"
                    }`}
                  >
                    <div className="font-bold">{lay.label}</div>
                    <div className="font-mono text-[10px] text-[#635E55]">
                      {lay.count} panel
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t border-[#E4DDD0] pt-3">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#2C2A26]">Skala grid</span>
                  <span className="font-mono font-bold tabular-nums text-[#1B4D3E]">
                    {doc.gridSize}px
                  </span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={32}
                  step={4}
                  value={doc.gridSize}
                  onChange={(e) =>
                    onUpdateMeta({ gridSize: Number(e.target.value) })
                  }
                  className="mt-1 w-full accent-[#1B4D3E]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#2C2A26]">Jarak panel</span>
                  <span className="font-mono font-bold tabular-nums text-[#1B4D3E]">
                    {doc.gutter}px
                  </span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={28}
                  step={2}
                  value={doc.gutter}
                  onChange={(e) =>
                    onUpdateMeta({ gutter: Number(e.target.value) })
                  }
                  className="mt-1 w-full accent-[#1B4D3E]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#2C2A26]">Margin aman cetak</span>
                  <span className="font-mono font-bold tabular-nums text-[#1B4D3E]">
                    {doc.safeMargin}px
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={64}
                  step={4}
                  value={doc.safeMargin}
                  onChange={(e) =>
                    onUpdateMeta({ safeMargin: Number(e.target.value) })
                  }
                  className="mt-1 w-full accent-[#1B4D3E]"
                />
              </div>

              <label className="flex items-center justify-between text-xs text-[#161614]">
                <span>Aktifkan snap ke grid</span>
                <input
                  type="checkbox"
                  checked={doc.snapToGrid}
                  onChange={(e) =>
                    onUpdateMeta({ snapToGrid: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#1B4D3E]"
                />
              </label>
            </div>

            <div className="border-t border-[#E4DDD0] pt-3">
              <h2 className="text-xs font-bold text-[#161614]">Warna kertas</h2>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {BG_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    onClick={() => onUpdateMeta({ background: sw.hex })}
                    className={`flex items-center gap-1.5 rounded-sm border px-2 py-1.5 text-[11px] ${
                      doc.background === sw.hex
                        ? "border-[#161614] bg-[#F1ECE2] font-bold"
                        : "border-[#D4CCC0] bg-white"
                    }`}
                  >
                    <span
                      style={{ backgroundColor: sw.hex }}
                      className="h-3 w-3 shrink-0 rounded-full border border-[#635E55]"
                    />
                    <span className="truncate">{sw.label.split(" ")[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === "aset" && (
          <>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-[#1B4D3E] bg-[#1B4D3E]/8 px-3 py-2 text-xs font-bold text-[#1B4D3E] hover:bg-[#1B4D3E]/15">
              <Upload className="h-4 w-4" />
              Unggah gambar
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <div>
              <h2 className="text-xs font-bold text-[#161614]">
                Stiker vektor Nusantara ({STICKER_CATALOG.length})
              </h2>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {STICKER_CATALOG.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => addSticker(st.id)}
                    className="flex items-center gap-2 rounded-sm border border-[#D4CCC0] bg-white p-1.5 text-left hover:border-[#1B4D3E] hover:bg-[#F1ECE2]"
                  >
                    <div
                      className="h-8 w-8 shrink-0 [&>svg]:h-full [&>svg]:w-full"
                      dangerouslySetInnerHTML={{
                        __html: st.buildSvg(st.defaultPrimary, st.defaultAccent),
                      }}
                    />
                    <span className="text-[11px] font-semibold leading-tight text-[#161614]">
                      {st.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[#E4DDD0] pt-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-bold text-[#161614]">
                  Ilustrasi cerita ({filteredImages.length})
                </h2>
                <select
                  value={assetFilter}
                  onChange={(e) => setAssetFilter(e.target.value)}
                  className="max-w-[140px] rounded-sm border border-[#D4CCC0] bg-white px-1.5 py-0.5 text-[11px] text-[#161614]"
                >
                  <option value="all">Semua</option>
                  {imageStoryOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {filteredImages.map((img) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => addImageAsset(img.src, img.label)}
                    className="group overflow-hidden rounded-sm border border-[#D4CCC0] bg-white text-left hover:border-[#1B4D3E]"
                  >
                    <img
                      src={img.src}
                      alt={img.label}
                      loading="lazy"
                      className="h-20 w-full object-cover transition group-hover:scale-105"
                    />
                    <div className="truncate px-2 py-1 text-[10px] font-semibold text-[#2C2A26]">
                      {img.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === "teks" && (
          <>
            <div>
              <h2 className="text-xs font-bold text-[#161614]">
                Balon dialog &amp; narasi
              </h2>
              <div className="mt-2 space-y-1.5">
                {(
                  [
                    ["speech", "Balon bicara"],
                    ["thought", "Balon pikiran"],
                    ["shout", "Balon teriak"],
                    ["narration", "Kotak narasi"],
                  ] as const
                ).map(([style, label]) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => addBubble(style)}
                    className="flex w-full items-center gap-2 rounded-sm border border-[#D4CCC0] bg-white px-3 py-2 text-left text-xs font-semibold text-[#161614] hover:border-[#1B4D3E] hover:bg-[#F1ECE2]"
                  >
                    <MessageSquarePlus className="h-4 w-4 text-[#1B4D3E]" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[#E4DDD0] pt-3">
              <h2 className="text-xs font-bold text-[#161614]">
                Teks poster &amp; catatan
              </h2>
              <div className="mt-2 space-y-1.5">
                <button
                  type="button"
                  onClick={() => addText("title")}
                  className="flex w-full items-center gap-2 rounded-sm border border-[#D4CCC0] bg-white px-3 py-2 text-left text-xs font-semibold text-[#161614] hover:border-[#1B4D3E] hover:bg-[#F1ECE2]"
                >
                  <Type className="h-4 w-4 text-[#1B4D3E]" />
                  Tambah judul
                </button>
                <button
                  type="button"
                  onClick={() => addText("subtitle")}
                  className="flex w-full items-center gap-2 rounded-sm border border-[#D4CCC0] bg-white px-3 py-2 text-left text-xs font-semibold text-[#161614] hover:border-[#1B4D3E] hover:bg-[#F1ECE2]"
                >
                  <Type className="h-4 w-4 text-[#1B4D3E]" />
                  Tambah sub-judul
                </button>
                <button
                  type="button"
                  onClick={() => addText("badge")}
                  className="flex w-full items-center gap-2 rounded-sm border border-[#D4CCC0] bg-white px-3 py-2 text-left text-xs font-semibold text-[#161614] hover:border-[#1B4D3E] hover:bg-[#F1ECE2]"
                >
                  <Type className="h-4 w-4 text-[#B83B24]" />
                  Tambah pita label
                </button>
                <button
                  type="button"
                  onClick={() => addText("body")}
                  className="flex w-full items-center gap-2 rounded-sm border border-[#D4CCC0] bg-white px-3 py-2 text-left text-xs font-semibold text-[#161614] hover:border-[#1B4D3E] hover:bg-[#F1ECE2]"
                >
                  <Type className="h-4 w-4 text-[#635E55]" />
                  Tambah catatan
                </button>
              </div>
            </div>

            <p className="rounded-sm border border-[#D4CCC0] bg-[#F1ECE2] p-3 text-xs text-[#635E55]">
              Klik ganda teks atau balon di kanvas untuk langsung mengeditnya.
            </p>
          </>
        )}
      </div>
    </aside>
  );
}
