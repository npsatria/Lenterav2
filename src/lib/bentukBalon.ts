import type { BubbleStyle } from "../types/tipeStudio";

// Spike depth of the shout burst, in px. Text padding must clear it.
const SHOUT_SPIKE = 12;

export function bubbleTextPadX(style: BubbleStyle): number {
  return style === "shout" ? 4 + SHOUT_SPIKE + 14 : 16;
}

// Starburst on a squircle (superellipse, n=8) instead of an ellipse, so the
// inner valleys hug a near-rectangular text area rather than narrowing it.
export function shoutPolygonPoints(
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number
): [number, number][] {
  const cx = boxX + boxW / 2;
  const cy = boxY + boxH / 2;
  const d = Math.min(SHOUT_SPIKE, boxH / 4);
  const spikes = 16;
  const pts: [number, number][] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const angle = (Math.PI * i) / spikes;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const r = Math.pow(Math.pow(Math.abs(c), 8) + Math.pow(Math.abs(s), 8), -1 / 8);
    const inset = i % 2 === 0 ? 0 : d;
    pts.push([cx + c * r * (boxW / 2 - inset), cy + s * r * (boxH / 2 - inset)]);
  }
  return pts;
}
