import assert from "node:assert/strict";
import test from "node:test";
import { bubbleTextPadX, shoutPolygonPoints } from "../src/lib/bentukBalon.ts";

// Text box as rendered in the canvas: full width minus horizontal padding,
// centered vertically, tall enough for 2 lines of 13px text (all template shouts).
function textBox(w: number, boxY: number, boxH: number) {
  const padX = bubbleTextPadX("shout");
  const textH = 13 * 1.28 * 2;
  const cy = boxY + boxH / 2;
  return { x1: padX, x2: w - padX, y1: cy - textH / 2, y2: cy + textH / 2 };
}

test("shout outline never cuts into the text box", () => {
  for (const [w, h] of [[370, 92], [420, 98], [290, 96], [400, 96]]) {
    const pad = 4;
    const tailH = 14;
    const boxY = pad;
    const boxH = h - pad * 2 - tailH;
    const pts = shoutPolygonPoints(pad, boxY, w - pad * 2, boxH);
    const t = textBox(w, boxY, boxH);
    for (const [x, y] of pts) {
      const inside = x > t.x1 && x < t.x2 && y > t.y1 && y < t.y2;
      assert.equal(inside, false, `point ${x},${y} inside text box for ${w}x${h}`);
    }
  }
});

test("shout uses wider text padding than other bubbles", () => {
  assert.ok(bubbleTextPadX("shout") > bubbleTextPadX("speech"));
  assert.equal(bubbleTextPadX("speech"), 16);
});
