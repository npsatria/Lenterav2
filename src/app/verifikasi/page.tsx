"use client";

import { useCallback, useEffect, useState } from "react";
import type { TokenKartu } from "../../lib/kartuBaca";

type Hasil =
  | { status: "kosong" | "memeriksa" | "tidak-sah" }
  | { status: "asli"; data: TokenKartu; judul: string }
  | { status: "galat"; pesan: string };

/** Menerima token saja atau alamat lengkap hasil pindaian. */
const ambilToken = (teks: string) => teks.trim().split("#k=").pop() ?? "";

export default function VerifikasiPage() {
  const [hasil, setHasil] = useState<Hasil>({ status: "kosong" });
  const [tempel, setTempel] = useState("");

  const periksa = useCallback(async (kartu: string) => {
    if (!kartu) return;
    setHasil({ status: "memeriksa" });
    try {
      // POST: token berisi nama, jadi tidak boleh masuk log URL.
      const res = await fetch("/api/kuis/verifikasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kartu }),
      });
      const isi = await res.json();
      if (!res.ok) return setHasil({ status: "galat", pesan: isi.galat ?? "Pemeriksaan gagal." });
      setHasil(isi.asli ? { status: "asli", data: isi.data, judul: isi.judul } : { status: "tidak-sah" });
    } catch {
      setHasil({ status: "galat", pesan: "Tidak bisa menghubungi server. Ini belum berarti kartu palsu." });
    }
  }, []);

  useEffect(() => {
    const dariAlamat = () => {
      if (location.hash.startsWith("#k=")) void periksa(location.hash.slice(3));
    };
    dariAlamat();
    window.addEventListener("hashchange", dariAlamat);
    return () => window.removeEventListener("hashchange", dariAlamat);
  }, [periksa]);

  return (
    <main className="min-h-screen bg-[var(--pryzm-bg)] px-4 py-10 text-[var(--pryzm-fg)] sm:px-6">
      <div className="mx-auto max-w-lg space-y-6">
        <h1 className="font-heading text-2xl font-semibold">Verifikasi Kartu Baca</h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void periksa(ambilToken(tempel));
          }}
          className="space-y-2"
        >
          <label className="block text-sm">
            Tempel tautan atau kode kartu
            <input
              value={tempel}
              onChange={(e) => setTempel(e.target.value)}
              autoComplete="off"
              className="mt-1 w-full rounded-lg border border-[var(--pryzm-border)] bg-transparent px-3 py-2 text-base"
            />
          </label>
          <button type="submit" className="min-h-[42px] cursor-pointer rounded-lg bg-[var(--pryzm-primary)] px-5 text-sm font-semibold text-[var(--pryzm-primary-fg)]">
            Periksa
          </button>
        </form>

        <div role="status">
          {hasil.status === "memeriksa" && <p>Memeriksa...</p>}
          {hasil.status === "galat" && (
            <p className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-sm text-[#FCA5A5]">
              {hasil.pesan}
            </p>
          )}
          {hasil.status === "tidak-sah" && (
            <p className="rounded-xl border-2 border-[#CE1126] p-4 text-lg font-bold">Kartu TIDAK SAH</p>
          )}
          {hasil.status === "asli" && (
            <div className="space-y-1 rounded-xl border-2 border-[#15803D] p-4">
              <p className="text-lg font-bold">Kartu ASLI</p>
              <p>Nama: {hasil.data.nama}</p>
              <p>Kelas: {hasil.data.kelas}</p>
              <p>Cerita: {hasil.judul}</p>
              <p>Skor: {hasil.data.skor}/{hasil.data.total}</p>
              <p>Tanggal: {new Date(hasil.data.waktu).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" })}</p>
            </div>
          )}
        </div>

        <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--pryzm-fg-muted)]">
          <li>Cocokkan data di atas dengan kartu yang dikirim siswa. Gambar kartu bisa diedit.</li>
          <li>Pastikan alamat situs ini adalah alamat resmi dari sekolah. QR palsu bisa mengarah ke situs tiruan.</li>
          <li>Kartu asli tidak membuktikan siswa membaca sendiri.</li>
        </ul>
      </div>
    </main>
  );
}
