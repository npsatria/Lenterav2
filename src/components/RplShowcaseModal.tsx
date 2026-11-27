"use client";

import React from "react";
import { Code2, Cpu, Layers, Ruler, X } from "lucide-react";
import { computeStudioMetrics, getDocPages } from "../lib/geometry";
import type { StudioDocument } from "../types/studio";

interface RplShowcaseModalProps {
  open: boolean;
  onClose: () => void;
  doc: StudioDocument;
  historyDepth: { past: number; future: number };
}

export function RplShowcaseModal({
  open,
  onClose,
  doc,
  historyDepth,
}: RplShowcaseModalProps) {
  if (!open) return null;
  const metrics = computeStudioMetrics(doc);
  const pages = getDocPages(doc);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#161614]/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-md border border-[#161614] bg-[#FAF8F4] p-6 text-[#161614] shadow-[8px_8px_0px_#161614]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#D4CCC0] pb-4">
          <div>
            <span className="inline-block rounded-xs bg-[#1B4D3E]/12 px-2 py-0.5 text-[11px] font-bold text-[#1B4D3E]">
              Showcase Rekayasa Perangkat Lunak (RPL)
            </span>
            <h2 className="mt-1.5 font-serif text-xl font-bold">
              Arsitektur Teknis LENTERA Studio
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-sm border border-transparent p-1.5 text-[#635E55] hover:border-[#D4CCC0] hover:bg-[#F1ECE2] hover:text-[#161614]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-sm border border-[#D4CCC0] bg-[#F1ECE2] p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1B4D3E]">
              <Layers className="h-4 w-4" />
              State Multi-Halaman
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#2C2A26]">
              Reducer imutabel dengan {pages.length} halaman, Undo/Redo ({historyDepth.past} mundur,{" "}
              {historyDepth.future} maju), dan autosave{" "}
              <code className="font-mono text-[#B83B24]">localStorage</code>.
            </p>
          </div>

          <div className="rounded-sm border border-[#D4CCC0] bg-[#F1ECE2] p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1B4D3E]">
              <Ruler className="h-4 w-4" />
              Engine Numerasi &amp; Misi
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#2C2A26]">
              Snap-to-grid ({doc.gridSize}px), rasio {metrics.ratioLabel}, cakupan panel{" "}
              {metrics.panelAreaPct}%, dan evaluator misi 4 pilar LENTERA.
            </p>
          </div>

          <div className="rounded-sm border border-[#D4CCC0] bg-[#F1ECE2] p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#B83B24]">
              <Cpu className="h-4 w-4" />
              Compositor &amp; Suara
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#2C2A26]">
              Pipeline Canvas 2× (~{metrics.effectiveDpiAt2x} DPI) ke PNG/PDF multi-halaman via{" "}
              <code className="font-mono text-[#1B4D3E]">jsPDF</code> plus narasi suara Web Speech API.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-sm border border-[#D4CCC0] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-bold text-[#161614]">
            <span className="flex items-center gap-1.5">
              <Code2 className="h-4 w-4 text-[#1B4D3E]" />
              Model Dokumen JSON ({pages.length} halaman, {doc.layers.length} layer aktif)
            </span>
            <span className="font-mono text-[11px] tabular-nums text-[#635E55]">
              {doc.width}×{doc.height}px
            </span>
          </div>
          <pre className="mt-2 max-h-56 overflow-auto rounded-sm border border-[#E4DDD0] bg-[#FAF8F4] p-3 font-mono text-[11px] leading-relaxed text-[#161614]">
            {JSON.stringify(
              {
                title: doc.title,
                storyId: doc.storyId,
                oralSource: doc.oralSource,
                activePageIndex: doc.activePageIndex ?? 0,
                totalPages: pages.length,
                metrics,
                panels: doc.panels.map((p) => ({
                  id: p.id,
                  x: p.x,
                  y: p.y,
                  w: p.w,
                  h: p.h,
                })),
                layers: doc.layers.map((l) => ({
                  id: l.id,
                  type: l.type,
                  zIndex: l.zIndex,
                  x: l.x,
                  y: l.y,
                  w: l.w,
                  h: l.h,
                })),
              },
              null,
              2
            )}
          </pre>
        </div>
      </div>
    </div>
  );
}
