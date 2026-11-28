"use client";

import React from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Circle,
  Copy,
  Eye,
  EyeOff,
  Layers,
  Lock,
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

interface RightInspectorProps {
  doc: StudioDocument;
  selectedId: string | null;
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
  onSelect,
  onUpdateLayer,
  onMoveOrder,
  onDuplicate,
  onDelete,
  onUpdateAuthor,
}: RightInspectorProps) {
  const metrics = computeStudioMetrics(doc);
  const missions = evaluateLenteraMissions(doc);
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
    <aside className="flex w-72 shrink-0 flex-col border-l border-[#E5E0D8] bg-[#FAF8F4]">
      {/* Top: Layer Inspector OR Page Numerasi Metrics & Missions */}
      <div className="max-h-[60%] space-y-4 overflow-y-auto border-b border-[#D4CCC0] p-4">
        {selected ? (
          <>
            <div className="flex items-center justify-between border-b border-[#E4DDD0] pb-2.5">
              <div>
                <span className="text-[11px] font-bold text-[#1B4D3E]">
                  Properti {selected.type}
                </span>
                <h3 className="max-w-[175px] truncate text-sm font-bold text-[#161614]">
                  {selected.name}
                </h3>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Duplikat"
                  onClick={() => onDuplicate(selected.id)}
                  className="rounded-sm border border-[#D4CCC0] bg-white p-1.5 text-[#161614] hover:bg-[#F1ECE2]"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Hapus"
                  onClick={() => onDelete(selected.id)}
                  className="rounded-sm border border-[#D4CCC0] bg-white p-1.5 text-[#B83B24] hover:bg-[#B83B24]/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Numerasi Coordinates */}
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["X (px)", "x", selected.x],
                  ["Y (px)", "y", selected.y],
                  ["Lebar (W)", "w", selected.w],
                  ["Tinggi (H)", "h", selected.h],
                ] as const
              ).map(([label, key, val]) => (
                <label key={key} className="block">
                  <span className="text-[11px] font-medium text-[#635E55]">
                    {label}
                  </span>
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
                    className="mt-0.5 w-full rounded-sm border border-[#D4CCC0] bg-white px-2 py-1 font-mono text-xs tabular-nums text-[#161614] focus:border-[#1B4D3E] focus:outline-none"
                  />
                </label>
              ))}
              <label className="block">
                <span className="text-[11px] font-medium text-[#635E55]">
                  Rotasi (°)
                </span>
                <input
                  type="number"
                  value={selected.rotation}
                  onChange={(e) =>
                    onUpdateLayer(selected.id, {
                      rotation: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-0.5 w-full rounded-sm border border-[#D4CCC0] bg-white px-2 py-1 font-mono text-xs tabular-nums text-[#161614]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-medium text-[#635E55]">
                  Opasitas (%)
                </span>
                <input
                  type="number"
                  min={10}
                  max={100}
                  step={5}
                  value={Math.round(selected.opacity * 100)}
                  onChange={(e) =>
                    onUpdateLayer(selected.id, {
                      opacity: Math.min(1, Math.max(0.1, Number(e.target.value) / 100)),
                    })
                  }
                  className="mt-0.5 w-full rounded-sm border border-[#D4CCC0] bg-white px-2 py-1 font-mono text-xs tabular-nums text-[#161614]"
                />
              </label>
            </div>

            {/* Snap to Panel Helper */}
            {doc.panels.length > 0 && (
              <div className="border-t border-[#E4DDD0] pt-3">
                <span className="text-xs font-bold text-[#161614]">
                  Paskan ke panel
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {doc.panels.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => snapToPanel(p.id)}
                      className="rounded-sm border border-[#D4CCC0] bg-white px-2 py-1 font-mono text-[11px] font-semibold text-[#161614] hover:border-[#1B4D3E] hover:bg-[#F1ECE2]"
                    >
                      P{idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Type-specific properties */}
            {selected.type === "image" && (
              <div className="space-y-1.5 border-t border-[#E4DDD0] pt-3">
                <span className="text-xs font-bold text-[#161614]">
                  Mode gambar
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(["cover", "contain"] as const).map((fit) => (
                    <button
                      key={fit}
                      type="button"
                      onClick={() => onUpdateLayer(selected.id, { fit })}
                      className={`rounded-sm border py-1.5 text-xs font-semibold ${
                        selected.fit === fit
                          ? "border-[#1B4D3E] bg-[#1B4D3E]/10 text-[#1B4D3E]"
                          : "border-[#D4CCC0] bg-white text-[#635E55]"
                      }`}
                    >
                      {fit === "cover" ? "Penuhi" : "Utuh"}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selected.type === "sticker" && (
              <div className="grid grid-cols-2 gap-2 border-t border-[#E4DDD0] pt-3">
                <label className="block">
                  <span className="text-[11px] font-medium text-[#635E55]">
                    Warna utama
                  </span>
                  <input
                    type="color"
                    value={selected.primaryColor}
                    onChange={(e) =>
                      onUpdateLayer(selected.id, { primaryColor: e.target.value })
                    }
                    className="mt-1 h-8 w-full cursor-pointer rounded-sm border border-[#D4CCC0] bg-white"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-medium text-[#635E55]">
                    Warna aksen
                  </span>
                  <input
                    type="color"
                    value={selected.accentColor}
                    onChange={(e) =>
                      onUpdateLayer(selected.id, { accentColor: e.target.value })
                    }
                    className="mt-1 h-8 w-full cursor-pointer rounded-sm border border-[#D4CCC0] bg-white"
                  />
                </label>
              </div>
            )}

            {selected.type === "bubble" && (
              <div className="space-y-2.5 border-t border-[#E4DDD0] pt-3">
                <label className="block">
                  <span className="text-xs font-bold text-[#161614]">
                    Isi dialog / narasi
                  </span>
                  <textarea
                    rows={3}
                    value={selected.text}
                    onChange={(e) =>
                      onUpdateLayer(selected.id, { text: e.target.value })
                    }
                    className="mt-1 w-full rounded-sm border border-[#D4CCC0] bg-white p-2 text-xs text-[#161614] focus:border-[#1B4D3E] focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="text-[11px] text-[#635E55]">Gaya balon</span>
                    <select
                      value={selected.bubbleStyle}
                      onChange={(e) =>
                        onUpdateLayer(selected.id, {
                          bubbleStyle: e.target.value as BubbleStyle,
                        })
                      }
                      className="mt-0.5 w-full rounded-sm border border-[#D4CCC0] bg-white px-2 py-1 text-xs text-[#161614]"
                    >
                      <option value="speech">Bicara</option>
                      <option value="thought">Pikiran</option>
                      <option value="shout">Teriak</option>
                      <option value="narration">Narasi</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-[#635E55]">Arah ekor</span>
                    <select
                      value={selected.tailDir}
                      onChange={(e) =>
                        onUpdateLayer(selected.id, {
                          tailDir: e.target.value as TailDirection,
                        })
                      }
                      className="mt-0.5 w-full rounded-sm border border-[#D4CCC0] bg-white px-2 py-1 text-xs text-[#161614]"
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
                    <span className="text-[11px] text-[#635E55]">Ukuran</span>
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
                      className="mt-0.5 w-full rounded-sm border border-[#D4CCC0] bg-white px-2 py-1 font-mono text-xs text-[#161614]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-[#635E55]">Isi</span>
                    <input
                      type="color"
                      value={selected.fillColor}
                      onChange={(e) =>
                        onUpdateLayer(selected.id, { fillColor: e.target.value })
                      }
                      className="mt-0.5 h-7 w-full rounded-sm border border-[#D4CCC0] bg-white"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-[#635E55]">Teks</span>
                    <input
                      type="color"
                      value={selected.textColor}
                      onChange={(e) =>
                        onUpdateLayer(selected.id, { textColor: e.target.value })
                      }
                      className="mt-0.5 h-7 w-full rounded-sm border border-[#D4CCC0] bg-white"
                    />
                  </label>
                </div>
              </div>
            )}

            {selected.type === "text" && (
              <div className="space-y-2.5 border-t border-[#E4DDD0] pt-3">
                <label className="block">
                  <span className="text-xs font-bold text-[#161614]">
                    Konten teks
                  </span>
                  <textarea
                    rows={2}
                    value={selected.text}
                    onChange={(e) =>
                      onUpdateLayer(selected.id, { text: e.target.value })
                    }
                    className="mt-1 w-full rounded-sm border border-[#D4CCC0] bg-white p-2 text-xs text-[#161614] focus:border-[#1B4D3E] focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="text-[11px] text-[#635E55]">Font</span>
                    <select
                      value={selected.fontFamily}
                      onChange={(e) =>
                        onUpdateLayer(selected.id, {
                          fontFamily: e.target.value as TextFontFamily,
                        })
                      }
                      className="mt-0.5 w-full rounded-sm border border-[#D4CCC0] bg-white px-2 py-1 text-xs text-[#161614]"
                    >
                      <option value="display">Judul (Display)</option>
                      <option value="subtitle">Sub-judul</option>
                      <option value="sans">Isi &amp; dialog</option>
                      <option value="mono">Label &amp; angka</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-[#635E55]">Ukuran</span>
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
                      className="mt-0.5 w-full rounded-sm border border-[#D4CCC0] bg-white px-2 py-1 font-mono text-xs text-[#161614]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <label className="block">
                    <span className="text-[11px] text-[#635E55]">Perataan</span>
                    <select
                      value={selected.align}
                      onChange={(e) =>
                        onUpdateLayer(selected.id, {
                          align: e.target.value as "left" | "center" | "right",
                        })
                      }
                      className="mt-0.5 w-full rounded-sm border border-[#D4CCC0] bg-white px-1.5 py-1 text-xs text-[#161614]"
                    >
                      <option value="left">Kiri</option>
                      <option value="center">Tengah</option>
                      <option value="right">Kanan</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-[#635E55]">Teks</span>
                    <input
                      type="color"
                      value={selected.color}
                      onChange={(e) =>
                        onUpdateLayer(selected.id, { color: e.target.value })
                      }
                      className="mt-0.5 h-7 w-full rounded-sm border border-[#D4CCC0] bg-white"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-[#635E55]">Latar</span>
                    <input
                      type="color"
                      value={
                        selected.bgColor === "transparent"
                          ? "#F1ECE2"
                          : selected.bgColor
                      }
                      onChange={(e) =>
                        onUpdateLayer(selected.id, { bgColor: e.target.value })
                      }
                      className="mt-0.5 h-7 w-full rounded-sm border border-[#D4CCC0] bg-white"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between text-xs text-[#161614]">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateLayer(selected.id, { bgColor: "transparent" })
                    }
                    className="rounded-sm border border-[#D4CCC0] bg-white px-2 py-0.5 text-[11px] hover:bg-[#F1ECE2]"
                  >
                    Latar transparan
                  </button>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={selected.uppercase}
                      onChange={(e) =>
                        onUpdateLayer(selected.id, { uppercase: e.target.checked })
                      }
                      className="accent-[#1B4D3E]"
                    />
                    Kapital
                  </label>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-3.5">
            <div>
              <h2 className="text-xs font-bold text-[#161614]">
                Metrik halaman
              </h2>
              <dl className="mt-2 divide-y divide-[#E4DDD0] border-y border-[#E4DDD0] text-xs">
                <div className="flex items-center justify-between py-1.5">
                  <dt className="text-[#635E55]">Rasio kanvas</dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    {metrics.ratioLabel}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <dt className="text-[#635E55]">Resolusi cetak 2×</dt>
                  <dd className="font-mono font-semibold tabular-nums text-[#1B4D3E]">
                    ~{metrics.effectiveDpiAt2x} DPI
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <dt className="text-[#635E55]">Area panel vs ruang</dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    {metrics.panelAreaPct}% / {metrics.whitespacePct}%
                  </dd>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <dt className="text-[#635E55]">Kata di halaman ini</dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    {metrics.wordCount} kata
                  </dd>
                </div>
              </dl>
            </div>

            <div
              className={`rounded-sm border px-3 py-2 text-xs font-medium ${
                metrics.safeMarginViolations > 0
                  ? "border-[#B83B24] bg-[#B83B24]/10 text-[#B83B24]"
                  : "border-[#1B4D3E]/40 bg-[#1B4D3E]/8 text-[#1B4D3E]"
              }`}
            >
              {metrics.safeMarginViolations > 0
                ? `${metrics.safeMarginViolations} elemen melewati margin aman.`
                : "Semua elemen di dalam margin aman."}
            </div>

            <div>
              <h2 className="text-xs font-bold text-[#161614]">
                Ceklis 4 pilar LENTERA
              </h2>
              <div className="mt-2 space-y-1.5">
                {missions.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-start gap-2 rounded-sm border border-[#E4DDD0] bg-[#F1ECE2]/60 p-2 text-[11px]"
                  >
                    {m.done ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1B4D3E]" />
                    ) : (
                      <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A89F91]" />
                    )}
                    <div>
                      <div className="font-bold text-[#161614]">{m.pillar}</div>
                      <div className="text-[#635E55]">{m.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <label className="block border-t border-[#E4DDD0] pt-3">
              <span className="text-xs font-bold text-[#161614]">
                Nama pembuat (catatan bawah)
              </span>
              <input
                type="text"
                value={doc.author}
                onChange={(e) => onUpdateAuthor(e.target.value)}
                className="mt-1 w-full rounded-sm border border-[#D4CCC0] bg-white px-2.5 py-1.5 text-xs text-[#161614] focus:border-[#1B4D3E] focus:outline-none"
              />
            </label>
          </div>
        )}
      </div>

      {/* Bottom: Layer Stack */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#D4CCC0] bg-[#F1ECE2] px-4 py-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#161614]">
            <Layers className="h-3.5 w-3.5 text-[#1B4D3E]" />
            Susunan layer ({sortedLayers.length})
          </div>
          {selected && (
            <button
              type="button"
              onClick={() => onSelect(null)}
              className="text-[11px] font-semibold text-[#1B4D3E] hover:underline"
            >
              Lihat metrik
            </button>
          )}
        </div>

        <div className="flex-1 divide-y divide-[#EAE4D8] overflow-y-auto px-2 py-1">
          {sortedLayers.map((layer) => {
            const active = layer.id === selectedId;
            return (
              <div
                key={layer.id}
                onClick={() => onSelect(layer.id)}
                className={`flex cursor-pointer items-center justify-between px-2 py-1.5 text-xs transition ${
                  active
                    ? "rounded-xs bg-[#E5DEC9] text-[#161614]"
                    : "text-[#2C2A26] hover:bg-[#F1ECE2]"
                }`}
              >
                <div className="min-w-0 flex-1 pr-2">
                  <div className="truncate font-semibold">{layer.name}</div>
                  <div className="font-mono text-[10px] text-[#635E55]">
                    {layer.type} · z:{layer.zIndex}
                  </div>
                </div>
                <div
                  className="flex items-center gap-0.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    title="Naikkan"
                    onClick={() => onMoveOrder(layer.id, "up")}
                    className="rounded p-1 text-[#635E55] hover:bg-white hover:text-[#161614]"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    title="Turunkan"
                    onClick={() => onMoveOrder(layer.id, "down")}
                    className="rounded p-1 text-[#635E55] hover:bg-white hover:text-[#161614]"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    title={layer.visible ? "Sembunyikan" : "Tampilkan"}
                    onClick={() =>
                      onUpdateLayer(layer.id, { visible: !layer.visible })
                    }
                    className="rounded p-1 text-[#635E55] hover:bg-white hover:text-[#161614]"
                  >
                    {layer.visible ? (
                      <Eye className="h-3 w-3" />
                    ) : (
                      <EyeOff className="h-3 w-3 text-[#B83B24]" />
                    )}
                  </button>
                  <button
                    type="button"
                    title={layer.locked ? "Buka kunci" : "Kunci"}
                    onClick={() =>
                      onUpdateLayer(layer.id, { locked: !layer.locked })
                    }
                    className="rounded p-1 text-[#635E55] hover:bg-white hover:text-[#161614]"
                  >
                    {layer.locked ? (
                      <Lock className="h-3 w-3 text-[#B83B24]" />
                    ) : (
                      <Unlock className="h-3 w-3" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
