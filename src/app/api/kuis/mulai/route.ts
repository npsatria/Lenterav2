import { randomInt } from "node:crypto";
import { BACAAN, hitungKata } from "../../../../data/bacaan";
import { buatToken, minBacaMs } from "../../../../lib/kartuBaca";
import { bacaBadan, galat, rahasiaKartu } from "../../../../server/jawabApi";
import { SOAL_KUIS } from "../../../../server/soalKuis";

function acak<T>(daftar: T[]): T[] {
  const hasil = [...daftar];
  for (let i = hasil.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [hasil[i], hasil[j]] = [hasil[j], hasil[i]];
  }
  return hasil;
}

export async function POST(req: Request) {
  const rahasia = rahasiaKartu();
  if (!rahasia) return galat("Layanan kuis belum dikonfigurasi.", 500);
  const badan = await bacaBadan(req);
  if (!badan || typeof badan.ceritaId !== "string") return galat("Permintaan tidak sah.", 400);
  const bacaan = BACAAN.find((b) => b.ceritaId === badan.ceritaId);
  if (!bacaan) return galat("Cerita tidak ditemukan.", 404);

  return Response.json({
    token: buatToken({ jenis: "mulai", ceritaId: bacaan.ceritaId, waktu: Date.now() }, rahasia),
    minBacaMs: minBacaMs(hitungKata(bacaan.paragraf)),
    soal: acak(SOAL_KUIS[bacaan.ceritaId]).map(({ id, tanya, pilihan }) => ({
      id,
      tanya,
      pilihan: acak(pilihan),
    })),
  });
}
