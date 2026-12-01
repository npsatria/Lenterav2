import type { Metadata } from "next";
import Link from "next/link";
import { BACAAN, hitungKata } from "../../data/bacaan";
import { FOLKLORE_IMAGES, FOLKLORE_STORIES } from "../../data/ceritaRakyat";

export const metadata: Metadata = { title: "Ruang Baca · LENTERA" };

export default function RakBacaPage() {
  return (
    <main className="min-h-screen bg-[var(--pryzm-bg)] px-4 py-10 text-[var(--pryzm-fg)] sm:px-6">
      <div className="mx-auto max-w-5xl space-y-8">
        <Link href="/" className="text-sm text-[var(--pryzm-fg-muted)] underline-offset-4 hover:underline">
          ← Halaman awal
        </Link>
        <header className="space-y-2">
          <p className="font-ui-mono text-xs tracking-wider text-[var(--pryzm-fg-muted)] uppercase">
            Digitalisasi cerita rakyat
          </p>
          <h1 className="font-heading text-3xl font-semibold">Ruang Baca</h1>
          <p className="max-w-[60ch] text-sm text-[var(--pryzm-fg-muted)]">
            Pilih satu cerita, baca sampai selesai, kerjakan kuis, lalu unduh Kartu Baca.
          </p>
        </header>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BACAAN.map((bacaan) => {
            const cerita = FOLKLORE_STORIES.find((s) => s.id === bacaan.ceritaId);
            if (!cerita) return null;
            const gambar = FOLKLORE_IMAGES.find((g) => g.storyId === cerita.id);
            return (
              <li key={cerita.id}>
                <Link
                  href={`/baca/${cerita.id}`}
                  className="block h-full overflow-hidden rounded-2xl border border-[var(--pryzm-border)] bg-[var(--pryzm-card)]"
                >
                  {gambar && (
                    <img src={gambar.src} alt="" className="aspect-[16/10] w-full object-cover" />
                  )}
                  <div className="space-y-1.5 p-5">
                    <p className="text-xs text-[var(--pryzm-fg-muted)]">{cerita.region}</p>
                    <h2 className="font-heading text-lg font-semibold">{cerita.title}</h2>
                    <p className="text-xs text-[var(--pryzm-fg-muted)]">
                      {hitungKata(bacaan.paragraf)} kata
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
