import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SpotlightCard } from "../../components/RuangBaca";
import { BACAAN, hitungKata } from "../../data/bacaan";
import { FOLKLORE_IMAGES, FOLKLORE_STORIES } from "../../data/ceritaRakyat";

export const metadata: Metadata = { title: "Ruang Baca · Bonbori" };

export default function RakBacaPage() {
  const daftarCerita = BACAAN.map((bacaan) => {
    const cerita = FOLKLORE_STORIES.find((s) => s.id === bacaan.ceritaId);
    if (!cerita) return null;
    const gambar = FOLKLORE_IMAGES.find((g) => g.storyId === cerita.id);
    return { bacaan, cerita, gambar };
  }).filter((item): item is NonNullable<typeof item> => item !== null);

  const adaFeaturedBanner = daftarCerita.length > 3 && daftarCerita.length % 3 === 1;
  const featured = adaFeaturedBanner ? daftarCerita[0] : null;
  const sisaCerita = featured ? daftarCerita.slice(1) : daftarCerita;

  return (
    <div className="min-h-screen bg-[var(--pryzm-bg)] text-[var(--pryzm-fg)]">
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-black/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg py-1 transition-opacity hover:opacity-85"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 bg-white/[0.08]">
                <img
                  src="/assets/logo/bonbori-white.svg"
                  alt=""
                  className="h-4 w-4"
                  aria-hidden="true"
                />
              </span>
              <span className="font-heading text-[15px] font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                BONBORI
              </span>
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--pryzm-fg-muted)] transition-colors hover:text-[var(--pryzm-fg)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Halaman awal</span>
            </Link>
          </div>

          <Link
            href="/"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/18 bg-white/[0.12] px-3 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-white/[0.20]"
          >
            <span>Buka studio</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main className="py-10 sm:py-12">
        <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
          <header className="space-y-2">
            <p className="font-ui-mono text-xs tracking-wider text-[var(--pryzm-fg-muted)] uppercase">
              Digitalisasi cerita rakyat
            </p>
            <h1 className="font-heading text-3xl font-semibold">Ruang Baca</h1>
            <p className="max-w-[60ch] text-sm text-[var(--pryzm-fg-muted)]">
              Pilih satu cerita, baca sampai selesai, kerjakan kuis, lalu unduh Kartu Baca.
            </p>
          </header>

          {featured && (
            <SpotlightCard className="rounded-2xl border border-[var(--pryzm-border)] bg-[var(--pryzm-card)] transition-colors hover:border-[#818CF8]/45">
              <Link
                href={`/baca/${featured.cerita.id}`}
                className="group grid md:grid-cols-[1.2fr_1fr]"
              >
                {featured.gambar && (
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0D0D0D] md:aspect-auto md:min-h-[240px]">
                    <img
                      src={featured.gambar.src}
                      alt={featured.cerita.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                )}
                <div className="flex flex-col justify-between gap-4 p-6">
                  <div className="space-y-2">
                    <span className="font-ui-mono inline-block rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-[#FCBB00] uppercase">
                      Pilihan Utama · {featured.cerita.region}
                    </span>
                    <h2 className="font-heading text-2xl font-semibold text-[#FAFAFA]">
                      {featured.cerita.title}
                    </h2>
                    <p className="line-clamp-3 text-sm leading-relaxed text-[var(--pryzm-fg-muted)]">
                      {featured.cerita.summary}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 text-xs text-[var(--pryzm-fg-muted)]">
                    <span>{hitungKata(featured.bacaan.paragraf)} kata</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#FAFAFA]">
                      <span>Mulai baca</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            </SpotlightCard>
          )}

          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sisaCerita.map(({ bacaan, cerita, gambar }) => (
              <li key={cerita.id} className="flex">
                <SpotlightCard className="w-full rounded-2xl border border-[var(--pryzm-border)] bg-[var(--pryzm-card)] transition-colors hover:border-[#818CF8]/45">
                  <Link
                    href={`/baca/${cerita.id}`}
                    className="group flex h-full w-full flex-col"
                  >
                    {gambar && (
                      <div className="aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#0D0D0D]">
                        <img
                          src={gambar.src}
                          alt={cerita.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col justify-between gap-3 p-5">
                      <div className="space-y-1.5">
                        <p className="text-xs text-[var(--pryzm-fg-muted)]">{cerita.region}</p>
                        <h2 className="font-heading text-lg font-semibold">{cerita.title}</h2>
                      </div>
                      <p className="text-xs text-[var(--pryzm-fg-muted)]">
                        {hitungKata(bacaan.paragraf)} kata
                      </p>
                    </div>
                  </Link>
                </SpotlightCard>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}
