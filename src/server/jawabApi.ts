/* Pembantu bersama tiga route kuis. */
import { createHash } from "node:crypto";

const NO_STORE = { "Cache-Control": "no-store" } as const;
const MAX_JSON_BODY_CHARS = 16_384;
const TOKEN_TTL_MS = 86_400_000;

const ipBuckets = new Map<string, { count: number; resetAt: number }>();
const tokenAttempts = new Map<string, { count: number; expiresAt: number }>();

export const galat = (pesan: string, status: number) =>
  Response.json({ galat: pesan }, { status, headers: NO_STORE });

export const okJson = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: NO_STORE });

export function rahasiaKartu(): string | null {
  const nilai = process.env.KARTU_SECRET ?? "";
  return nilai.length >= 32 ? nilai : null;
}

export async function bacaBadan(req: Request): Promise<Record<string, unknown> | null> {
  const contentType = req.headers.get("content-type");
  if (contentType && !contentType.toLowerCase().includes("application/json")) {
    return null;
  }
  try {
    const teks = await req.text();
    if (!teks || teks.length > MAX_JSON_BODY_CHARS) return null;
    const isi: unknown = JSON.parse(teks);
    return isi && typeof isi === "object" && !Array.isArray(isi)
      ? (isi as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function cekBatasLaju(
  req: Request,
  scope: string,
  maks: number,
  jendelaMs = 60_000
): boolean {
  const sekarang = Date.now();
  if (ipBuckets.size > 500) {
    for (const [k, v] of ipBuckets) {
      if (v.resetAt <= sekarang) ipBuckets.delete(k);
    }
  }
  const forwarded = req.headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";
  const kunci = `${scope}:${ip}`;
  const entri = ipBuckets.get(kunci);
  if (!entri || entri.resetAt <= sekarang) {
    ipBuckets.set(kunci, { count: 1, resetAt: sekarang + jendelaMs });
    return true;
  }
  if (entri.count >= maks) return false;
  entri.count += 1;
  return true;
}

export function catatPercobaanToken(token: string, maks = 5): boolean {
  const sekarang = Date.now();
  if (tokenAttempts.size > 1000) {
    for (const [k, v] of tokenAttempts) {
      if (v.expiresAt <= sekarang) tokenAttempts.delete(k);
    }
  }
  const hash = createHash("sha256").update(token).digest("hex");
  const entri = tokenAttempts.get(hash);
  if (!entri || entri.expiresAt <= sekarang) {
    tokenAttempts.set(hash, { count: 1, expiresAt: sekarang + TOKEN_TTL_MS });
    return true;
  }
  if (entri.count >= maks) return false;
  entri.count += 1;
  return true;
}
