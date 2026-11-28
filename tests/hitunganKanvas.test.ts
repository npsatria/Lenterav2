import assert from "node:assert/strict";
import test from "node:test";
import {
  buildPanelsForLayout,
  computeStudioMetrics,
  evaluateLenteraMissions,
  getDocPages,
  PAGE_PRESETS,
  snapValue,
} from "../src/lib/hitunganKanvas.ts";
import type { StudioDocument } from "../src/types/tipeStudio.ts";

test("buildPanelsForLayout produces expected panel counts and stays within safe margin", () => {
  const cases = [
    ["single-poster", 1],
    ["strip-3", 3],
    ["grid-2x2", 4],
    ["comic-4", 4],
    ["asymmetric-5", 5],
    ["manga-6", 6],
  ] as const;

  for (const [layoutId, expectedCount] of cases) {
    const panels = buildPanelsForLayout(layoutId, 794, 1123, 40, 14);
    assert.equal(panels.length, expectedCount, `${layoutId} panel count`);
    for (const p of panels) {
      assert.ok(p.x >= 40, `${layoutId} ${p.id} x >= safeMargin`);
      assert.ok(p.x + p.w <= 794 - 40 + 1, `${layoutId} ${p.id} fits right margin`);
      assert.ok(p.w > 100 && p.h > 80, `${layoutId} ${p.id} has usable size`);
    }
  }
});

test("snapValue aligns coordinates when enabled and rounds when disabled", () => {
  assert.equal(snapValue(23, 16, true), 16);
  assert.equal(snapValue(25, 16, true), 32);
  assert.equal(snapValue(23.4, 16, false), 23);
});

test("computeStudioMetrics calculates accurate page ratio, coverage, and DPI", () => {
  const panels = buildPanelsForLayout("grid-2x2", 794, 1123, 40, 14);
  const metrics = computeStudioMetrics({
    title: "Test Komik",
    subtitle: "LENTERA",
    author: "RPL",
    storyId: "timun-mas",
    presetId: "a4-portrait",
    layoutId: "grid-2x2",
    width: 794,
    height: 1123,
    background: "#FBF5E8",
    gridSize: 16,
    snapToGrid: true,
    showGrid: true,
    showSafeMargin: true,
    safeMargin: 40,
    gutter: 14,
    panels,
    layers: [
      {
        id: "t1",
        type: "text",
        name: "Judul",
        x: 40,
        y: 44,
        w: 400,
        h: 48,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        zIndex: 1,
        text: "Timun Mas Empat Stage Pusaka Nusantara",
        fontFamily: "display",
        fontSize: 28,
        fontWeight: 800,
        color: "#1C1917",
        bgColor: "transparent",
        align: "left",
        uppercase: true,
      },
    ],
  });

  assert.equal(metrics.ratioLabel, PAGE_PRESETS["a4-portrait"].ratioLabel);
  assert.ok(metrics.panelAreaPct > 40 && metrics.panelAreaPct < 90);
  assert.equal(
    Math.round((metrics.panelAreaPct + metrics.whitespacePct) * 10) / 10,
    100
  );
  assert.ok(metrics.effectiveDpiAt2x >= 190);
  assert.equal(metrics.wordCount, 6);
  assert.equal(metrics.safeMarginViolations, 0);
});

test("getDocPages wraps legacy single-page documents and evaluateLenteraMissions checks 4 pillars", () => {
  const panels = buildPanelsForLayout("strip-3", 794, 1123, 40, 14);
  const sampleDoc: StudioDocument = {
    title: "Biwar Penakluk Naga",
    subtitle: "Papua Tengah",
    author: "Siswa",
    storyId: "biwar-naga",
    presetId: "a4-portrait",
    layoutId: "strip-3",
    width: 794,
    height: 1123,
    background: "#FAF8F4",
    gridSize: 16,
    snapToGrid: true,
    showGrid: true,
    showSafeMargin: true,
    safeMargin: 40,
    gutter: 14,
    panels,
    layers: [
      {
        id: "st-1",
        type: "sticker",
        name: "Naga",
        x: 60,
        y: 160,
        w: 150,
        h: 150,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        zIndex: 1,
        stickerId: "naga-sungai",
        primaryColor: "#1B4D3E",
        accentColor: "#D97706",
      },
      {
        id: "st-2",
        type: "sticker",
        name: "Perahu",
        x: 240,
        y: 160,
        w: 150,
        h: 150,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        zIndex: 2,
        stickerId: "perahu-papua",
        primaryColor: "#7C2D12",
        accentColor: "#1B4D3E",
      },
      {
        id: "st-3",
        type: "sticker",
        name: "Biwar",
        x: 420,
        y: 160,
        w: 150,
        h: 150,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        zIndex: 3,
        stickerId: "ksatria",
        primaryColor: "#1B4D3E",
        accentColor: "#D97706",
      },
      {
        id: "b-1",
        type: "bubble",
        name: "Narasi",
        x: 60,
        y: 340,
        w: 320,
        h: 90,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        zIndex: 4,
        bubbleStyle: "narration",
        tailDir: "none",
        text: "Babak 1: Dengan 3 strategi terencana Biwar menyusuri sungai Tamanapia demi warga suku Kamoro.",
        fontSize: 13,
        textColor: "#161614",
        fillColor: "#FFFFFF",
        strokeColor: "#161614",
      },
      {
        id: "b-2",
        type: "bubble",
        name: "Dialog",
        x: 60,
        y: 450,
        w: 320,
        h: 90,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        zIndex: 5,
        bubbleStyle: "speech",
        tailDir: "bl",
        text: "Aku berangkat membawa 4 perahu sagu agar semua keluarga di kampung kembali aman dan sejahtera.",
        fontSize: 13,
        textColor: "#161614",
        fillColor: "#FFFFFF",
        strokeColor: "#161614",
      },
    ],
  };

  const pages = getDocPages(sampleDoc);
  assert.equal(pages.length, 1);

  const missions = evaluateLenteraMissions(sampleDoc);
  assert.equal(missions.length, 4);
  assert.ok(
    missions.every((m) => m.done),
    `Expected all 4 missions done, got: ${JSON.stringify(missions)}`
  );
});
