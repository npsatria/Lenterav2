"use client";

import React, { useRef, useState } from "react";
import { buildSafeStickerSvg, getStickerDef } from "../data/stiker";
import { clamp, snapValue } from "../lib/hitunganKanvas";
import type { StudioDocument, StudioLayer } from "../types/tipeStudio";
import { SpeechBubbleSvg } from "./BalonDialogSvg";
import { bubbleTextPadX } from "../lib/bentukBalon";

interface CanvasStageProps {
  doc: StudioDocument;
  zoom: number;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdateLayer: (id: string, patch: Partial<StudioLayer>, record?: boolean) => void;
}

type DragMode =
  | { type: "move"; layer: StudioLayer; startX: number; startY: number }
  | {
      type: "resize";
      corner: "nw" | "ne" | "sw" | "se";
      layer: StudioLayer;
      startX: number;
      startY: number;
    };

export function CanvasStage({
  doc,
  zoom,
  selectedId,
  onSelect,
  onUpdateLayer,
}: CanvasStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<DragMode | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const orderedLayers = [...doc.layers].sort((a, b) => a.zIndex - b.zIndex);

  function startMove(e: React.PointerEvent, layer: StudioLayer) {
    if (layer.locked || editingId === layer.id) return;
    e.stopPropagation();
    onSelect(layer.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({
      type: "move",
      layer,
      startX: e.clientX,
      startY: e.clientY,
    });
  }

  function startResize(
    e: React.PointerEvent,
    layer: StudioLayer,
    corner: "nw" | "ne" | "sw" | "se"
  ) {
    if (layer.locked) return;
    e.stopPropagation();
    onSelect(layer.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({
      type: "resize",
      corner,
      layer,
      startX: e.clientX,
      startY: e.clientY,
    });
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!drag) return;
    const dx = (e.clientX - drag.startX) / zoom;
    const dy = (e.clientY - drag.startY) / zoom;
    const { layer } = drag;

    if (drag.type === "move") {
      const nextX = snapValue(layer.x + dx, doc.gridSize, doc.snapToGrid);
      const nextY = snapValue(layer.y + dy, doc.gridSize, doc.snapToGrid);
      onUpdateLayer(
        layer.id,
        {
          x: clamp(nextX, -layer.w + 24, doc.width - 24),
          y: clamp(nextY, -layer.h + 24, doc.height - 24),
        },
        false
      );
    } else {
      const minSize = 36;
      let nx = layer.x;
      let ny = layer.y;
      let nw = layer.w;
      let nh = layer.h;

      if (drag.corner.includes("e")) {
        nw = Math.max(
          minSize,
          snapValue(layer.w + dx, doc.gridSize, doc.snapToGrid)
        );
      }
      if (drag.corner.includes("s")) {
        nh = Math.max(
          minSize,
          snapValue(layer.h + dy, doc.gridSize, doc.snapToGrid)
        );
      }
      if (drag.corner.includes("w")) {
        const rx = snapValue(layer.x + dx, doc.gridSize, doc.snapToGrid);
        const delta = rx - layer.x;
        if (layer.w - delta >= minSize) {
          nx = rx;
          nw = layer.w - delta;
        }
      }
      if (drag.corner.includes("n")) {
        const ry = snapValue(layer.y + dy, doc.gridSize, doc.snapToGrid);
        const delta = ry - layer.y;
        if (layer.h - delta >= minSize) {
          ny = ry;
          nh = layer.h - delta;
        }
      }

      onUpdateLayer(
        layer.id,
        { x: Math.round(nx), y: Math.round(ny), w: Math.round(nw), h: Math.round(nh) },
        false
      );
    }
  }

  function handlePointerUp() {
    if (!drag) return;
    const current = doc.layers.find((l) => l.id === drag.layer.id);
    if (
      current &&
      (current.x !== drag.layer.x ||
        current.y !== drag.layer.y ||
        current.w !== drag.layer.w ||
        current.h !== drag.layer.h)
    ) {
      onUpdateLayer(
        current.id,
        { x: current.x, y: current.y, w: current.w, h: current.h },
        true
      );
    }
    setDrag(null);
  }

  const activeLayer = doc.layers.find((l) => l.id === selectedId);

  return (
    <div
      className="studio-desk relative flex flex-1 items-start justify-center overflow-auto p-8"
      onClick={() => {
        onSelect(null);
        setEditingId(null);
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <div
        style={{
          width: doc.width * zoom,
          height: doc.height * zoom,
        }}
        className="relative shrink-0 shadow-[0_14px_36px_rgba(22,22,20,0.16)] ring-1 ring-[#161614]/25"
      >
        <div
          ref={stageRef}
          style={{
            width: doc.width,
            height: doc.height,
            transform: `scale(${zoom})`,
            transformOrigin: "top left",
            backgroundColor: doc.background,
          }}
          className="relative overflow-hidden select-none"
        >
          {/* Optional Numerasi Grid Overlay */}
          {doc.showGrid && (
            <div
              className="pointer-events-none absolute inset-0 z-0"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(22,22,20,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(22,22,20,0.06) 1px, transparent 1px)",
                backgroundSize: `${doc.gridSize}px ${doc.gridSize}px`,
              }}
            />
          )}

          {/* Panel Slots */}
          {doc.panels.map((panel) => (
            <div
              key={panel.id}
              style={{
                left: panel.x,
                top: panel.y,
                width: panel.w,
                height: panel.h,
                backgroundColor: panel.bgColor,
                borderColor: panel.borderColor,
                borderWidth: panel.borderWidth,
                borderRadius: panel.radius,
              }}
              className="pointer-events-none absolute z-[1] border-solid"
            >
              <span className="absolute right-2 bottom-1.5 font-mono text-[10px] font-semibold tabular-nums text-[#8F877B]">
                {panel.label} ({panel.w}×{panel.h})
              </span>
            </div>
          ))}

          {/* Interactive Layers */}
          {orderedLayers.map((layer) => {
            if (!layer.visible) return null;
            const isSelected = layer.id === selectedId;
            const isEditing = layer.id === editingId;

            return (
              <div
                key={layer.id}
                onPointerDown={(e) => startMove(e, layer)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(layer.id);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  if (layer.type === "text" || layer.type === "bubble") {
                    setEditingId(layer.id);
                  }
                }}
                style={{
                  left: layer.x,
                  top: layer.y,
                  width: layer.w,
                  height: layer.h,
                  transform: `rotate(${layer.rotation}deg)`,
                  opacity: layer.opacity,
                  zIndex: layer.zIndex + 10,
                }}
                className={`absolute ${
                  layer.locked ? "cursor-not-allowed" : "cursor-move"
                } ${
                  isSelected
                    ? "ring-2 ring-[#1B4D3E] ring-offset-1 ring-offset-transparent"
                    : "hover:ring-1 hover:ring-[#1B4D3E]/50"
                }`}
              >
                {layer.type === "image" && (
                  <img
                    src={layer.src}
                    alt={layer.name}
                    draggable={false}
                    className={`h-full w-full pointer-events-none ${
                      layer.fit === "cover" ? "object-cover" : "object-contain"
                    }`}
                  />
                )}

                {layer.type === "sticker" && (
                  <div
                    className="pointer-events-none h-full w-full [&>svg]:h-full [&>svg]:w-full"
                    dangerouslySetInnerHTML={{
                      __html: buildSafeStickerSvg(
                        getStickerDef(layer.stickerId),
                        layer.primaryColor,
                        layer.accentColor
                      ),
                    }}
                  />
                )}

                {layer.type === "bubble" && (
                  <div className="relative flex h-full w-full items-center justify-center">
                    <SpeechBubbleSvg
                      style={layer.bubbleStyle}
                      w={layer.w}
                      h={layer.h}
                      tailDir={layer.tailDir}
                      fillColor={layer.fillColor}
                      strokeColor={layer.strokeColor}
                    />
                    {isEditing ? (
                      <textarea
                        autoFocus
                        value={layer.text}
                        onChange={(e) =>
                          onUpdateLayer(layer.id, { text: e.target.value }, false)
                        }
                        onBlur={() => {
                          onUpdateLayer(layer.id, { text: layer.text }, true);
                          setEditingId(null);
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        style={{
                          fontSize: layer.fontSize,
                          color: layer.textColor,
                          fontFamily: "var(--font-body)",
                        }}
                        className="relative z-10 h-[72%] w-[82%] resize-none bg-transparent text-center font-bold leading-snug focus:outline-none"
                      />
                    ) : (
                      <div
                        style={{
                          fontSize: layer.fontSize,
                          color: layer.textColor,
                          fontFamily: "var(--font-body)",
                          paddingInline: bubbleTextPadX(layer.bubbleStyle),
                          paddingTop:
                            layer.tailDir === "tl" || layer.tailDir === "tr"
                              ? 14
                              : 0,
                          paddingBottom:
                            layer.tailDir === "bl" || layer.tailDir === "br"
                              ? 14
                              : 0,
                        }}
                        className="pointer-events-none relative z-10 text-center font-bold leading-snug whitespace-pre-wrap"
                      >
                        {layer.text}
                      </div>
                    )}
                  </div>
                )}

                {layer.type === "text" && (
                  <div
                    style={{
                      backgroundColor: layer.bgColor,
                      borderRadius:
                        layer.bgColor && layer.bgColor !== "transparent" ? 4 : 0,
                      color: layer.color,
                      fontSize: layer.fontSize,
                      fontWeight: layer.fontWeight,
                      textAlign: layer.align,
                      textTransform: layer.uppercase ? "uppercase" : "none",
                      fontFamily:
                        layer.fontFamily === "display"
                          ? "var(--font-display)"
                          : layer.fontFamily === "subtitle"
                          ? "var(--font-subtitle)"
                          : layer.fontFamily === "mono"
                          ? "var(--font-mono)"
                          : "var(--font-body)",
                    }}
                    className="flex h-full w-full items-center px-2 leading-tight"
                  >
                    {isEditing ? (
                      <textarea
                        autoFocus
                        value={layer.text}
                        onChange={(e) =>
                          onUpdateLayer(layer.id, { text: e.target.value }, false)
                        }
                        onBlur={() => {
                          onUpdateLayer(layer.id, { text: layer.text }, true);
                          setEditingId(null);
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        style={{ textAlign: layer.align }}
                        className="h-full w-full resize-none bg-transparent focus:outline-none"
                      />
                    ) : (
                      <span className="pointer-events-none w-full whitespace-pre-wrap">
                        {layer.text}
                      </span>
                    )}
                  </div>
                )}

                {/* Corner Resize Handles */}
                {isSelected && !layer.locked && (
                  <>
                    {(["nw", "ne", "sw", "se"] as const).map((corner) => {
                      const posClass =
                        corner === "nw"
                          ? "-top-1.5 -left-1.5 cursor-nwse-resize"
                          : corner === "ne"
                          ? "-top-1.5 -right-1.5 cursor-nesw-resize"
                          : corner === "sw"
                          ? "-bottom-1.5 -left-1.5 cursor-nesw-resize"
                          : "-bottom-1.5 -right-1.5 cursor-nwse-resize";
                      return (
                        <div
                          key={corner}
                          onPointerDown={(e) => startResize(e, layer, corner)}
                          className={`absolute z-30 h-2.5 w-2.5 border border-[#161614] bg-[#FAF8F4] shadow-xs ${posClass}`}
                        />
                      );
                    })}
                  </>
                )}
              </div>
            );
          })}

          {/* Optional Safe Margin Guide */}
          {doc.showSafeMargin && (
            <div
              style={{
                left: doc.safeMargin,
                top: doc.safeMargin,
                right: doc.safeMargin,
                bottom: doc.safeMargin,
              }}
              className="pointer-events-none absolute z-[90] border border-dashed border-[#B83B24]/55"
            >
              <span className="absolute -top-4 left-0 rounded-xs bg-[#B83B24] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#FAF8F4]">
                Margin Aman {doc.safeMargin}px
              </span>
            </div>
          )}

          {/* Footer Imprint Preview */}
          <div
            style={{ right: doc.safeMargin }}
            className="pointer-events-none absolute bottom-3 z-[80] font-mono text-[10px] font-semibold text-[#635E55]"
          >
            {doc.author} • {doc.presetId.toUpperCase()} ({doc.width}×{doc.height}px)
          </div>
        </div>

        {/* Live Coordinate HUD */}
        {activeLayer && (
          <div className="pointer-events-none absolute -top-7 left-0 rounded-xs border border-[#161614] bg-[#FAF8F4] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#161614]">
            x:{activeLayer.x} y:{activeLayer.y} · {activeLayer.w}×{activeLayer.h}px
            {activeLayer.rotation !== 0 ? ` · ${activeLayer.rotation}°` : ""}
          </div>
        )}
      </div>
    </div>
  );
}
