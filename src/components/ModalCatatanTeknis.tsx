"use client";

import React, { useEffect, useRef } from "react";
import { Code2, Cpu, Layers, Ruler, X } from "lucide-react";
import { computeStudioMetrics, getDocPages } from "../lib/hitunganKanvas";
import type { StudioDocument } from "../types/tipeStudio";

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
  const dialogRef = useRef<HTMLDialogElement>(null);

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
  const metrics = computeStudioMetrics(doc);
  const pages = getDocPages(doc);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="rpl-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[88vh] w-[min(94vw,48rem)] overflow-y-auto rounded-2xl border border-white/[0.1] bg-[#0F172A] p-6 text-[#F8FAFC] shadow-[0_24px_80px_rgba(0,0,0,0.85)] backdrop:bg-[#0B1120]/80 backdrop:backdrop-blur-xs"
    >
      <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div>
          <span className="font-subtitle inline-block rounded-md bg-[#818CF8]/15 px-2 py-0.5 text-xs font-bold text-[#818CF8]">
            Catatan teknis RPL
          </span>
          <h1
            id="rpl-dialog-title"
            className="mt-1.5 font-display text-xl font-bold text-[#F8FAFC]"
          >
            Cara kerja Bonbori Studio
          </h1>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup catatan teknis RPL"
          className="rounded-lg border border-white/[0.1] bg-[#1E293B] p-1.5 text-white/70 hover:bg-[#334155] hover:text-[#F8FAFC]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-white/[0.08] bg-[#111827] p-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#22C55E]">
            <Layers className="h-4 w-4" aria-hidden="true" />
            State multi-halaman
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-white/75">
            Dokumen dikelola reducer dengan {pages.length} halaman, Undo/Redo ({historyDepth.past} mundur,{" "}
            {historyDepth.future} maju), dan penyimpanan{" "}
            <code className="font-mono text-[#F59E0B]">localStorage</code>.
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#111827] p-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#818CF8]">
            <Ruler className="h-4 w-4" aria-hidden="true" />
            Hitungan kanvas &amp; misi
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-white/75">
            Snap grid ({doc.gridSize}px), rasio {metrics.ratioLabel}, area panel{" "}
            {metrics.panelAreaPct}%, dan pengecekan 4 pilar Bonbori.
          </p>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#111827] p-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#F59E0B]">
            <Cpu className="h-4 w-4" aria-hidden="true" />
            Ekspor &amp; suara
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-white/75">
            Render kanvas 2× (~{metrics.effectiveDpiAt2x} DPI) ke PNG atau PDF lewat{" "}
            <code className="font-mono text-[#22C55E]">jsPDF</code>, ditambah bacaan suara Web Speech API.
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#111827] p-4">
        <div className="flex items-center justify-between text-xs font-bold text-[#F8FAFC]">
          <span className="flex items-center gap-1.5">
            <Code2 className="h-4 w-4 text-[#818CF8]" aria-hidden="true" />
            Struktur dokumen JSON ({pages.length} halaman, {doc.layers.length} layer)
          </span>
          <span className="font-mono-num text-xs text-white/60">
            {doc.width}×{doc.height}px
          </span>
        </div>
        <pre className="mt-2 max-h-56 overflow-auto rounded-lg border border-white/[0.08] bg-[#0B1120] p-3 font-mono text-xs leading-relaxed text-[#F8FAFC]">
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
    </dialog>
  );
}
