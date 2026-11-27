"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, Compass, Feather, Sparkles } from "lucide-react";
import { SplitText } from "./SplitText";

export type FontPresetKey = "opsi-a" | "opsi-b" | "opsi-c";

export const FONT_PRESETS: Record<
  FontPresetKey,
  { label: string; display: string; body: string }
> = {
  "opsi-a": {
    label: "Fraunces + Onest (Opsi A)",
    display: '"Fraunces", Georgia, serif',
    body: '"Onest", ui-sans-serif, system-ui, sans-serif',
  },
  "opsi-b": {
    label: "Instrument Serif + Sans (Opsi B)",
    display: '"Instrument Serif", Georgia, serif',
    body: '"Instrument Sans", ui-sans-serif, system-ui, sans-serif',
  },
  "opsi-c": {
    label: "Bricolage + Spline (Opsi C)",
    display: '"Bricolage Grotesque", ui-sans-serif, sans-serif',
    body: '"Spline Sans", ui-sans-serif, system-ui, sans-serif',
  },
};

export function applyFontPreset(key: FontPresetKey) {
  if (typeof document === "undefined") return;
  const preset = FONT_PRESETS[key];
  document.documentElement.style.setProperty("--font-display", preset.display);
  document.documentElement.style.setProperty("--font-body", preset.body);
}

interface WelcomeScreenProps {
  fontPreset: FontPresetKey;
  onChangeFont: (key: FontPresetKey) => void;
  hasConsented: boolean;
  onConsentChange: (checked: boolean) => void;
  savedDraftInfo: { title: string; storyId: string; pageCount: number } | null;
  onResumeDraft: () => void;
  onDiscardDraft: () => void;
  onOpenAtlas: () => void;
  onOpenCustomWizard: () => void;
  onSkipToStudio: () => void;
}

