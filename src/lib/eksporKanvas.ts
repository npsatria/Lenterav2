import { jsPDF } from "jspdf";
import { buildSafeStickerSvg, getStickerDef, stickerToDataUri } from "../data/stiker";
import { getDocPages, PAGE_PRESETS } from "./hitunganKanvas";
import { buildBubbleSvgMarkup } from "../components/BalonDialogSvg";
import { bubbleTextPadX } from "./bentukBalon";
import type {
  StudioDocument,
  StudioLayer,
  StudioPage,
  TextFontFamily,
} from "../types/tipeStudio";

const CANVAS_FONT_MAP: Record<TextFontFamily, string> = {
  display: '"Poppins", ui-sans-serif, system-ui, sans-serif',
  subtitle: '"Inter", ui-sans-serif, system-ui, sans-serif',
  sans: '"Inter", ui-sans-serif, system-ui, sans-serif',
  mono: '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split("\n");
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function drawImageCoverOrContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  fit: "cover" | "contain"
) {
  const iw = img.naturalWidth || w;
  const ih = img.naturalHeight || h;
  const scale =
    fit === "cover" ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = x + (w - dw) / 2;
  const dy = y + (h - dh) / 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

async function renderLayerToCanvas(
  ctx: CanvasRenderingContext2D,
  layer: StudioLayer
) {
  if (!layer.visible) return;

  ctx.save();
  ctx.globalAlpha = layer.opacity;
  const cx = layer.x + layer.w / 2;
  const cy = layer.y + layer.h / 2;
  ctx.translate(cx, cy);
  ctx.rotate((layer.rotation * Math.PI) / 180);
  ctx.translate(-layer.w / 2, -layer.h / 2);

  if (layer.type === "image") {
    try {
      const img = await loadImage(layer.src);
      drawImageCoverOrContain(ctx, img, 0, 0, layer.w, layer.h, layer.fit);
    } catch {
      ctx.fillStyle = "#E7E5E4";
      ctx.fillRect(0, 0, layer.w, layer.h);
    }
  } else if (layer.type === "sticker") {
    const def = getStickerDef(layer.stickerId);
    const uri = stickerToDataUri(
      buildSafeStickerSvg(def, layer.primaryColor, layer.accentColor)
    );
    try {
      const img = await loadImage(uri);
      ctx.drawImage(img, 0, 0, layer.w, layer.h);
    } catch {
      // ignore
    }
  } else if (layer.type === "bubble") {
    const svg = buildBubbleSvgMarkup(
      layer.bubbleStyle,
      layer.w,
      layer.h,
      layer.tailDir,
      layer.fillColor,
      layer.strokeColor
    );
    const img = await loadImage(stickerToDataUri(svg));
    ctx.drawImage(img, 0, 0, layer.w, layer.h);

    const padX = bubbleTextPadX(layer.bubbleStyle);
    const tailOffsetTop =
      layer.tailDir === "tl" || layer.tailDir === "tr" ? 14 : 0;
    const tailOffsetBot =
      layer.tailDir === "bl" || layer.tailDir === "br" ? 14 : 0;
    const availH = Math.max(16, layer.h - tailOffsetTop - tailOffsetBot);

    ctx.fillStyle = layer.textColor;
    ctx.font = `700 ${layer.fontSize}px ${CANVAS_FONT_MAP.sans}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lines = wrapLines(ctx, layer.text, Math.max(24, layer.w - padX * 2));
    const lineH = layer.fontSize * 1.28;
    const startY =
      tailOffsetTop + availH / 2 - ((lines.length - 1) * lineH) / 2;
    lines.forEach((line, idx) => {
      ctx.fillText(line, layer.w / 2, startY + idx * lineH);
    });
  } else if (layer.type === "text") {
    if (layer.bgColor && layer.bgColor !== "transparent") {
      ctx.fillStyle = layer.bgColor;
      drawRoundedRect(ctx, 0, 0, layer.w, layer.h, 4);
      ctx.fill();
    }
    const fontFamily = CANVAS_FONT_MAP[layer.fontFamily] ?? CANVAS_FONT_MAP.sans;
    const textVal = layer.uppercase ? layer.text.toUpperCase() : layer.text;
    ctx.fillStyle = layer.color;
    ctx.font = `${layer.fontWeight} ${layer.fontSize}px ${fontFamily}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = layer.align;

    const padX = layer.bgColor && layer.bgColor !== "transparent" ? 12 : 4;
    const lines = wrapLines(ctx, textVal, Math.max(20, layer.w - padX * 2));
    const lineH = layer.fontSize * 1.22;
    const startY = layer.h / 2 - ((lines.length - 1) * lineH) / 2;
    const xPos =
      layer.align === "center"
        ? layer.w / 2
        : layer.align === "right"
        ? layer.w - padX
        : padX;
    lines.forEach((line, idx) => {
      ctx.fillText(line, xPos, startY + idx * lineH);
    });
  }

  ctx.restore();
}

export async function renderPageToCanvas(
  doc: StudioDocument,
  page: StudioPage,
  scale = 2,
  pageNumber?: number,
  totalPages?: number
): Promise<HTMLCanvasElement> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(doc.width * scale);
  canvas.height = Math.round(doc.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context tidak tersedia.");

  ctx.scale(scale, scale);

  // Page background
  ctx.fillStyle = page.background;
  ctx.fillRect(0, 0, doc.width, doc.height);

  // Panel slots
  for (const panel of page.panels) {
    ctx.save();
    drawRoundedRect(ctx, panel.x, panel.y, panel.w, panel.h, panel.radius);
    ctx.fillStyle = panel.bgColor;
    ctx.fill();
    ctx.lineWidth = panel.borderWidth;
    ctx.strokeStyle = panel.borderColor;
    ctx.stroke();
    ctx.restore();
  }

  // Layers sorted by zIndex
  const ordered = [...page.layers].sort((a, b) => a.zIndex - b.zIndex);
  for (const layer of ordered) {
    await renderLayerToCanvas(ctx, layer);
  }

  // Footer imprint bar
  ctx.save();
  ctx.fillStyle = "#57534E";
  ctx.font = `600 10px ${CANVAS_FONT_MAP.mono}`;
  ctx.textAlign = "right";
  const pageTag =
    pageNumber && totalPages && totalPages > 1
      ? `Hal ${pageNumber}/${totalPages} • `
      : "";
  ctx.fillText(
    `${pageTag}${doc.author} • ${doc.presetId.toUpperCase()} (${doc.width}×${doc.height}px)`,
    doc.width - doc.safeMargin,
    doc.height - 16
  );
  ctx.restore();

  return canvas;
}

export async function renderDocumentToCanvas(
  doc: StudioDocument,
  scale = 2
): Promise<HTMLCanvasElement> {
  const pages = getDocPages(doc);
  const idx = Math.min(Math.max(0, doc.activePageIndex ?? 0), pages.length - 1);
  return renderPageToCanvas(doc, pages[idx], scale, idx + 1, pages.length);
}

export async function exportDocumentAsPng(doc: StudioDocument): Promise<void> {
  const canvas = await renderDocumentToCanvas(doc, 2);
  const url = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  const slug = doc.storyId || "karya-lentera";
  const pageNum = (doc.activePageIndex ?? 0) + 1;
  a.href = url;
  a.download = `lentera-komik-${slug}-hal${pageNum}.png`;
  a.click();
}

export async function exportDocumentAsPdf(doc: StudioDocument): Promise<void> {
  const pages = getDocPages(doc);
  const preset = PAGE_PRESETS[doc.presetId];
  const orientation = preset.mmWidth > preset.mmHeight ? "landscape" : "portrait";

  const pdf = new jsPDF({
    orientation,
    unit: "mm",
    format: [preset.mmWidth, preset.mmHeight],
  });

  for (let i = 0; i < pages.length; i++) {
    if (i > 0) {
      pdf.addPage([preset.mmWidth, preset.mmHeight], orientation);
    }
    const canvas = await renderPageToCanvas(doc, pages[i], 2, i + 1, pages.length);
    const dataUrl = canvas.toDataURL("image/png");
    pdf.addImage(dataUrl, "PNG", 0, 0, preset.mmWidth, preset.mmHeight);
  }

  const slug = doc.storyId || "karya-lentera";
  pdf.save(`lentera-komik-${slug}.pdf`);
}
