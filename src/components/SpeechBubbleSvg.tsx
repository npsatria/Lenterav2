import type { BubbleStyle, TailDirection } from "../types/studio";

export function buildBubbleSvgMarkup(
  style: BubbleStyle,
  w: number,
  h: number,
  tailDir: TailDirection,
  fillColor: string,
  strokeColor: string
): string {
  const sw = 3;
  const pad = 4;
  const tailH = style === "narration" || tailDir === "none" ? 0 : 14;
  const boxY = tailDir === "tl" || tailDir === "tr" ? pad + tailH : pad;
  const boxH = Math.max(24, h - pad * 2 - tailH);
  const boxW = Math.max(40, w - pad * 2);
  const boxX = pad;

  if (style === "narration") {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="4" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${sw}" />
      </svg>`;
  }

  if (style === "shout") {
    const cx = w / 2;
    const cy = boxY + boxH / 2;
    const rx = boxW / 2;
    const ry = boxH / 2;
    const spikes = 16;
    const pts: string[] = [];
    for (let i = 0; i < spikes * 2; i++) {
      const angle = (Math.PI * i) / spikes;
      const factor = i % 2 === 0 ? 1 : 0.82;
      const px = cx + Math.cos(angle) * rx * factor;
      const py = cy + Math.sin(angle) * ry * factor;
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <polygon points="${pts.join(" ")}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
      </svg>`;
  }

  if (style === "thought") {
    const tailCircles =
      tailDir === "bl"
        ? `<circle cx="${boxX + 26}" cy="${boxY + boxH + 6}" r="5" fill="${fillColor}" stroke="${strokeColor}" stroke-width="2.5"/>
           <circle cx="${boxX + 16}" cy="${boxY + boxH + 12}" r="3" fill="${fillColor}" stroke="${strokeColor}" stroke-width="2"/>`
        : tailDir === "br"
        ? `<circle cx="${boxX + boxW - 26}" cy="${boxY + boxH + 6}" r="5" fill="${fillColor}" stroke="${strokeColor}" stroke-width="2.5"/>
           <circle cx="${boxX + boxW - 16}" cy="${boxY + boxH + 12}" r="3" fill="${fillColor}" stroke="${strokeColor}" stroke-width="2"/>`
        : "";
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="${Math.min(28, boxH / 2)}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${sw}" stroke-dasharray="7 4"/>
        ${tailCircles}
      </svg>`;
  }

  // Standard comic speech bubble with clean tail
  const r = Math.min(18, boxH / 2.5, boxW / 3);
  const bx1 = boxX;
  const bx2 = boxX + boxW;
  const by1 = boxY;
  const by2 = boxY + boxH;

  let tailPath = "";
  if (tailDir === "bl") {
    const tx = bx1 + Math.min(34, boxW * 0.25);
    tailPath = `L ${tx + 16} ${by2} L ${tx - 8} ${by2 + tailH} L ${tx} ${by2}`;
  } else if (tailDir === "br") {
    const tx = bx2 - Math.min(34, boxW * 0.25);
    tailPath = `L ${tx} ${by2} L ${tx + 8} ${by2 + tailH} L ${tx - 16} ${by2}`;
  }

  let topTail = "";
  if (tailDir === "tl") {
    const tx = bx1 + Math.min(34, boxW * 0.25);
    topTail = `L ${tx} ${by1} L ${tx - 8} ${by1 - tailH} L ${tx + 16} ${by1}`;
  } else if (tailDir === "tr") {
    const tx = bx2 - Math.min(34, boxW * 0.25);
    topTail = `L ${tx - 16} ${by1} L ${tx + 8} ${by1 - tailH} L ${tx} ${by1}`;
  }

  const d = [
    `M ${bx1 + r} ${by1}`,
    topTail,
    `L ${bx2 - r} ${by1}`,
    `Q ${bx2} ${by1} ${bx2} ${by1 + r}`,
    `L ${bx2} ${by2 - r}`,
    `Q ${bx2} ${by2} ${bx2 - r} ${by2}`,
    tailPath,
    `L ${bx1 + r} ${by2}`,
    `Q ${bx1} ${by2} ${bx1} ${by2 - r}`,
    `L ${bx1} ${by1 + r}`,
    `Q ${bx1} ${by1} ${bx1 + r} ${by1}`,
    "Z",
  ].join(" ");

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <path d="${d}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round"/>
    </svg>`;
}

export function SpeechBubbleSvg({
  style,
  w,
  h,
  tailDir,
  fillColor,
  strokeColor,
}: {
  style: BubbleStyle;
  w: number;
  h: number;
  tailDir: TailDirection;
  fillColor: string;
  strokeColor: string;
}) {
  const markup = buildBubbleSvgMarkup(
    style,
    w,
    h,
    tailDir,
    fillColor,
    strokeColor
  );
  return (
    <div
      className="pointer-events-none absolute inset-0"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
