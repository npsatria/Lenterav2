"use client";

import { useCallback, useEffect, useState } from "react";
import type { TokenKartu } from "../lib/kartuBaca";
import { KartuBaca } from "./KartuBaca";

type Sesi = {
  token: string;
  minBacaMs: number;
  soal: { id: string; tanya: string; pilihan: string[] }[];
  diterima: number;
};

async function kirimApi(jalur: string, badan: unknown) {
  const res = await fetch(`/api/kuis/${jalur}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(badan),
    // Sinyal HP yang macet harus berakhir dengan "Kirim ulang", bukan menggantung.
    signal: AbortSignal.timeout?.(15_000),
  });
  return { status: res.status, isi: await res.json() };
}

const TOMBOL =
  "inline-flex min-h-[42px] cursor-pointer items-center rounded-lg bg-[var(--pryzm-primary)] px-5 text-sm font-semibold text-[var(--pryzm-primary-fg)] disabled:opacity-50";
const ISIAN =
  "mt-1 w-full rounded-lg border border-[var(--pryzm-border)] bg-transparent px-3 py-2 text-base";

export function KuisBaca({ ceritaId, judul }: { ceritaId: string; judul: string }) {
  const [sesi, setSesi] = useState<Sesi | null>(null);
  const [buka, setBuka] = useState(false);
  const [jawaban, setJawaban] = useState<Record<string, string>>({});
  const [nama, setNama] = useState("");
  const [kelas, setKelas] = useState("");
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [putus, setPutus] = useState(false);
  const [kartu, setKartu] = useState<{ token: string; data: TokenKartu } | null>(null);

  // Token diminta saat halaman dibuka, agar waktu membaca terhitung.
  const mintaSesi = useCallback(async () => {
    try {
      const { status, isi } = await kirimApi("mulai", { ceritaId });
      if (status !== 200) return setPesan(isi.galat ?? "Kuis belum tersedia.");
      setSesi({ ...isi, diterima: Date.now() });
    } catch {
      setPesan("Tidak bisa menghubungi server. Periksa koneksi, lalu coba lagi.");
    }
  }, [ceritaId]);

  useEffect(() => {
    void mintaSesi();
  }, [mintaSesi]);

  function gantiSesi(alasan: string) {
    setSesi(null);
    setJawaban({});
    setPesan(alasan);
    void mintaSesi();
  }

  async function ambilKartu(token: string) {
    const { isi } = await kirimApi("verifikasi", { kartu: token });
    if (!isi.asli) throw new Error("kartu tidak terbaca");
    setKartu({ token, data: isi.data });
    setPesan("");
  }

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (!sesi) return;
    if (sesi.soal.some((s) => !jawaban[s.id])) return setPesan("Jawab semua soal dulu.");
    setSibuk(true);
    setPutus(false);
    try {
      const { status, isi } = await kirimApi("kirim", { token: sesi.token, nama, kelas, jawaban });
      if (status === 425) {
        const sisa = Math.max(5, Math.ceil((sesi.minBacaMs - (Date.now() - sesi.diterima)) / 1000));
        setPesan(`Baca dulu ceritanya. Kirim lagi sekitar ${sisa} detik lagi.`);
      } else if (status !== 200) {
        const alasan: string = isi.galat ?? "Kuis gagal dikirim.";
        if (alasan.startsWith("Sesi")) gantiSesi(`${alasan} Soal dimuat ulang, waktu baca dihitung lagi.`);
        else setPesan(alasan);
      } else if (!isi.lulus) {
        gantiSesi("Belum lulus (minimal 4 dari 5 benar). Baca lagi ceritanya. Percobaan berikutnya menunggu waktu baca dari awal.");
      } else {
        await ambilKartu(isi.kartu);
      }
    } catch {
      setPutus(true);
      setPesan("Koneksi terputus. Jawabanmu masih ada.");
    } finally {
      setSibuk(false);
    }
  }

  if (kartu) return <KartuBaca token={kartu.token} data={kartu.data} judul={judul} />;

  return (
    <section className="space-y-4 rounded-2xl border border-[var(--pryzm-border)] bg-[var(--pryzm-card)] p-5">
      <h2 className="font-heading text-lg font-semibold">Kuis literasi dan numerasi</h2>
      {!buka ? (
        <button type="button" className={TOMBOL} onClick={() => setBuka(true)}>
          Mulai kuis
        </button>
      ) : !sesi ? (
        <button type="button" className={TOMBOL} onClick={() => { setPesan(""); void mintaSesi(); }}>
          Muat soal
        </button>
      ) : (
        <form onSubmit={kirim} className="space-y-5">
          {sesi.soal.map((s, nomor) => (
            <fieldset key={s.id} className="space-y-2">
              <legend className="text-sm font-semibold">{nomor + 1}. {s.tanya}</legend>
              {s.pilihan.map((p) => (
                <label key={p} className="flex cursor-pointer items-start gap-2 py-1 text-sm">
                  <input
                    type="radio"
                    name={s.id}
                    checked={jawaban[s.id] === p}
                    onChange={() => setJawaban((lama) => ({ ...lama, [s.id]: p }))}
                    className="mt-1"
                  />
                  <span>{p}</span>
                </label>
              ))}
            </fieldset>
          ))}
          <label className="block text-sm">
            Nama lengkap
            <input required maxLength={60} autoComplete="off" value={nama} onChange={(e) => setNama(e.target.value)} className={ISIAN} />
          </label>
          <label className="block text-sm">
            Kelas
            <input required maxLength={20} autoComplete="off" value={kelas} onChange={(e) => setKelas(e.target.value)} className={ISIAN} />
          </label>
          <button type="submit" disabled={sibuk} className={TOMBOL}>
            {sibuk ? "Mengirim..." : putus ? "Kirim ulang" : "Kirim jawaban"}
          </button>
        </form>
      )}
      <p role="status" className="text-sm font-medium">{pesan}</p>
    </section>
  );
}
