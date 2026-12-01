"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";
import type { TokenKartu } from "../lib/kartuBaca";
import { namaBerkasKartu } from "../lib/namaBerkas";

const LEBAR = 1080;
const TINGGI = 1350;

/** Bungkus teks per kata; kata yang lebih lebar dari baris dipecah per huruf, tidak dipotong. */
function bungkus(ctx: CanvasRenderingContext2D, teks: string, maks: number): string[] {
  const baris: string[] = [""];
  for (const kata of teks.split(" ")) {
    const kini = baris[baris.length - 1];
    const coba = kini ? `${kini} ${kata}` : kata;
    if (ctx.measureText(coba).width <= maks) {
      baris[baris.length - 1] = coba;
      continue;
    }
    if (kini) baris.push("");
    for (const huruf of Array.from(kata)) {
      const sambung = baris[baris.length - 1] + huruf;
      if (ctx.measureText(sambung).width <= maks) baris[baris.length - 1] = sambung;
      else baris.push(huruf);
    }
  }
  return baris;
}

export function KartuBaca({ token, data, judul }: { token: string; data: TokenKartu; judul: string }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const [siap, setSiap] = useState(false);
  const [rusak, setRusak] = useState(false);

  useEffect(() => {
    let batal = false;
    (async () => {
      const qr = document.createElement("canvas");
      await QRCode.toCanvas(qr, `${location.origin}/verifikasi#k=${token}`, { width: 520, margin: 2 });
      const ctx = kanvas.current?.getContext("2d");
      if (batal || !ctx) return;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, LEBAR, TINGGI);
      ctx.fillStyle = "#CE1126";
      ctx.fillRect(0, 0, LEBAR, 28);
      ctx.textAlign = "center";
      let y = 120;
      const tulis = (teks: string, ukuran: number, tebal = 400, warna = "#171717") => {
        ctx.font = `${tebal} ${ukuran}px system-ui, sans-serif`;
        ctx.fillStyle = warna;
        for (const b of bungkus(ctx, teks, LEBAR - 160)) {
          ctx.fillText(b, LEBAR / 2, y);
          y += ukuran * 1.3;
        }
      };
      tulis("KARTU BACA LENTERA", 40, 700, "#CE1126");
      y += 20;
      tulis(data.nama, 60, 700);
      tulis(`Kelas ${data.kelas}`, 36);
      y += 20;
      tulis(judul, 40, 600);
      const tanggal = new Date(data.waktu).toLocaleDateString("id-ID", { dateStyle: "long" });
      tulis(`Skor kuis ${data.skor}/${data.total} · ${tanggal}`, 32, 400, "#525252");
      const sisi = Math.min(520, TINGGI - y - 90);
      ctx.drawImage(qr, (LEBAR - sisi) / 2, y, sisi, sisi);
      y += sisi + 45;
      tulis("Pindai QR untuk memeriksa keaslian", 28, 400, "#525252");
      setSiap(true);
    })().catch(() => setRusak(true));
    return () => {
      batal = true;
    };
  }, [token, data, judul]);

  function unduh() {
    kanvas.current?.toBlob((blob) => {
      if (!blob) return setRusak(true);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = namaBerkasKartu(data.nama, data.ceritaId);
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  }

  return (
    <div className="space-y-3">
      <canvas
        ref={kanvas}
        width={LEBAR}
        height={TINGGI}
        role="img"
        aria-label={`Kartu Baca ${data.nama}, kelas ${data.kelas}, ${judul}, skor ${data.skor} dari ${data.total}`}
        className="w-full max-w-sm rounded-xl border border-[var(--pryzm-border)]"
      />
      {rusak && <p role="alert" className="text-sm">Gambar kartu gagal dibuat. Salin kode kartu di bawah ini untuk guru.</p>}
      {rusak && <textarea readOnly value={token} className="w-full rounded-lg border border-[var(--pryzm-border)] bg-transparent p-2 text-xs" />}
      <button
        type="button"
        onClick={unduh}
        disabled={!siap}
        className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[var(--pryzm-primary)] px-5 text-sm font-semibold text-[var(--pryzm-primary-fg)] disabled:opacity-50"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>Unduh PNG</span>
      </button>
      <p className="text-sm font-medium">Unduh kartu sebelum menutup halaman. Kartu tidak disimpan.</p>
      <p className="text-sm">Setelah diunduh, kirim kartu ini ke gurumu lewat WhatsApp atau Google Classroom.</p>
    </div>
  );
}
