import test from "node:test";
import assert from "node:assert/strict";
import { BACAAN } from "../src/data/bacaan.ts";
import { SOAL_KUIS } from "../src/server/soalKuis.ts";

test("tiap bacaan punya 3 soal pemahaman dan 2 numerasi dengan kunci sah", () => {
  for (const { ceritaId } of BACAAN) {
    const s = SOAL_KUIS[ceritaId];
    assert.equal(s.filter((x) => x.jenis === "pemahaman").length, 3, ceritaId);
    assert.equal(s.filter((x) => x.jenis === "numerasi").length, 2, ceritaId);
    assert.equal(new Set(s.map((x) => x.id)).size, 5);
    for (const x of s) {
      assert.ok(x.pilihan.includes(x.kunci), x.id);
      assert.equal(new Set(x.pilihan).size, x.pilihan.length, x.id);
    }
  }
});

test("kuis tidak bisa lulus tanpa membaca", () => {
  for (const [id, soal] of Object.entries(SOAL_KUIS)) {
    // Pola "pilih jawaban terpanjang" tidak boleh berhasil.
    const tertebak = soal.filter(
      (s) =>
        s.jenis === "pemahaman" &&
        s.pilihan.every((p) => p === s.kunci || p.length < s.kunci.length)
    );
    assert.ok(tertebak.length <= 1, `${id}: ${tertebak.map((s) => s.id)}`);
    // Dua soal numerasi: angkanya hanya ada di naskah, tidak tertulis di soal.
    const butuhNaskah = soal.filter(
      (s) => s.jenis === "numerasi" && /menurut cerita/i.test(s.tanya)
    );
    assert.equal(butuhNaskah.length, 2, `${id}: numerasi harus merujuk naskah`);
  }
});
