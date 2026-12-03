"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  Circle,
  Copy,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Sliders,
  Trash2,
  Unlock,
} from "lucide-react";
import { computeStudioMetrics, evaluateLenteraMissions } from "../lib/hitunganKanvas";
import type {
  BubbleStyle,
  StudioDocument,
  StudioLayer,
  TailDirection,
  TextFontFamily,
} from "../types/tipeStudio";

export type RightInspectorTab = "properti" | "layer" | "misi";

interface RightInspectorProps {
  doc: StudioDocument;
  selectedId: string | null;
  activeTab?: RightInspectorTab;
  onChangeTab?: (tab: RightInspectorTab) => void;
  onSelect: (id: string | null) => void;
  onUpdateLayer: (id: string, patch: Partial<StudioLayer>, record?: boolean) => void;
  onMoveOrder: (id: string, dir: "up" | "down" | "top" | "bottom") => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdateAuthor: (author: string) => void;
}

export function RightInspector({
  doc,
  selectedId,
  activeTab,
  onChangeTab,
  onSelect,
  onUpdateLayer,
  onMoveOrder,
  onDuplicate,
  onDelete,
  onUpdateAuthor,
}: RightInspectorProps) {
  const [internalTab, setInternalTab] = useState<RightInspectorTab>("properti");
  const [geometryOpen, setGeometryOpen] = useState(false);

  const currentTab = activeTab ?? internalTab;
  function setTab(next: RightInspectorTab) {
    if (onChangeTab) {
      onChangeTab(next);
    } else {
      setInternalTab(next);
    }
  }

  const metrics = computeStudioMetrics(doc);
  const missions = evaluateLenteraMissions(doc);
  const doneMissions = missions.filter((m) => m.done).length;
  const selected = doc.layers.find((l) => l.id === selectedId) ?? null;
  const sortedLayers = [...doc.layers].sort((a, b) => b.zIndex - a.zIndex);

  function snapToPanel(panelId: string) {
    if (!selected) return;
    const panel = doc.panels.find((p) => p.id === panelId);
    if (!panel) return;
    onUpdateLayer(selected.id, {
      x: panel.x + 4,
      y: panel.y + 4,
      w: panel.w - 8,
      h: panel.h - 8,
    });
  }

  return (
    <aside className="flex w-72 shrink-0 flex-col border-l border-white/11 bg-[#141414] text-[#FAFAFA]">
      {/* Jakob's Law & Hick's Law: Top 3-Way Pill Switch */}
      <div className="border-b border-white/11 bg-[#171717] p-2">
        <div
          role="tablist"
          aria-label="Tab inspektur kanan"
          className="grid grid-cols-3 gap-1 rounded-full bg-[#262626] p-1"
        >
          {(
            [
              ["properti", "Properti"],
              ["layer", `Layer (${sortedLayers.length})`],
              ["misi", `Misi ${doneMissions}/4`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={currentTab === id}
              onClick={() => setTab(id)}
              className={`min-h-[34px] cursor-pointer rounded-full px-2 text-xs font-medium transition ${
                currentTab === id
                  ? "bg-[#E5E5E5] font-semibold text-[#171717]"
                  : "text-white/60 hover:text-[#FAFAFA]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {currentTab === "properti" && (
          <>
            {selected ? (
              <div className="space-y-4">
                {/* Header dengan jarak aman antara Duplikat & Hapus (Fitts's Law) */}
                <div className="flex items-center justify-between border-b border-white/11 pb-3">
                  <div className="min-w-0 pr-2">
                    <span className="font-ui-mono text-[10px] font-medium tracking-wider text-[#00D294] uppercase">
                      {selected.type}
                    </span>
                    <h3 className="truncate text-sm font-semibold text-[#FAFAFA]">
                      {selected.name}
                    </h3>
                  </div>
                  <div className="flex shrink-0 items-center">
                    <button
                      type="button"
                      title="Duplikat elemen"
                      aria-label="Duplikat elemen"
                      onClick={() => onDuplicate(selected.id)}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#171717] text-[#FAFAFA] hover:bg-[#262626]"
                    >
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      title="Hapus elemen"
                      aria-label="Hapus elemen"
                      onClick={() => onDelete(selected.id)}
                      className="ml-2.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#FF6568]/35 bg-[#FF6568]/10 text-[#FF6568] hover:bg-[#FF6568]/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Accordion 1: Konten & Gaya (Terbuka Default) */}
                {(selected.type === "image" ||
                  selected.type === "sticker" ||
                  selected.type === "bubble" ||
                  selected.type === "text") && (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FAFAFA]">
                      <Sliders
                        className="h-3.5 w-3.5 text-white/60"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>Konten &amp; gaya</span>
                    </div>

                    {selected.type === "image" && (
                      <div className="grid grid-cols-2 gap-1.5">
                        {(["cover", "contain"] as const).map((fit) => (
                          <button
                            key={fit}
                            type="button"
                            onClick={() => onUpdateLayer(selected.id, { fit })}
                            className={`min-h-[36px] cursor-pointer rounded-full border py-1.5 text-xs font-medium ${
                              selected.fit === fit
                                ? "border-[#E5E5E5] bg-[#E5E5E5] font-semibold text-[#171717]"
                                : "border-white/15 bg-[#171717] text-white/75 hover:bg-[#262626]"
                            }`}
                          >
                            {fit === "cover" ? "Penuhi" : "Utuh"}
                          </button>
                        ))}
                      </div>
                    )}

                    {selected.type === "sticker" && (
                      <div className="grid grid-cols-2 gap-2">
                        <label className="block">
                          <span className="text-[11px] text-white/60">
                            Warna utama
                          </span>
                          <input
                            type="color"
                            value={selected.primaryColor}
                            onChange={(e) =>
                              onUpdateLayer(selected.id, {
                                primaryColor: e.target.value,
                              })
                            }
                            className="mt-1 h-9 w-full cursor-pointer rounded-lg border border-white/30 bg-[#262626] p-1"
                          />
                        </label>
                        <label className="block">
                          <span className="text-[11px] text-white/60">
                            Warna aksen
                          </span>
                          <input
                            type="color"
                            value={selected.accentColor}
                            onChange={(e) =>
                              onUpdateLayer(selected.id, {
                                accentColor: e.target.value,
                              })
                            }
                            className="mt-1 h-9 w-full cursor-pointer rounded-lg border border-white/30 bg-[#262626] p-1"
                          />
                        </label>
                      </div>
                    )}

                    {selected.type === "bubble" && (
                      <div className="space-y-2.5">
                        <label className="block">
                          <span className="text-[11px] text-white/60">
                            Isi dialog / narasi
                          </span>
                          <textarea
                            rows={3}
                            value={selected.text}
                            onChange={(e) =>
                              onUpdateLayer(selected.id, { text: e.target.value })
                            }
                            className="mt-1 w-full rounded-xl border border-white/15 bg-[#171717] p-2.5 text-xs text-[#FAFAFA] focus:border-[#E5E5E5] focus:outline-none"
                          />
                        </label>

                        <div className="grid grid-cols-2 gap-2">
                          <label className="block">
                            <span className="text-[11px] text-white/60">Gaya balon</span>
                            <select
                              value={selected.bubbleStyle}
                              onChange={(e) =>
                                onUpdateLayer(selected.id, {
                                  bubbleStyle: e.target.value as BubbleStyle,
                                })
                              }
                              className="mt-0.5 min-h-[34px] w-full rounded-lg border border-white/15 bg-[#171717] px-2 py-1 text-xs text-[#FAFAFA]"
                            >
                              <option value="speech">Bicara</option>
                              <option value="thought">Pikiran</option>
                              <option value="shout">Teriak</option>
                              <option value="narration">Narasi</option>
                            </select>
                          </label>
                          <label className="block">
                            <span className="text-[11px] text-white/60">Arah ekor</span>
                            <select
                              value={selected.tailDir}
                              onChange={(e) =>
                                onUpdateLayer(selected.id, {
                                  tailDir: e.target.value as TailDirection,
                                })
                              }
                              className="mt-0.5 min-h-[34px] w-full rounded-lg border border-white/15 bg-[#171717] px-2 py-1 text-xs text-[#FAFAFA]"
                            >
                              <option value="bl">Bawah kiri</option>
                              <option value="br">Bawah kanan</option>
                              <option value="tl">Atas kiri</option>
                              <option value="tr">Atas kanan</option>
                              <option value="none">Tanpa ekor</option>
                            </select>
                          </label>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <label className="block">
                            <span className="text-[11px] text-white/60">Ukuran</span>
                            <input
                              type="number"
                              min={10}
                              max={32}
                              value={selected.fontSize}
                              onChange={(e) =>
                                onUpdateLayer(selected.id, {
                                  fontSize: Number(e.target.value) || 13,
                                })
                              }
                              className="font-ui-mono mt-0.5 min-h-[34px] w-full rounded-lg border border-white/15 bg-[#171717] px-2 py-1 text-xs text-[#FAFAFA]"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] text-white/60">Isi</span>
                            <input
                              type="color"
                              value={selected.fillColor}
                              onChange={(e) =>
                                onUpdateLayer(selected.id, {
                                  fillColor: e.target.value,
                                })
                              }
                              className="mt-0.5 h-[34px] w-full cursor-pointer rounded-lg border border-white/30 bg-[#262626] p-1"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] text-white/60">Teks</span>
                            <input
                              type="color"
                              value={selected.textColor}
                              onChange={(e) =>
                                onUpdateLayer(selected.id, {
                                  textColor: e.target.value,
                                })
                              }
                              className="mt-0.5 h-[34px] w-full cursor-pointer rounded-lg border border-white/30 bg-[#262626] p-1"
                            />
                          </label>
                        </div>
                      </div>
                    )}

                    {selected.type === "text" && (
                      <div className="space-y-2.5">
                        <label className="block">
                          <span className="text-[11px] text-white/60">
                            Konten teks
                          </span>
                          <textarea
                            rows={2}
                            value={selected.text}
                            onChange={(e) =>
                              onUpdateLayer(selected.id, { text: e.target.value })
                            }
                            className="mt-1 w-full rounded-xl border border-white/15 bg-[#171717] p-2.5 text-xs text-[#FAFAFA] focus:border-[#E5E5E5] focus:outline-none"
                          />
                        </label>

                        <div className="grid grid-cols-2 gap-2">
                          <label className="block">
                            <span className="text-[11px] text-white/60">Font</span>
                            <select
                              value={selected.fontFamily}
                              onChange={(e) =>
                                onUpdateLayer(selected.id, {
                                  fontFamily: e.target.value as TextFontFamily,
                                })
                              }
                              className="mt-0.5 min-h-[34px] w-full rounded-lg border border-white/15 bg-[#171717] px-2 py-1 text-xs text-[#FAFAFA]"
                            >
                              <option value="display">Judul (Display)</option>
                              <option value="subtitle">Sub-judul</option>
                              <option value="sans">Isi &amp; dialog</option>
                              <option value="mono">Label &amp; angka</option>
                            </select>
                          </label>
                          <label className="block">
                            <span className="text-[11px] text-white/60">Ukuran</span>
                            <input
                              type="number"
                              min={10}
                              max={64}
                              value={selected.fontSize}
                              onChange={(e) =>
                                onUpdateLayer(selected.id, {
                                  fontSize: Number(e.target.value) || 16,
                                })
                              }
                              className="font-ui-mono mt-0.5 min-h-[34px] w-full rounded-lg border border-white/15 bg-[#171717] px-2 py-1 text-xs text-[#FAFAFA]"
                            />
                          </label>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <label className="block">
                            <span className="text-[11px] text-white/60">Perataan</span>
                            <select
                              value={selected.align}
                              onChange={(e) =>
                                onUpdateLayer(selected.id, {
                                  align: e.target.value as "left" | "center" | "right",
                                })
                              }
                              className="mt-0.5 min-h-[34px] w-full rounded-lg border border-white/15 bg-[#171717] px-1.5 py-1 text-xs text-[#FAFAFA]"
                            >
                              <option value="left">Kiri</option>
                              <option value="center">Tengah</option>
                              <option value="right">Kanan</option>
                            </select>
                          </label>
                          <label className="block">
                            <span className="text-[11px] text-white/60">Teks</span>
                            <input
                              type="color"
                              value={selected.color}
                              onChange={(e) =>
                                onUpdateLayer(selected.id, { color: e.target.value })
                              }
                              className="mt-0.5 h-[34px] w-full cursor-pointer rounded-lg border border-white/30 bg-[#262626] p-1"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] text-white/60">Latar</span>
                            <input
                              type="color"
                              value={
                                selected.bgColor === "transparent"
                                  ? "#171717"
                                  : selected.bgColor
                              }
                              onChange={(e) =>
                                onUpdateLayer(selected.id, { bgColor: e.target.value })
                              }
                              className="mt-0.5 h-[34px] w-full cursor-pointer rounded-lg border border-white/30 bg-[#262626] p-1"
                            />
                          </label>
                        </div>

                        <div className="flex items-center justify-between text-xs text-[#FAFAFA]">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateLayer(selected.id, { bgColor: "transparent" })
                            }
                            className="min-h-[30px] cursor-pointer rounded-full border border-white/15 bg-[#171717] px-3 py-1 text-[11px] hover:bg-[#262626]"
                          >
                            Latar transparan
                          </button>
                          <label className="flex cursor-pointer items-center gap-1.5">
                            <input
                              type="checkbox"
                              checked={selected.uppercase}
                              onChange={(e) =>
                                onUpdateLayer(selected.id, {
                                  uppercase: e.target.checked,
                                })
                              }
                              className="accent-[#E5E5E5]"
                            />
                            Kapital
                          </label>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Paskan ke Panel (Fitts's Law: target >= 36px) */}
                {doc.panels.length > 0 && (
                  <div className="border-t border-white/11 pt-3">
                    <span className="text-xs font-semibold text-[#FAFAFA]">
                      Paskan ke panel (1 klik)
                    </span>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {doc.panels.map((p, idx) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => snapToPanel(p.id)}
                          className="font-ui-mono min-h-[36px] min-w-[44px] cursor-pointer rounded-full border border-white/15 bg-[#171717] px-3 py-1 text-xs font-semibold text-[#FAFAFA] hover:bg-[#E5E5E5] hover:text-[#171717]"
                        >
                          P{idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Geometri & Numerasi (Hick's Law: terlipat default) */}
                <div className="border-t border-white/11 pt-3">
                  <button
                    type="button"
                    onClick={() => setGeometryOpen((v) => !v)}
                    aria-expanded={geometryOpen}
                    className="flex min-h-[38px] w-full cursor-pointer items-center justify-between rounded-xl border border-white/11 bg-[#171717] px-3 py-1.5 text-left text-xs font-semibold text-[#FAFAFA] hover:bg-[#262626]"
                  >
                    <span>Geometri &amp; numerasi</span>
                    <span className="flex items-center gap-1.5">
                      <span className="font-ui-mono text-[10px] font-normal text-white/60">
                        {selected.w}×{selected.h}
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-white/60 transition-transform ${
                          geometryOpen ? "rotate-180" : ""
                        }`}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </span>
                  </button>

                  {geometryOpen && (
                    <div className="mt-2.5 grid grid-cols-2 gap-2 rounded-xl border border-white/11 bg-[#171717] p-3">
                      {(
                        [
                          ["X (px)", "x", selected.x],
                          ["Y (px)", "y", selected.y],
                          ["Lebar (W)", "w", selected.w],
                          ["Tinggi (H)", "h", selected.h],
                        ] as const
                      ).map(([label, key, val]) => (
                        <label key={key} className="block">
                          <span className="text-[11px] text-white/60">{label}</span>
                          <input
                            type="number"
                            value={val}
                            onChange={(e) =>
                              onUpdateLayer(selected.id, {
                                [key]: Math.max(
                                  key === "w" || key === "h" ? 24 : -400,
                                  Number(e.target.value) || 0
                                ),
                              })
                            }
                            className="font-ui-mono mt-0.5 min-h-[32px] w-full rounded-lg border border-white/15 bg-[#141414] px-2 py-1 text-xs text-[#FAFAFA] focus:border-[#E5E5E5] focus:outline-none"
                          />
                        </label>
                      ))}
                      <label className="block">
                        <span className="text-[11px] text-white/60">Rotasi (°)</span>
                        <input
                          type="number"
                          value={selected.rotation}
                          onChange={(e) =>
                            onUpdateLayer(selected.id, {
                              rotation: Number(e.target.value) || 0,
                            })
                          }
                          className="font-ui-mono mt-0.5 min-h-[32px] w-full rounded-lg border border-white/15 bg-[#141414] px-2 py-1 text-xs text-[#FAFAFA]"
                        />
                      </label>
                      <label className="block">
                        <span className="text-[11px] text-white/60">Opasitas (%)</span>
                        <input
                          type="number"
                          min={10}
                          max={100}
                          step={5}
                          value={Math.round(selected.opacity * 100)}
                          onChange={(e) =>
                            onUpdateLayer(selected.id, {
                              opacity: Math.min(
                                1,
                                Math.max(0.1, Number(e.target.value) / 100)
                              ),
                            })
                          }
                          className="font-ui-mono mt-0.5 min-h-[32px] w-full rounded-lg border border-white/15 bg-[#141414] px-2 py-1 text-xs text-[#FAFAFA]"
                        />
                      </label>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4 rounded-2xl border border-dashed border-white/15 bg-[#171717] p-4 text-center">
                <p className="text-xs leading-relaxed text-white/60">
                  Klik salah satu gambar, stiker, atau balon dialog di kanvas
                  untuk menyunting propertinya.
                </p>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => setTab("layer")}
                    className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/15 bg-[#141414] px-3 text-xs font-semibold text-[#FAFAFA] hover:bg-[#262626]"
                  >
                    <Layers className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>Pilih dari daftar layer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("misi")}
                    className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#262626] px-3 text-xs font-semibold text-[#00D294] hover:bg-[#333333]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>Cek metrik &amp; 4 pilar misi</span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {currentTab === "layer" && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#FAFAFA]">
              <span className="flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-white/60" strokeWidth={1.75} aria-hidden="true" />
                Susunan layer ({sortedLayers.length})
              </span>
              {selected && (
                <button
                  type="button"
                  onClick={() => setTab("properti")}
                  className="cursor-pointer text-[11px] font-semibold text-[#00D294] hover:underline"
                >
                  Edit terpilih
                </button>
              )}
            </div>

            <div className="divide-y divide-white/11 overflow-hidden rounded-xl border border-white/11 bg-[#171717]">
              {sortedLayers.map((layer) => {
                const active = layer.id === selectedId;
                return (
                  <div
                    key={layer.id}
                    onClick={() => onSelect(layer.id)}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-between px-2.5 py-1.5 text-xs transition ${
                      active
                        ? "bg-[#262626] font-semibold text-[#FAFAFA]"
                        : "text-white/80 hover:bg-[#262626]/60"
                    }`}
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <div className="truncate font-medium text-[#FAFAFA]">
                        {layer.name}
                      </div>
                      <div className="font-ui-mono text-[10px] text-white/60">
                        {layer.type} · z:{layer.zIndex}
                      </div>
                    </div>
                    <div
                      className="flex shrink-0 items-center gap-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        title="Naikkan"
                        aria-label={`Naikkan ${layer.name}`}
                        onClick={() => onMoveOrder(layer.id, "up")}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/60 hover:bg-[#141414] hover:text-[#FAFAFA]"
                      >
                        <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        title="Turunkan"
                        aria-label={`Turunkan ${layer.name}`}
                        onClick={() => onMoveOrder(layer.id, "down")}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/60 hover:bg-[#141414] hover:text-[#FAFAFA]"
                      >
                        <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        title={layer.visible ? "Sembunyikan" : "Tampilkan"}
                        aria-label={layer.visible ? "Sembunyikan" : "Tampilkan"}
                        onClick={() =>
                          onUpdateLayer(layer.id, { visible: !layer.visible })
                        }
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/60 hover:bg-[#141414] hover:text-[#FAFAFA]"
                      >
                        {layer.visible ? (
                          <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5 text-[#FF6568]" strokeWidth={1.75} aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        title={layer.locked ? "Buka kunci" : "Kunci"}
                        aria-label={layer.locked ? "Buka kunci" : "Kunci"}
                        onClick={() =>
                          onUpdateLayer(layer.id, { locked: !layer.locked })
                        }
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white/60 hover:bg-[#141414] hover:text-[#FAFAFA]"
                      >
                        {layer.locked ? (
                          <Lock className="h-3.5 w-3.5 text-[#FCBB00]" strokeWidth={1.75} aria-hidden="true" />
                        ) : (
                          <Unlock className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {currentTab === "misi" && (
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-semibold text-[#FAFAFA]">
                Metrik halaman
              </h3>
              <dl className="mt-2 divide-y divide-white/11 border-y border-white/11 text-xs">
                <div className="flex items-center justify-between py-2">
                  <dt className="text-white/60">Rasio kanvas</dt>
                  <dd className="font-ui-mono font-semibold text-[#FAFAFA]">
                    {metrics.ratioLabel}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-white/60">Resolusi cetak 2×</dt>
                  <dd className="font-ui-mono font-semibold text-[#00D294]">
                    ~{metrics.effectiveDpiAt2x} DPI
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-white/60">Area panel vs ruang</dt>
                  <dd className="font-ui-mono font-semibold text-[#FAFAFA]">
                    {metrics.panelAreaPct}% / {metrics.whitespacePct}%
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2">
                  <dt className="text-white/60">Kata di halaman ini</dt>
                  <dd className="font-ui-mono font-semibold text-[#FAFAFA]">
                    {metrics.wordCount} kata
                  </dd>
                </div>
              </dl>
            </div>

            <div
              className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                metrics.safeMarginViolations > 0
                  ? "border-[#FF6568]/45 bg-[#FF6568]/12 text-[#FF6568]"
                  : "border-[#00D294]/40 bg-[#00D294]/10 text-[#00D294]"
              }`}
            >
              {metrics.safeMarginViolations > 0
                ? `${metrics.safeMarginViolations} elemen melewati margin aman.`
                : "Semua elemen di dalam margin aman."}
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#FAFAFA]">
                Ceklis 4 pilar Bonbori
              </h3>
              <div className="mt-2 space-y-1.5">
                {missions.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-start gap-2 rounded-xl border border-white/11 bg-[#171717] p-2.5 text-[11px]"
                  >
                    {m.done ? (
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00D294]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/30"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                    <div>
                      <div className="font-semibold text-[#FAFAFA]">{m.pillar}</div>
                      <div className="text-white/60">{m.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <label className="block border-t border-white/11 pt-3">
              <span className="text-xs font-semibold text-[#FAFAFA]">
                Nama pembuat (catatan bawah)
              </span>
              <input
                type="text"
                value={doc.author}
                onChange={(e) => onUpdateAuthor(e.target.value)}
                className="mt-1.5 min-h-[36px] w-full rounded-lg border border-white/15 bg-[#171717] px-2.5 py-1.5 text-xs text-[#FAFAFA] focus:border-[#E5E5E5] focus:outline-none"
              />
            </label>
          </div>
        )}
      </div>
    </aside>
  );
}
