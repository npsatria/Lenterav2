import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BACAAN, hitungKata } from "../src/data/bacaan.ts";

test("setiap bacaan 400-700 kata, punya sumber, dan merujuk cerita yang ada", () => {
  const katalog = readFileSync("src/data/ceritaRakyat.ts", "utf8");
  assert.ok(BACAAN.length >= 3);
  for (const b of BACAAN) {
    const n = hitungKata(b.paragraf);
    assert.ok(n >= 400 && n <= 700, `${b.ceritaId}: ${n} kata`);
    assert.ok(b.sumber.length >= 1, b.ceritaId);
    assert.ok(katalog.includes(`id: "${b.ceritaId}"`), b.ceritaId);
  }
});

test("pesut disebut lumba-lumba air tawar, bukan sekadar mirip", () => {
  const teks = BACAAN.find((b) => b.ceritaId === "pesut-mahakam")!.paragraf.join(" ");
  assert.ok(teks.includes("lumba-lumba air tawar"));
  assert.ok(!teks.includes("mirip lumba-lumba"));
});

test("kelompok C1 tersedia di Ruang Baca", () => {
  const ids = BACAAN.map((b) => b.ceritaId);
  for (const id of ["biwar-naga", "malin-kundang", "batu-golog"]) assert.ok(ids.includes(id), id);
});

test("Batu Badaong tersedia di Ruang Baca", () => {
  assert.ok(BACAAN.some((b) => b.ceritaId === "batu-badaong"));
});
