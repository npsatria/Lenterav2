import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KuisBaca } from "../../../components/KuisBaca";
import { TombolDengarkan } from "../../../components/RuangBaca";
import { BACAAN } from "../../../data/bacaan";
import { FOLKLORE_IMAGES, FOLKLORE_STORIES } from "../../../data/ceritaRakyat";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return BACAAN.map((b) => ({ id: b.ceritaId }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const cerita = FOLKLORE_STORIES.find((s) => s.id === id);
  return { title: cerita ? `${cerita.title} · Ruang Baca` : "Ruang Baca" };
}

export default async function BacaCeritaPage({ params }: Props) {
  const { id } = await params;
  const bacaan = BACAAN.find((b) => b.ceritaId === id);
  const cerita = FOLKLORE_STORIES.find((s) => s.id === id);
  if (!bacaan || !cerita) notFound();
  const gambar = FOLKLORE_IMAGES.filter((g) => g.storyId === id).slice(0, 3);

  return (
    <main className="min-h-screen bg-[var(--pryzm-bg)] px-4 py-10 text-[var(--pryzm-fg)] sm:px-6">
      <article className="mx-auto max-w-2xl space-y-6">
        <Link href="/baca" className="text-sm text-[var(--pryzm-fg-muted)] underline-offset-4 hover:underline">
          ← Rak cerita
        </Link>
        <header className="space-y-2">
          <p className="text-sm text-[var(--pryzm-fg-muted)]">{cerita.region}</p>
          <h1 className="font-heading text-3xl font-semibold">{cerita.title}</h1>
          <TombolDengarkan paragraf={bacaan.paragraf} />
        </header>

        {gambar.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {gambar.map((g) => (
              <img key={g.id} src={g.src} alt={g.label} className="aspect-square w-full rounded-lg object-cover" />
            ))}
          </div>
        )}

        <div className="space-y-4 text-base leading-8">
          {bacaan.paragraf.map((p) => (
            <p key={p.slice(0, 40)}>{p}</p>
          ))}
        </div>

        {cerita.glossary.length > 0 && (
          <section className="rounded-2xl border border-[var(--pryzm-border)] bg-[var(--pryzm-card)] p-5">
            <h2 className="font-heading text-lg font-semibold">Glosarium</h2>
            <dl className="mt-3 space-y-2 text-sm">
              {cerita.glossary.map((item) => (
                <div key={item.term}>
                  <dt className="font-semibold">{item.term}</dt>
                  <dd className="text-[var(--pryzm-fg-muted)]">{item.meaning}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <KuisBaca ceritaId={cerita.id} judul={cerita.title} />

        <Link
          href={`/?cerita=${cerita.id}`}
          className="inline-flex min-h-[42px] items-center rounded-lg border border-[var(--pryzm-border)] bg-[var(--pryzm-card)] px-5 text-sm font-semibold"
        >
          Jadikan komik di Studio
        </Link>

        <section className="text-sm text-[var(--pryzm-fg-muted)]">
          <h2 className="font-semibold">Sumber cerita (diceritakan ulang)</h2>
          <ul className="mt-1 space-y-1">
            {bacaan.sumber.map((s) => (
              <li key={s.judul}>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                    {s.judul}
                  </a>
                ) : (
                  s.judul
                )}
              </li>
            ))}
          </ul>
        </section>
      </article>
    </main>
  );
}