export function WelcomeScreen({
  fontPreset,
  onChangeFont,
  hasConsented,
  onConsentChange,
  savedDraftInfo,
  onResumeDraft,
  onDiscardDraft,
  onOpenAtlas,
  onOpenCustomWizard,
  onSkipToStudio,
}: WelcomeScreenProps) {
  const resumeDialogRef = useRef<HTMLDialogElement>(null);
  const [goalHint, setGoalHint] = useState<"langka" | "daerah" | "cepat">(
    "langka"
  );
  const [dismissedDraftModal, setDismissedDraftModal] = useState(false);

  const showDraftDialog = Boolean(
    savedDraftInfo && hasConsented && !dismissedDraftModal
  );

  useEffect(() => {
    const dialog = resumeDialogRef.current;
    if (!dialog) return;
    if (showDraftDialog && !dialog.open) {
      dialog.showModal();
    } else if (!showDraftDialog && dialog.open) {
      dialog.close();
    }
  }, [showDraftDialog]);

  const guideMessage: Record<typeof goalHint, string> = {
    langka:
      "Mulai dari kisah daerah yang jarang muncul di buku pelajaran, seperti Suri Ikun dari Timor, Hainuwele dari Pulau Seram, atau Biwar dari Mimika.",
    daerah:
      "Catat cerita tutur dari keluarga atau arsip sekolah ke formulir singkat. Aplikasi langsung menyusun kerangka komik dua halaman siap sunting.",
    cepat:
      "Langsung buka meja studio dengan templat awal yang sudah terisi panel, dialog, dan pengukur margin cetak.",
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4] text-[#171717]">
      {/* Minimal Single Header with Font Switcher */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D8] px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-sm border border-[#171717] bg-[#1B4D3E] font-display text-base font-bold text-[#FAF8F4]">
            L
          </div>
          <span className="font-display text-base font-bold tracking-tight">
            LENTERA Studio
          </span>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-[#5C574F]">
            <span>Font:</span>
            <select
              aria-label="Pilih kombinasi Google Font"
              value={fontPreset}
              onChange={(e) => onChangeFont(e.target.value as FontPresetKey)}
              className="min-block-size-[2.25rem] rounded-sm border border-[#E5E0D8] bg-white px-2.5 py-1 text-xs font-medium text-[#171717] focus:border-[#1B4D3E] focus:outline-none"
            >
              {Object.entries(FONT_PRESETS).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onSkipToStudio}
            className="min-block-size-[2.25rem] rounded-sm border border-[#E5E0D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#171717] hover:bg-[#F1ECE2]"
          >
            Lewati ke Studio
          </button>
        </div>
      </header>

      {/* Spacious Centered Hero + Story Guide (>=45% Negative Space) */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-12 md:py-20">
        <div className="space-y-6">
          <p className="text-sm font-semibold text-[#1B4D3E]">
            Program LENTERA · Literasi, Numerasi, Terampil Berkarya
          </p>

          <h1
            style={{
              fontSize: "clamp(1.75rem, 1.2rem + 2.2vw, 3rem)",
              lineHeight: 1.12,
            }}
            className="font-display font-bold tracking-tight text-[#171717]"
          >
            <SplitText text="Digitalisasi Cerita Rakyat Nusantara" />
          </h1>

          <p className="measure-prose text-base leading-relaxed text-[#5C574F]">
            Rakit komik cerita daerah yang jarang ditemukan lengkap dengan fakta
            numerasi, glosarium lokal, dan narasi suara otomatis di browser.
          </p>
        </div>

        {/* Rule-Based Story Guide (Zero LLM Cost) */}
        <section
          aria-label="Pemandu awal LENTERA"
          className="mt-10 rounded-md border border-[#E5E0D8] bg-white p-6"
        >
          <div className="flex items-start gap-3">
            <Sparkles
              className="mt-0.5 h-5 w-5 shrink-0 text-[#B83B24]"
              aria-hidden="true"
            />
            <div className="space-y-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#171717]">
                  Mau mulai dari mana hari ini?
                </h2>
                <p className="measure-prose mt-1 text-sm leading-relaxed text-[#5C574F]">
                  {guideMessage[goalHint]}
                </p>
              </div>

              <div className="grid gap-3 pt-2 sm:grid-cols-3">
                <button
                  type="button"
                  onMouseEnter={() => setGoalHint("langka")}
                  onFocus={() => setGoalHint("langka")}
                  onClick={onOpenAtlas}
                  className="flex min-block-size-[3.5rem] flex-col justify-between rounded-sm border border-[#1B4D3E] bg-[#1B4D3E] p-3.5 text-left text-[#FAF8F4] transition hover:bg-[#153D31]"
                >
                  <span className="flex items-center justify-between text-xs font-semibold">
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="mt-2 text-sm font-bold leading-snug">
                    Jelajahi Cerita Langka
                  </span>
                </button>

                <button
                  type="button"
                  onMouseEnter={() => setGoalHint("daerah")}
                  onFocus={() => setGoalHint("daerah")}
                  onClick={onOpenCustomWizard}
                  className="flex min-block-size-[3.5rem] flex-col justify-between rounded-sm border border-[#E5E0D8] bg-[#FAF8F4] p-3.5 text-left text-[#171717] transition hover:border-[#B83B24] hover:bg-[#F1ECE2]"
                >
                  <span className="flex items-center justify-between text-xs font-semibold text-[#B83B24]">
                    <Feather className="h-4 w-4" aria-hidden="true" />
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="mt-2 text-sm font-bold leading-snug">
                    Angkat Cerita Daerah
                  </span>
                </button>

                <button
                  type="button"
                  onMouseEnter={() => setGoalHint("cepat")}
                  onFocus={() => setGoalHint("cepat")}
                  onClick={onSkipToStudio}
                  className="flex min-block-size-[3.5rem] flex-col justify-between rounded-sm border border-[#E5E0D8] bg-[#FAF8F4] p-3.5 text-left text-[#171717] transition hover:border-[#171717] hover:bg-[#F1ECE2]"
                >
                  <span className="flex items-center justify-between text-xs font-semibold text-[#5C574F]">
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="mt-2 text-sm font-bold leading-snug">
                    Langsung ke Studio
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* First-time Cookie/LocalStorage Consent (hidden once consented) */}
        {!hasConsented && (
          <label className="mt-6 flex cursor-pointer items-start gap-2.5 text-xs text-[#5C574F]">
            <input
              type="checkbox"
              checked={hasConsented}
              onChange={(e) => onConsentChange(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#1B4D3E]"
            />
            <span className="measure-prose leading-relaxed">
              Simpan draf komik saya secara otomatis di browser ini (menggunakan
              cookie lokal tanpa login, sehingga kunjungan berikutnya tidak perlu
              centang ulang).
            </span>
          </label>
        )}
      </main>

      {/* Native <dialog> Popup for Returning User with Saved Draft */}
      <dialog
        ref={resumeDialogRef}
        aria-labelledby="resume-draft-title"
        onCancel={() => setDismissedDraftModal(true)}
        className="m-auto w-[min(92vw,28rem)] rounded-md border border-[#171717] bg-[#FAF8F4] p-6 text-[#171717] shadow-[8px_8px_0px_#171717]"
      >
        {savedDraftInfo && (
          <div className="space-y-4">
            <div>
              <h1
                id="resume-draft-title"
                className="font-display text-xl font-bold text-[#171717]"
              >
                Lanjutkan karya terakhir?
              </h1>
              <p className="measure-prose mt-1.5 text-sm leading-relaxed text-[#5C574F]">
                Tersimpan draf <strong>{savedDraftInfo.title}</strong> (
                {savedDraftInfo.pageCount} halaman) di browser ini. Anda bisa
                melanjutkan penyuntingan atau memilih cerita baru.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDismissedDraftModal(true);
                  onDiscardDraft();
                }}
                className="min-block-size-[2.5rem] rounded-sm border border-[#E5E0D8] bg-white px-4 py-2 text-xs font-semibold text-[#5C574F] hover:bg-[#F1ECE2] hover:text-[#171717]"
              >
                Mulai Cerita Baru
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  setDismissedDraftModal(true);
                  onResumeDraft();
                }}
                className="min-block-size-[2.5rem] rounded-sm bg-[#1B4D3E] px-4 py-2 text-xs font-bold text-[#FAF8F4] hover:bg-[#153D31]"
              >
                Lanjutkan Karya Terakhir
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
