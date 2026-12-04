"use client";

import React, { useEffect, useRef, useState } from "react";
import { Square, Volume2 } from "lucide-react";

export function SpotlightCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 0, y: 0, opacity: 0 });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      opacity: 1,
    });
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setSpot((prev) => ({ ...prev, opacity: 0 }))}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        style={{
          opacity: spot.opacity,
          background: `radial-gradient(320px circle at ${spot.x}px ${spot.y}px, rgba(129, 140, 248, 0.14), transparent 65%)`,
        }}
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
      />
      <div className="relative z-20 h-full w-full">{children}</div>
    </div>
  );
}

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
      className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-[#141414] px-4 text-sm font-medium text-[#FAFAFA] transition-colors hover:border-white/25 hover:bg-white/[0.08]"
    >
      {bicara ? <Square className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
      <span>{bicara ? "Berhenti" : "Dengarkan"}</span>
    </button>
  );
}
