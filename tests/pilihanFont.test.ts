import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_FONT_PRESET,
  FONT_PRESETS,
  normalizeFontPresetKey,
  resolveCanvasFontFamily,
  waitForCanvasFonts,
  type FontPresetKey,
} from "../src/lib/pilihanFont.ts";

test("all Google Font presets define valid display, subtitle, body, and mono stacks", () => {
  const keys = Object.keys(FONT_PRESETS) as FontPresetKey[];
  assert.deepEqual(keys, [
    "editorial-nusantara",
    "broadside-ringkas",
    "antologi-arsip",
  ]);

  for (const key of keys) {
    const preset = FONT_PRESETS[key];
    assert.ok(preset.label.trim().length > 0, `${key} label`);
    assert.ok(preset.display.trim().length > 0, `${key} display`);
    assert.ok(preset.subtitle.trim().length > 0, `${key} subtitle`);
    assert.ok(preset.body.trim().length > 0, `${key} body`);
    assert.ok(preset.mono.trim().length > 0, `${key} mono`);
  }
});

test("normalizeFontPresetKey migrates legacy keys and falls back safely", () => {
  assert.equal(
    normalizeFontPresetKey("editorial-nusantara"),
    "editorial-nusantara"
  );
  assert.equal(
    normalizeFontPresetKey("broadside-ringkas"),
    "broadside-ringkas"
  );
  assert.equal(normalizeFontPresetKey("antologi-arsip"), "antologi-arsip");

  assert.equal(normalizeFontPresetKey("opsi-a"), "editorial-nusantara");
  assert.equal(normalizeFontPresetKey("opsi-b"), "broadside-ringkas");
  assert.equal(normalizeFontPresetKey("opsi-c"), "antologi-arsip");

  assert.equal(normalizeFontPresetKey(null), DEFAULT_FONT_PRESET);
  assert.equal(normalizeFontPresetKey(undefined), DEFAULT_FONT_PRESET);
  assert.equal(normalizeFontPresetKey("unknown-preset"), DEFAULT_FONT_PRESET);
});

test("resolveCanvasFontFamily maps all 4 typography roles per preset", async () => {
  assert.match(
    resolveCanvasFontFamily("display", "editorial-nusantara"),
    /Fraunces/
  );
  assert.match(
    resolveCanvasFontFamily("subtitle", "editorial-nusantara"),
    /Newsreader/
  );
  assert.match(
    resolveCanvasFontFamily("sans", "editorial-nusantara"),
    /Plus Jakarta Sans/
  );
  assert.match(
    resolveCanvasFontFamily("mono", "editorial-nusantara"),
    /JetBrains Mono/
  );

  assert.match(
    resolveCanvasFontFamily("display", "broadside-ringkas"),
    /Libre Caslon Condensed/
  );
  assert.match(
    resolveCanvasFontFamily("subtitle", "broadside-ringkas"),
    /Literata/
  );
  assert.match(
    resolveCanvasFontFamily("sans", "broadside-ringkas"),
    /Figtree/
  );
  assert.match(
    resolveCanvasFontFamily("mono", "broadside-ringkas"),
    /IBM Plex Mono/
  );

  assert.match(
    resolveCanvasFontFamily("display", "antologi-arsip"),
    /Brygada 1918/
  );
  assert.match(
    resolveCanvasFontFamily("subtitle", "antologi-arsip"),
    /Instrument Sans/
  );
  assert.match(
    resolveCanvasFontFamily("sans", "antologi-arsip"),
    /Plus Jakarta Sans/
  );

  await waitForCanvasFonts();
});
