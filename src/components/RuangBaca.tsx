"use client";

import { useEffect, useRef, useState } from "react";
import { Square, Volume2 } from "lucide-react";

export function TombolDengarkan({ paragraf }: { paragraf: string[] }) {
  const [didukung, setDidukung] = useState(false);
  const [bicara, setBicara] = useState(false);
  const berjalan = useRef(0);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    setDidukung(true);
    return () => {
      berjalan.current += 1;
      window.speechSynthesis.cancel();
    };
  }, []);

  if (!didukung) return null;

  function ganti() {
    const sesi = (berjalan.current += 1);
    window.speechSynthesis.cancel();
    if (bicara) {
      setBicara(false);
      return;
    }
    setBicara(true);
    // Per paragraf: ucapan yang terlalu panjang bisa terpotong di sebagian browser.
    const ucap = (i: number) => {
      if (sesi !== berjalan.current) return;
      if (i >= paragraf.length) {
        setBicara(false);
        return;
      }
      const u = new SpeechSynthesisUtterance(paragraf[i]);
      u.lang = "id-ID";
      u.rate = 0.98;
      u.onend = () => ucap(i + 1);
      u.onerror = () => ucap(i + 1);
      window.speechSynthesis.speak(u);
    };
    ucap(0);
  }

  return (
    <button
      type="button"
      onClick={ganti}
      aria-pressed={bicara}
      className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[var(--pryzm-border)] bg-[var(--pryzm-card)] px-4 text-sm font-medium"
    >
      {bicara ? <Square className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
      <span>{bicara ? "Berhenti" : "Dengarkan"}</span>
    </button>
  );
}
