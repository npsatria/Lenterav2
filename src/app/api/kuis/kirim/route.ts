import { BACAAN, hitungKata } from "../../../../data/bacaan";
import {
  bacaToken,
  buatToken,
  cekWaktuMulai,
  hitungSkor,
  minBacaMs,
  rapikanIsian,
  type TokenKartu,
} from "../../../../lib/kartuBaca";
import {
  bacaBadan,
  catatPercobaanToken,
  cekBatasLaju,
  galat,
  okJson,
  rahasiaKartu,
} from "../../../../server/jawabApi";
import { SOAL_KUIS } from "../../../../server/soalKuis";

const SKOR_LULUS = 4;

export async function POST(req: Request) {
  if (!cekBatasLaju(req, "kuis-kirim", 15)) {
    return galat("Terlalu banyak permintaan. Coba lagi sebentar.", 429);
  }
  const rahasia = rahasiaKartu();
  if (!rahasia) return galat("Layanan kuis belum dikonfigurasi.", 500);
  const badan = await bacaBadan(req);
  if (!badan || typeof badan.token !== "string") return galat("Permintaan tidak sah.", 400);

  const nama = rapikanIsian(badan.nama, 60);
  const kelas = rapikanIsian(badan.kelas, 20);
  if (!nama || !kelas) return galat("Isi nama (maks. 60) dan kelas (maks. 20 karakter).", 400);

  const mulai = bacaToken(badan.token, "mulai", rahasia);
  if (!mulai) return galat("Sesi kuis tidak sah.", 400);
  if (!catatPercobaanToken(badan.token, 5)) {
    return galat("Batas percobaan untuk sesi kuis ini habis. Muat ulang soal.", 429);
  }
  const bacaan = BACAAN.find((b) => b.ceritaId === mulai.ceritaId);
  if (!bacaan) return galat("Cerita tidak ditemukan.", 404);

  const sekarang = Date.now();
  const status = cekWaktuMulai(mulai.waktu, minBacaMs(hitungKata(bacaan.paragraf)), sekarang);
  if (status === "kedaluwarsa") return galat("Sesi kuis sudah kedaluwarsa.", 400);
  if (status === "terlalu-cepat") return galat("Waktu membaca belum cukup.", 425);

  const soal = SOAL_KUIS[mulai.ceritaId];
  const skor = hitungSkor(Object.fromEntries(soal.map((s) => [s.id, s.kunci])), badan.jawaban);
  // Skor tidak dikirim saat gagal, agar jawaban tidak bisa ditebak satu per satu.
  if (skor < SKOR_LULUS) return okJson({ lulus: false });

  const data: TokenKartu = {
    jenis: "kartu",
    nama,
    kelas,
    ceritaId: mulai.ceritaId,
    skor,
    total: soal.length,
    waktu: sekarang,
  };
  // data ikut dikirim agar HP tidak perlu permintaan kedua yang bisa gagal.
  return okJson({ lulus: true, kartu: buatToken(data, rahasia), data });
}
