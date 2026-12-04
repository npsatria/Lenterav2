/* Token Kartu Baca: base64url(JSON).base64url(HMAC-SHA256). Hanya dipakai di server. */
import { Buffer } from "node:buffer";
import { createHmac, timingSafeEqual } from "node:crypto";

export type TokenMulai = { jenis: "mulai"; ceritaId: string; waktu: number };
export type TokenKartu = {
  jenis: "kartu";
  nama: string;
  kelas: string;
  ceritaId: string;
  skor: number;
  total: number;
  waktu: number;
};

const MASA_BERLAKU_MULAI_MS = 86_400_000;

function tandaTangan(isi: string, rahasia: string): Buffer {
  if (rahasia.length < 32) throw new Error("Rahasia minimal 32 karakter.");
  return createHmac("sha256", rahasia).update(isi).digest();
}

export function buatToken(data: TokenMulai | TokenKartu, rahasia: string): string {
  const isi = Buffer.from(JSON.stringify(data)).toString("base64url");
  return `${isi}.${tandaTangan(isi, rahasia).toString("base64url")}`;
}

export function bacaToken<J extends "mulai" | "kartu">(
  token: string,
  jenis: J,
  rahasia: string
): Extract<TokenMulai | TokenKartu, { jenis: J }> | null {
  const bagian = token.split(".");
  if (bagian.length !== 2) return null;
  const [isi, ttd] = bagian;
  const benar = Buffer.from(tandaTangan(isi, rahasia).toString("base64url"));
  const diberi = Buffer.from(ttd);
  if (diberi.length !== benar.length || !timingSafeEqual(diberi, benar)) return null;
  try {
    const data: unknown = JSON.parse(Buffer.from(isi, "base64url").toString("utf8"));
    if (!data || typeof data !== "object") return null;
    const obj = data as { jenis?: unknown };
    return obj.jenis === jenis
      ? (data as Extract<TokenMulai | TokenKartu, { jenis: J }>)
      : null;
  } catch {
    return null;
  }
}

export function rapikanIsian(nilai: unknown, maks: number): string | null {
  if (typeof nilai !== "string") return null;
  const rapi = nilai
    .normalize("NFC")
    .replace(/\s+/g, " ")
    // Karakter kontrol dan tak terlihat (termasuk pembalik arah teks) bisa mengelabui tampilan nama.
    .replace(/[\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}]/gu, "")
    .replace(/ {2,}/g, " ")
    .trim();
  return rapi.length > 0 && rapi.length <= maks ? rapi : null;
}

export function minBacaMs(jumlahKata: number): number {
  return Math.round((jumlahKata / 300) * 60_000);
}

export function cekWaktuMulai(
  waktu: number,
  minMs: number,
  sekarang: number
): "ok" | "terlalu-cepat" | "kedaluwarsa" {
  const lewat = sekarang - waktu;
  if (lewat > MASA_BERLAKU_MULAI_MS) return "kedaluwarsa";
  return lewat < minMs ? "terlalu-cepat" : "ok";
}

export function hitungSkor(kunci: Record<string, string>, jawaban: unknown): number {
  if (!jawaban || typeof jawaban !== "object") return 0;
  const isi = jawaban as Record<string, unknown>;
  return Object.entries(kunci).filter(([id, benar]) => isi[id] === benar).length;
}
