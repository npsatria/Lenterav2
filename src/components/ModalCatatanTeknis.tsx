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
      className="m-auto max-h-[88vh] w-[min(94vw,48rem)] overflow-y-auto rounded-md border border-[#171717] bg-[#FAF8F4] p-6 text-[#171717] shadow-[8px_8px_0px_#171717]"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#E5E0D8] pb-4">
        <div>
          <span className="font-subtitle inline-block rounded-xs bg-[#1B4D3E]/12 px-2 py-0.5 text-xs font-bold text-[#1B4D3E]">
            Catatan teknis RPL
          </span>
          <h1
            id="rpl-dialog-title"
            className="mt-1.5 font-display text-xl font-bold"
          >
            Cara kerja LENTERA Studio
          </h1>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup catatan teknis RPL"
          className="rounded-sm border border-transparent p-1.5 text-[#5C574F] hover:border-[#E5E0D8] hover:bg-[#F1ECE2] hover:text-[#171717]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-sm border border-[#E5E0D8] bg-[#F1ECE2] p-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#1B4D3E]">
            <Layers className="h-4 w-4" aria-hidden="true" />
            State multi-halaman
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#2C2A26]">
            Dokumen dikelola reducer dengan {pages.length} halaman, Undo/Redo ({historyDepth.past} mundur,{" "}
            {historyDepth.future} maju), dan penyimpanan{" "}
            <code className="font-mono text-[#B83B24]">localStorage</code>.
          </p>
        </div>

        <div className="rounded-sm border border-[#E5E0D8] bg-[#F1ECE2] p-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#1B4D3E]">
            <Ruler className="h-4 w-4" aria-hidden="true" />
            Hitungan kanvas &amp; misi
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#2C2A26]">
            Snap grid ({doc.gridSize}px), rasio {metrics.ratioLabel}, area panel{" "}
            {metrics.panelAreaPct}%, dan pengecekan 4 pilar LENTERA.
          </p>
        </div>

        <div className="rounded-sm border border-[#E5E0D8] bg-[#F1ECE2] p-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#B83B24]">
            <Cpu className="h-4 w-4" aria-hidden="true" />
            Ekspor &amp; suara
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#2C2A26]">
            Render kanvas 2× (~{metrics.effectiveDpiAt2x} DPI) ke PNG atau PDF lewat{" "}
            <code className="font-mono text-[#1B4D3E]">jsPDF</code>, ditambah bacaan suara Web Speech API.
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-sm border border-[#E5E0D8] bg-white p-4">
        <div className="flex items-center justify-between text-xs font-bold text-[#171717]">
          <span className="flex items-center gap-1.5">
            <Code2 className="h-4 w-4 text-[#1B4D3E]" aria-hidden="true" />
            Struktur dokumen JSON ({pages.length} halaman, {doc.layers.length} layer)
          </span>
          <span className="font-mono-num text-xs text-[#5C574F]">
            {doc.width}×{doc.height}px
          </span>
        </div>
        <pre className="mt-2 max-h-56 overflow-auto rounded-sm border border-[#E5E0D8] bg-[#FAF8F4] p-3 font-mono text-xs leading-relaxed text-[#171717]">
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
