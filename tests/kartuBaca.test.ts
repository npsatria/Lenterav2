import test from "node:test";
import assert from "node:assert/strict";
import { bacaToken, buatToken, cekWaktuMulai, hitungSkor, minBacaMs, rapikanIsian } from "../src/lib/kartuBaca.ts";

const R = "x".repeat(32);
const mulai = { jenis: "mulai", ceritaId: "danau-toba", waktu: 1000 } as const;

test("token sah diterima, yang diubah atau salah kunci ditolak", () => {
  const t = buatToken(mulai, R);
  assert.deepEqual(bacaToken(t, "mulai", R), mulai);
  const [isi, ttd] = t.split(".");
  const palsu = Buffer.from(JSON.stringify({ ...mulai, waktu: 0 })).toString("base64url");
  assert.equal(bacaToken(`${palsu}.${ttd}`, "mulai", R), null);
  assert.equal(bacaToken(t, "mulai", "y".repeat(32)), null);
  for (const rusak of ["", "a", `${isi}.`, `${t}.x`]) assert.equal(bacaToken(rusak, "mulai", R), null);
});

test("jenis token tidak bisa ditukar dan rahasia pendek ditolak", () => {
  assert.equal(bacaToken(buatToken(mulai, R), "kartu", R), null);
  assert.throws(() => buatToken(mulai, "pendek"));
});

test("isian nama dirapikan atau ditolak", () => {
  assert.equal(rapikanIsian("  Ayu\u0000  Léstari ", 60), "Ayu Léstari");
  assert.equal(rapikanIsian("   ", 60), null);
  assert.equal(rapikanIsian("a".repeat(61), 60), null);
  assert.equal(rapikanIsian(42, 60), null);
});

test("waktu baca dan skor", () => {
  assert.equal(minBacaMs(500), 100_000);
  assert.equal(cekWaktuMulai(0, 100_000, 99_999), "terlalu-cepat");
  assert.equal(cekWaktuMulai(0, 100_000, 100_000), "ok");
  assert.equal(cekWaktuMulai(0, 100_000, 86_400_001), "kedaluwarsa");
  assert.equal(hitungSkor({ a: "1", b: "2" }, { a: "1", b: "x", c: "1" }), 1);
  assert.equal(hitungSkor({ a: "1" }, null), 0);
});

test("nama tak terlihat ditolak dan spasi sisa dirapatkan", () => {
  for (const kosong of ["‎", "‏؜", "⁠­", "ㅤ", "ᅟ"]) {
    assert.equal(rapikanIsian(kosong, 60), null, JSON.stringify(kosong));
  }
  assert.equal(rapikanIsian("Ayu \u0000 Lestari‎", 60), "Ayu Lestari");
});
