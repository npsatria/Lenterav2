"use client";

import React, { useEffect, useState } from "react";
import {
  AlignLeft,
  BookOpen,
  ChevronDown,
  Cloud,
  Compass,
  Grid2x2,
  ImagePlus,
  MessageCircle,
  MessageSquarePlus,
  PanelLeftClose,
  PanelLeftOpen,
  SlidersHorizontal,
  Type,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { FOLKLORE_IMAGES, FOLKLORE_STORIES } from "../data/ceritaRakyat";
import { STICKER_CATALOG } from "../data/stiker";
import { PAGE_PRESETS, PANEL_LAYOUT_META } from "../lib/hitunganKanvas";
import {
  clearUploadedAssets,
  readUploadedAssets,
  recordUploadedAsset,
  uploadImageToCloudflareR2,
  uploadImageToCloudinary,
  validateUploadImageFile,
  type UploadedCloudAsset,
} from "../lib/alurAwal";
import type {
  BubbleStyle,
  NewStudioLayer,
  PagePresetId,
  PanelLayoutId,
  StudioDocument,
} from "../types/tipeStudio";

type LeftTab = "cerita" | "panel" | "aset" | "teks";
type AssetSubTab = "ilustrasi" | "stiker" | "unggah";

interface LeftSidebarProps {
  open: boolean;
  onToggleOpen: (next: boolean) => void;
  hasConsented?: boolean;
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

function PanelLayoutThumbnail({ layoutId }: { layoutId: PanelLayoutId }) {
  const stroke = "currentColor";
  if (layoutId === "single-poster") {
    return (
      <svg viewBox="0 0 36 44" className="h-9 w-7 shrink-0" fill="none">
        <rect x="3" y="3" width="30" height="38" rx="2" stroke={stroke} strokeWidth="2" />
      </svg>
    );
  }
  if (layoutId === "strip-3") {
    return (
      <svg viewBox="0 0 36 44" className="h-9 w-7 shrink-0" fill="none">
        <rect x="3" y="3" width="30" height="10" rx="1.5" stroke={stroke} strokeWidth="1.8" />
        <rect x="3" y="17" width="30" height="10" rx="1.5" stroke={stroke} strokeWidth="1.8" />
        <rect x="3" y="31" width="30" height="10" rx="1.5" stroke={stroke} strokeWidth="1.8" />
      </svg>
    );
  }
  if (layoutId === "grid-2x2") {
    return (
      <svg viewBox="0 0 36 44" className="h-9 w-7 shrink-0" fill="none">
        <rect x="3" y="3" width="13.5" height="17" rx="1.5" stroke={stroke} strokeWidth="1.8" />
        <rect x="19.5" y="3" width="13.5" height="17" rx="1.5" stroke={stroke} strokeWidth="1.8" />
        <rect x="3" y="24" width="13.5" height="17" rx="1.5" stroke={stroke} strokeWidth="1.8" />
        <rect x="19.5" y="24" width="13.5" height="17" rx="1.5" stroke={stroke} strokeWidth="1.8" />
      </svg>
    );
  }
  if (layoutId === "comic-4") {
    return (
      <svg viewBox="0 0 36 44" className="h-9 w-7 shrink-0" fill="none">
        <rect x="3" y="3" width="30" height="12" rx="1.5" stroke={stroke} strokeWidth="1.8" />
        <rect x="3" y="18" width="13.5" height="11" rx="1.5" stroke={stroke} strokeWidth="1.8" />
        <rect x="19.5" y="18" width="13.5" height="11" rx="1.5" stroke={stroke} strokeWidth="1.8" />
        <rect x="3" y="32" width="30" height="9" rx="1.5" stroke={stroke} strokeWidth="1.8" />
      </svg>
    );
  }
  if (layoutId === "asymmetric-5") {
    return (
      <svg viewBox="0 0 36 44" className="h-9 w-7 shrink-0" fill="none">
        <rect x="3" y="3" width="19" height="13" rx="1.5" stroke={stroke} strokeWidth="1.8" />
        <rect x="25" y="3" width="8" height="13" rx="1.5" stroke={stroke} strokeWidth="1.8" />
        <rect x="3" y="19" width="13.5" height="11" rx="1.5" stroke={stroke} strokeWidth="1.8" />
        <rect x="19.5" y="19" width="13.5" height="11" rx="1.5" stroke={stroke} strokeWidth="1.8" />
        <rect x="3" y="33" width="30" height="8" rx="1.5" stroke={stroke} strokeWidth="1.8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 44" className="h-9 w-7 shrink-0" fill="none">
      <rect x="3" y="3" width="13.5" height="10.5" rx="1.5" stroke={stroke} strokeWidth="1.8" />
      <rect x="19.5" y="3" width="13.5" height="10.5" rx="1.5" stroke={stroke} strokeWidth="1.8" />
      <rect x="3" y="16.5" width="13.5" height="10.5" rx="1.5" stroke={stroke} strokeWidth="1.8" />
      <rect x="19.5" y="16.5" width="13.5" height="10.5" rx="1.5" stroke={stroke} strokeWidth="1.8" />
      <rect x="3" y="30" width="13.5" height="11" rx="1.5" stroke={stroke} strokeWidth="1.8" />
      <rect x="19.5" y="30" width="13.5" height="11" rx="1.5" stroke={stroke} strokeWidth="1.8" />
    </svg>
  );
}

export function LeftSidebar({
  open,
  onToggleOpen,
  hasConsented = false,
  doc,
  onOpenAtlas,
  onLoadStory,
  onSetPreset,
  onSetLayout,
  onUpdateMeta,
  onAddLayer,
}: LeftSidebarProps) {
  const [tab, setTab] = useState<LeftTab>("cerita");
  const [assetSubTab, setAssetSubTab] = useState<AssetSubTab>("ilustrasi");
  const [precisionOpen, setPrecisionOpen] = useState(false);
  const [assetFilter, setAssetFilter] = useState<string>("all");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [cloudAssets, setCloudAssets] = useState<UploadedCloudAsset[]>([]);

  const cloudinaryCloudName =
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ?? "";
  const cloudinaryUploadPreset =
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET?.trim() ?? "";
  const hasCloudinary = Boolean(cloudinaryCloudName && cloudinaryUploadPreset);
  const r2Endpoint =
    process.env.NEXT_PUBLIC_R2_UPLOAD_ENDPOINT?.trim() ?? "";
  const activeCloudProvider = hasCloudinary
    ? "cloudinary"
    : r2Endpoint
    ? "r2"
    : null;

  useEffect(() => {
    setCloudAssets(readUploadedAssets());
  }, []);

  function uid(prefix: string) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
  }

  function handleRailClick(nextTab: LeftTab) {
    if (open && tab === nextTab) {
      onToggleOpen(false);
      return;
    }
    setTab(nextTab);
    onToggleOpen(true);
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

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setUploadNotice(null);

    const validationError = validateUploadImageFile(file);
    if (validationError) {
      setUploadError(validationError);
      e.target.value = "";
      return;
    }

    if (activeCloudProvider === "cloudinary") {
      setUploading(true);
      try {
        const asset = await uploadImageToCloudinary(
          file,
          cloudinaryCloudName,
          cloudinaryUploadPreset
        );
        addImageAsset(asset.publicUrl, asset.name);
        const next = recordUploadedAsset(asset, hasConsented);
        setCloudAssets(next);
        setUploadNotice("Gambar tersimpan di Cloudinary.");
      } catch (err) {
        setUploadError(
          err instanceof Error
            ? err.message
            : "Gagal mengunggah gambar ke Cloudinary."
        );
      } finally {
        setUploading(false);
        e.target.value = "";
      }
      return;
    }

    if (activeCloudProvider === "r2") {
      setUploading(true);
      try {
        const asset = await uploadImageToCloudflareR2(file, r2Endpoint);
        addImageAsset(asset.publicUrl, asset.name);
        const next = recordUploadedAsset(asset, hasConsented);
        setCloudAssets(next);
        setUploadNotice("Gambar tersimpan di Cloudflare R2.");
      } catch (err) {
        setUploadError(
          err instanceof Error
            ? err.message
            : "Gagal unggah ke Cloudflare R2."
        );
      } finally {
        setUploading(false);
        e.target.value = "";
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        addImageAsset(reader.result, file.name.replace(/\.[^.]+$/, ""));
        setUploadNotice(
          "Mode lokal browser. Isi NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME dan NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET untuk simpan ke Cloudinary."
        );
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
        textCol: "#171717",
        stroke: "#171717",
      },
      thought: {
        label: "Balon Pikiran",
        text: "Apa yang harus kulakukan sekarang?",
        fill: "#FAF8F4",
        textCol: "#171717",
        stroke: "#171717",
      },
      shout: {
        label: "Balon Teriak",
        text: "Awas! Bahaya mendekat!",
        fill: "#FEF08A",
        textCol: "#B83B24",
        stroke: "#171717",
      },
      narration: {
        label: "Kotak Narasi",
        text: "Tulis narasi adegan atau keterangan tempat.",
        fill: "#F1ECE2",
        textCol: "#171717",
        stroke: "#171717",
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
        color: "#171717",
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
        color: "#171717",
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

  const tabs: {
    id: LeftTab;
    label: string;
    heading: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: "cerita",
      label: "Cerita",
      heading: "Pustaka Cerita",
      icon: <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
    },
    {
      id: "panel",
      label: "Panel",
      heading: "Susunan Panel",
      icon: <Grid2x2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
    },
    {
      id: "aset",
      label: "Aset",
      heading: "Ilustrasi & Stiker",
      icon: <ImagePlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
    },
    {
      id: "teks",
      label: "Dialog",
      heading: "Balon & Teks",
      icon: <MessageSquarePlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
    },
  ];

  const activeTabMeta = tabs.find((t) => t.id === tab)!;

  return (
    <aside className="flex shrink-0 border-r border-white/11 bg-[#141414] text-[#FAFAFA]">
      {/* Icon Rail Permanen 56px (Jakob's Law & Fitts's Law) */}
      <nav
        aria-label="Alat penyusun komik"
        className="flex w-14 shrink-0 flex-col justify-between border-r border-white/11 bg-[#171717] py-2"
      >
        <div className="space-y-1 px-1">
          {tabs.map((t) => {
            const isSelected = open && tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleRailClick(t.id)}
                aria-label={t.heading}
                aria-pressed={isSelected}
                title={t.heading}
                className={`relative flex min-h-[48px] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-[10px] font-medium transition-colors ${
                  isSelected
                    ? "bg-[#262626] font-semibold text-[#FAFAFA]"
                    : "text-white/60 hover:bg-[#262626]/60 hover:text-[#FAFAFA]"
                }`}
              >
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-2 left-0 w-0.5 rounded-r bg-[#E5E5E5]"
                  />
                )}
                {t.icon}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="px-1">
          <button
            type="button"
            onClick={() => onToggleOpen(!open)}
            aria-label={open ? "Ciutkan panel alat" : "Bentangkan panel alat"}
            title={open ? "Ciutkan laci alat" : "Bentangkan laci alat"}
            className="flex min-h-[40px] w-full cursor-pointer items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-[#262626] hover:text-[#FAFAFA]"
          >
            {open ? (
              <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Expandable Dark Drawer */}
      {open && (
        <div className="flex w-72 shrink-0 flex-col bg-[#141414]">
          <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/11 px-4">
            <h2 className="font-heading text-sm font-semibold text-[#FAFAFA]">
              {activeTabMeta.heading}
            </h2>
            <button
              type="button"
              onClick={() => onToggleOpen(false)}
              aria-label="Tutup laci alat"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/60 transition-colors hover:bg-[#262626] hover:text-[#FAFAFA]"
            >
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {tab === "cerita" && (
              <>
                <button
                  type="button"
                  onClick={onOpenAtlas}
                  className="flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#E5E5E5] px-4 py-2 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90"
                >
                  <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Buka peta &amp; tambah cerita</span>
                </button>

                {activeStory && (
                  <div className="space-y-2.5 border-b border-white/11 pb-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#00D294]">
                        {activeStory.region}
                      </span>
                      {activeStory.rarity === "langka" && (
                        <span className="font-ui-mono rounded-full bg-[#FCBB00] px-2 py-0.5 text-[10px] font-semibold text-[#171717]">
                          LANGKA
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-white/80">
                      <strong className="text-[#FAFAFA]">Tantangan literasi:</strong>{" "}
                      {activeStory.literasiPrompt}
                    </p>
                    <div className="rounded-xl border border-white/11 bg-[#171717] p-3 text-[11px] text-white/70">
                      <div className="font-semibold text-[#FAFAFA]">Fakta numerasi:</div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4">
                        {activeStory.numerasiFacts.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="text-xs font-semibold text-[#FAFAFA]">
                    Pustaka cepat ({FOLKLORE_STORIES.length} cerita)
                  </h3>
                  <div className="mt-2 divide-y divide-white/11 border-y border-white/11">
                    {FOLKLORE_STORIES.map((story) => {
                      const active = story.id === doc.storyId;
                      return (
                        <div
                          key={story.id}
                          className={`py-2.5 transition ${
                            active ? "-mx-2 rounded-lg bg-[#171717] px-2" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-heading text-xs font-semibold text-[#FAFAFA]">
                              {story.title}
                            </span>
                            {story.rarity === "langka" && (
                              <span className="font-ui-mono shrink-0 rounded-full bg-[#FCBB00]/20 px-2 py-0.5 text-[10px] font-semibold text-[#FCBB00]">
                                Langka
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-white/60">
                            {story.region}
                          </p>
                          <button
                            type="button"
                            onClick={() => onLoadStory(story.id)}
                            className="mt-1.5 min-h-[28px] cursor-pointer text-[11px] font-semibold text-[#00D294] hover:underline"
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
                  <h3 className="text-xs font-semibold text-[#FAFAFA]">
                    Ukuran &amp; rasio halaman
                  </h3>
                  <div className="mt-2 space-y-1.5">
                    {Object.values(PAGE_PRESETS).map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onSetPreset(preset.id)}
                        className={`flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                          doc.presetId === preset.id
                            ? "border-[#E5E5E5] bg-[#262626] font-semibold text-[#FAFAFA]"
                            : "border-white/11 bg-[#171717] text-white/80 hover:bg-[#262626]"
                        }`}
                      >
                        <span>{preset.label}</span>
                        <span className="font-ui-mono text-[10px] text-white/60">
                          {preset.width}×{preset.height}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-white/11 pt-3">
                  <h3 className="text-xs font-semibold text-[#FAFAFA]">
                    Susunan panel komik
                  </h3>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {PANEL_LAYOUT_META.map((lay) => {
                      const active = doc.layoutId === lay.id;
                      return (
                        <button
                          key={lay.id}
                          type="button"
                          onClick={() => onSetLayout(lay.id)}
                          className={`flex min-h-[72px] cursor-pointer flex-col items-start justify-between gap-2 rounded-xl border p-2.5 text-left text-xs transition ${
                            active
                              ? "border-[#E5E5E5] bg-[#262626] text-[#FAFAFA]"
                              : "border-white/11 bg-[#171717] text-white/80 hover:bg-[#262626]"
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <PanelLayoutThumbnail layoutId={lay.id} />
                            <span className="font-ui-mono rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-white/65">
                              {lay.count} panel
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold leading-snug">
                            {lay.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-white/11 pt-3">
                  <h3 className="text-xs font-semibold text-[#FAFAFA]">Warna kertas</h3>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {BG_SWATCHES.map((sw) => (
                      <button
                        key={sw.hex}
                        type="button"
                        onClick={() => onUpdateMeta({ background: sw.hex })}
                        className={`flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] transition ${
                          doc.background === sw.hex
                            ? "border-[#E5E5E5] bg-[#262626] font-semibold text-[#FAFAFA]"
                            : "border-white/11 bg-[#171717] text-white/75 hover:bg-[#262626]"
                        }`}
                      >
                        <span
                          style={{ backgroundColor: sw.hex }}
                          className="h-3 w-3 shrink-0 rounded-full border border-white/30"
                        />
                        <span className="truncate">{sw.label.split(" ")[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Hick's Law: Pengaturan presisi terlipat default */}
                <div className="border-t border-white/11 pt-3">
                  <button
                    type="button"
                    onClick={() => setPrecisionOpen((v) => !v)}
                    aria-expanded={precisionOpen}
                    className="flex min-h-[38px] w-full cursor-pointer items-center justify-between rounded-xl border border-white/11 bg-[#171717] px-3 py-1.5 text-xs font-semibold text-[#FAFAFA] hover:bg-[#262626]"
                  >
                    <span className="flex items-center gap-1.5">
                      <SlidersHorizontal
                        className="h-3.5 w-3.5 text-white/60"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      Pengaturan presisi
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-white/60 transition-transform ${
                        precisionOpen ? "rotate-180" : ""
                      }`}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </button>

                  {precisionOpen && (
                    <div className="mt-2.5 space-y-3 rounded-xl border border-white/11 bg-[#171717] p-3">
                      <div>
                        <div className="flex justify-between text-xs">
                          <span className="text-white/60">Skala grid</span>
                          <span className="font-ui-mono font-semibold text-[#FAFAFA]">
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
                          className="mt-1 w-full accent-[#E5E5E5]"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs">
                          <span className="text-white/60">Jarak panel</span>
                          <span className="font-ui-mono font-semibold text-[#FAFAFA]">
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
                          className="mt-1 w-full accent-[#E5E5E5]"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs">
                          <span className="text-white/60">Margin aman cetak</span>
                          <span className="font-ui-mono font-semibold text-[#FAFAFA]">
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
                          className="mt-1 w-full accent-[#E5E5E5]"
                        />
                      </div>

                      <label className="flex cursor-pointer items-center justify-between text-xs text-[#FAFAFA]">
                        <span>Aktifkan snap ke grid</span>
                        <input
                          type="checkbox"
                          checked={doc.snapToGrid}
                          onChange={(e) =>
                            onUpdateMeta({ snapToGrid: e.target.checked })
                          }
                          className="h-4 w-4 accent-[#E5E5E5]"
                        />
                      </label>
                    </div>
                  )}
                </div>
              </>
            )}

            {tab === "aset" && (
              <>
                <div
                  role="tablist"
                  aria-label="Kategori aset visual"
                  className="grid grid-cols-3 gap-1 rounded-full bg-[#262626] p-1"
                >
                  {(
                    [
                      ["ilustrasi", "Ilustrasi"],
                      ["stiker", "Stiker"],
                      ["unggah", "Unggah"],
                    ] as const
                  ).map(([subId, subLabel]) => (
                    <button
                      key={subId}
                      type="button"
                      role="tab"
                      aria-selected={assetSubTab === subId}
                      onClick={() => setAssetSubTab(subId)}
                      className={`min-h-[34px] cursor-pointer rounded-full text-xs font-medium transition ${
                        assetSubTab === subId
                          ? "bg-[#E5E5E5] font-semibold text-[#171717]"
                          : "text-white/60 hover:text-[#FAFAFA]"
                      }`}
                    >
                      {subLabel}
                    </button>
                  ))}
                </div>

                {assetSubTab === "ilustrasi" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-semibold text-[#FAFAFA]">
                        Adegan ({filteredImages.length})
                      </h3>
                      <select
                        aria-label="Filter ilustrasi berdasarkan cerita"
                        value={assetFilter}
                        onChange={(e) => setAssetFilter(e.target.value)}
                        className="min-h-[32px] max-w-[150px] rounded-full border border-white/15 bg-[#171717] px-2.5 py-1 text-[11px] text-[#FAFAFA]"
                      >
                        <option value="all">Semua cerita</option>
                        {imageStoryOptions.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {filteredImages.map((img) => (
                        <button
                          key={img.id}
                          type="button"
                          onClick={() => addImageAsset(img.src, img.label)}
                          className="group cursor-pointer overflow-hidden rounded-xl border border-white/11 bg-[#171717] text-left transition-colors hover:border-white/30"
                        >
                          <img
                            src={img.src}
                            alt={img.label}
                            loading="lazy"
                            className="h-20 w-full object-cover transition group-hover:scale-105"
                          />
                          <div className="truncate px-2 py-1.5 text-[10px] font-medium text-[#FAFAFA]">
                            {img.label}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {assetSubTab === "stiker" && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-[#FAFAFA]">
                      Stiker vektor Nusantara ({STICKER_CATALOG.length})
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                      {STICKER_CATALOG.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => addSticker(st.id)}
                          className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-white/11 bg-[#171717] p-2 text-left transition-colors hover:border-white/30 hover:bg-[#262626]"
                        >
                          <div
                            className="h-8 w-8 shrink-0 rounded-md bg-[#FAF8F4] p-0.5 [&>svg]:h-full [&>svg]:w-full"
                            dangerouslySetInnerHTML={{
                              __html: st.buildSvg(
                                st.defaultPrimary,
                                st.defaultAccent
                              ),
                            }}
                          />
                          <span className="text-[11px] font-medium leading-tight text-[#FAFAFA]">
                            {st.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {assetSubTab === "unggah" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between rounded-xl border border-white/11 bg-[#171717] px-3 py-2 text-[11px]">
                      <span className="flex items-center gap-1.5 font-medium text-white/80">
                        <Cloud
                          className={`h-3.5 w-3.5 ${
                            activeCloudProvider !== null
                              ? "text-[#00D294]"
                              : "text-white/50"
                          }`}
                          aria-hidden="true"
                        />
                        {activeCloudProvider === "cloudinary"
                          ? "Cloudinary aktif · Gratis selamanya"
                          : activeCloudProvider === "r2"
                          ? "Cloudflare R2 aktif"
                          : "Mode lokal · Cloud siap disambungkan"}
                      </span>
                      <span className="text-[10px] text-white/50">
                        Maks 5 MB
                      </span>
                    </div>

                    <label
                      className={`flex min-h-[128px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/25 bg-[#171717] px-4 py-6 text-center text-xs font-semibold text-[#FAFAFA] transition-colors ${
                        uploading
                          ? "cursor-wait opacity-70"
                          : "cursor-pointer hover:border-white/45 hover:bg-[#262626]"
                      }`}
                    >
                      <Upload className="h-5 w-5 text-[#E5E5E5]" strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        {uploading
                          ? activeCloudProvider === "cloudinary"
                            ? "Mengunggah ke Cloudinary..."
                            : "Mengunggah ke Cloudflare R2..."
                          : "Pilih gambar dari perangkat"}
                      </span>
                      <span className="text-[11px] font-normal text-white/60">
                        Mendukung PNG, JPG, dan WebP
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        disabled={uploading}
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>

                    {uploadError && (
                      <p className="rounded-xl border border-[#B83B24]/50 bg-[#B83B24]/15 px-3 py-2 text-[11px] text-[#FCA5A5]">
                        {uploadError}
                      </p>
                    )}

                    {uploadNotice && (
                      <p className="rounded-xl border border-[#00D294]/30 bg-[#00D294]/10 px-3 py-2 text-[11px] text-[#A7F3D0]">
                        {uploadNotice}
                      </p>
                    )}

                    {cloudAssets.length > 0 && (
                      <div className="space-y-2 border-t border-white/11 pt-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-white/80">
                            Tersimpan di Cloud ({cloudAssets.length})
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              clearUploadedAssets();
                              setCloudAssets([]);
                            }}
                            className="cursor-pointer text-[11px] text-white/55 hover:text-white"
                          >
                            Hapus riwayat
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {cloudAssets.map((item) => (
                            <button
                              key={item.publicUrl}
                              type="button"
                              onClick={() =>
                                addImageAsset(item.publicUrl, item.name)
                              }
                              className="group cursor-pointer overflow-hidden rounded-xl border border-white/11 bg-[#171717] text-left transition-colors hover:border-white/30"
                            >
                              <img
                                src={item.publicUrl}
                                alt={item.name}
                                loading="lazy"
                                className="h-16 w-full object-cover transition-transform duration-200 group-hover:scale-105"
                              />
                              <div className="truncate px-2 py-1 text-[10px] font-medium text-[#E5E5E5]">
                                {item.name}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {tab === "teks" && (
              <>
                <div>
                  <h3 className="text-xs font-semibold text-[#FAFAFA]">
                    Balon dialog &amp; narasi
                  </h3>
                  <div className="mt-2 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => addBubble("speech")}
                      className="flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-xl border border-white/11 bg-[#171717] px-3 py-2 text-left text-xs font-medium text-[#FAFAFA] hover:bg-[#262626]"
                    >
                      <MessageCircle className="h-4 w-4 text-[#E5E5E5]" strokeWidth={1.75} aria-hidden="true" />
                      <span>Balon bicara</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => addBubble("thought")}
                      className="flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-xl border border-white/11 bg-[#171717] px-3 py-2 text-left text-xs font-medium text-[#FAFAFA] hover:bg-[#262626]"
                    >
                      <Cloud className="h-4 w-4 text-white/75" strokeWidth={1.75} aria-hidden="true" />
                      <span>Balon pikiran</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => addBubble("shout")}
                      className="flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-xl border border-white/11 bg-[#171717] px-3 py-2 text-left text-xs font-medium text-[#FAFAFA] hover:bg-[#262626]"
                    >
                      <Zap className="h-4 w-4 text-[#FCBB00]" strokeWidth={1.75} aria-hidden="true" />
                      <span>Balon teriak</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => addBubble("narration")}
                      className="flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-xl border border-white/11 bg-[#171717] px-3 py-2 text-left text-xs font-medium text-[#FAFAFA] hover:bg-[#262626]"
                    >
                      <AlignLeft className="h-4 w-4 text-[#00D294]" strokeWidth={1.75} aria-hidden="true" />
                      <span>Kotak narasi</span>
                    </button>
                  </div>
                </div>

                <div className="border-t border-white/11 pt-3">
                  <h3 className="text-xs font-semibold text-[#FAFAFA]">
                    Teks poster &amp; catatan
                  </h3>
                  <div className="mt-2 space-y-1.5">
                    {(
                      [
                        ["title", "Tambah judul"],
                        ["subtitle", "Tambah sub-judul"],
                        ["badge", "Tambah pita label"],
                        ["body", "Tambah catatan"],
                      ] as const
                    ).map(([variant, label]) => (
                      <button
                        key={variant}
                        type="button"
                        onClick={() => addText(variant)}
                        className="flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 rounded-xl border border-white/11 bg-[#171717] px-3 py-2 text-left text-xs font-medium text-[#FAFAFA] hover:bg-[#262626]"
                      >
                        <Type className="h-4 w-4 text-white/70" strokeWidth={1.75} aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <p className="rounded-xl border border-white/11 bg-[#171717] p-3 text-xs text-white/60">
                  Klik ganda teks atau balon di kanvas untuk langsung mengeditnya.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
