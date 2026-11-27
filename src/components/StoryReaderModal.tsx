"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Square,
  Volume2,
  X,
} from "lucide-react";
import { FOLKLORE_STORIES } from "../data/folklore";
import { renderPageToCanvas } from "../lib/exportCanvas";
import { evaluateLenteraMissions, getDocPages } from "../lib/geometry";
import type { BubbleLayer, StudioDocument, StudioPage } from "../types/studio";

interface StoryReaderModalProps {
  open: boolean;
  onClose: () => void;
  doc: StudioDocument;
}

interface SpokenLine {
  id: string;
  label: string;
  text: string;
}

function extractReadingScript(page: StudioPage): SpokenLine[] {
  const bubbles = page.layers
    .filter((l): l is BubbleLayer => l.visible && l.type === "bubble")
    .sort((a, b) => a.y - b.y || a.x - b.x);

  return bubbles.map((b) => ({
    id: b.id,
    label: b.name,
    text: b.text.trim(),
  }));
}

export function StoryReaderModal({
  open,
  onClose,
  doc,
}: StoryReaderModalProps) {
  const pages = useMemo(() => getDocPages(doc), [doc]);
  const [pageIndex, setPageIndex] = useState(0);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [rendering, setRendering] = useState(false);
  const [sideTab, setSideTab] = useState<"script" | "quiz">("script");
  const [speaking, setSpeaking] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState<number>(-1);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const speechCancelledRef = useRef(false);

  const story = FOLKLORE_STORIES.find((s) => s.id === doc.storyId);
  const missions = useMemo(() => evaluateLenteraMissions(doc), [doc]);
  const completedMissions = missions.filter((m) => m.done).length;

  const currentPage = pages[Math.min(pageIndex, pages.length - 1)];
  const scriptLines = useMemo(
    () => extractReadingScript(currentPage),
    [currentPage]
  );

  useEffect(() => {
    if (!open) return;
    setPageIndex(0);
    setSelectedAnswer(null);
    let cancelled = false;
    setRendering(true);

    (async () => {
      const urls: string[] = [];
      for (let i = 0; i < pages.length; i++) {
        const canvas = await renderPageToCanvas(
          doc,
          pages[i],
          1.5,
          i + 1,
          pages.length
        );
        urls.push(canvas.toDataURL("image/png"));
      }
      if (!cancelled) {
        setPreviewUrls(urls);
        setRendering(false);
      }
    })();

    return () => {
      cancelled = true;
      stopSpeech();
    };
  }, [open, doc, pages]);

  function stopSpeech() {
    speechCancelledRef.current = true;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    setActiveLineIdx(-1);
  }

  function playNarration() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    if (speaking) {
      stopSpeech();
      return;
    }
    if (scriptLines.length === 0) return;

    window.speechSynthesis.cancel();
    speechCancelledRef.current = false;
    setSpeaking(true);

    const speakStep = (idx: number) => {
      if (speechCancelledRef.current || idx >= scriptLines.length) {
        setSpeaking(false);
        setActiveLineIdx(-1);
        return;
      }
      setActiveLineIdx(idx);
      const utter = new SpeechSynthesisUtterance(scriptLines[idx].text);
      utter.lang = "id-ID";
      utter.rate = 0.98;
      utter.onend = () => speakStep(idx + 1);
      utter.onerror = () => speakStep(idx + 1);
      window.speechSynthesis.speak(utter);
    };

    speakStep(0);
  }

  function changePage(next: number) {
    stopSpeech();
    setPageIndex(Math.max(0, Math.min(pages.length - 1, next)));
  }

  if (!open) return null;

  const speechSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#161614]/75 p-4 backdrop-blur-[2px]"
      onClick={() => {
        stopSpeech();
        onClose();
      }}
    >
      <div
        className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-md border border-[#161614] bg-[#FAF8F4] text-[#161614] shadow-[10px_10px_0px_#161614]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Theatre Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4CCC0] bg-[#F1ECE2] px-5 py-3">
          <div>
            <h2 className="font-serif text-lg font-bold leading-tight">
              {doc.title}
            </h2>
            <p className="text-xs text-[#635E55]">
              {currentPage.title} • {doc.oralSource || story?.oralSource || "Karya Siswa LENTERA"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {speechSupported && (
              <button
                type="button"
                onClick={playNarration}
                disabled={scriptLines.length === 0}
                className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-bold transition disabled:opacity-40 ${
                  speaking
                    ? "bg-[#B83B24] text-[#FAF8F4]"
                    : "bg-[#1B4D3E] text-[#FAF8F4] hover:bg-[#153D31]"
                }`}
              >
                {speaking ? (
                  <>
                    <Square className="h-3.5 w-3.5" />
                    Hentikan Suara
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    Bacakan Halaman Ini
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onClose();
              }}
              className="rounded border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#161614] hover:bg-[#E7E0D3]"
            >
              <span className="flex items-center gap-1">
                <X className="h-3.5 w-3.5" />
                Tutup Mode Baca
              </span>
            </button>
          </div>
        </div>

        {/* Main Body */}
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {/* Comic Page Theatre */}
          <div className="flex flex-1 flex-col items-center justify-between overflow-y-auto bg-[#ECE7DD] p-5">
            <div className="flex w-full flex-1 items-center justify-center">
              {rendering || !previewUrls[pageIndex] ? (
                <div className="rounded border border-[#D4CCC0] bg-[#FAF8F4] px-6 py-8 text-xs text-[#635E55]">
                  Menyiapkan halaman komik untuk mode baca...
                </div>
              ) : (
                <img
                  src={previewUrls[pageIndex]}
                  alt={`${doc.title} — ${currentPage.title}`}
                  className="max-h-[68vh] w-auto rounded-xs border border-[#161614] bg-white shadow-[6px_6px_0px_rgba(22,22,20,0.2)]"
                />
              )}
            </div>

            {/* Active Caption Ribbon + Page Switcher */}
            <div className="mt-4 flex w-full max-w-2xl flex-col items-center gap-3">
              {activeLineIdx >= 0 && scriptLines[activeLineIdx] && (
                <div className="w-full rounded border border-[#161614] bg-[#FAF8F4] px-4 py-2.5 text-center text-sm font-medium text-[#161614]">
                  <span className="mr-2 font-bold text-[#B83B24]">
                    {scriptLines[activeLineIdx].label}:
                  </span>
                  {scriptLines[activeLineIdx].text}
                </div>
              )}

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={pageIndex === 0}
                  onClick={() => changePage(pageIndex - 1)}
                  className="flex items-center gap-1 rounded border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold hover:bg-[#E7E0D3] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Sebelumnya
                </button>
                <span className="font-mono text-xs font-bold tabular-nums text-[#161614]">
                  Halaman {pageIndex + 1} / {pages.length}
                </span>
                <button
                  type="button"
                  disabled={pageIndex >= pages.length - 1}
                  onClick={() => changePage(pageIndex + 1)}
                  className="flex items-center gap-1 rounded border border-[#D4CCC0] bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold hover:bg-[#E7E0D3] disabled:opacity-40"
                >
                  Berikutnya
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Companion Panel: Script/Glossary + Numeracy Quiz */}
          <aside className="flex w-full shrink-0 flex-col border-t border-[#D4CCC0] bg-[#FAF8F4] md:w-88 md:border-t-0 md:border-l">
            <div className="grid grid-cols-2 border-b border-[#D4CCC0] bg-[#F1ECE2] text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSideTab("script")}
                className={`py-2.5 transition ${
                  sideTab === "script"
                    ? "border-b-2 border-[#1B4D3E] bg-[#FAF8F4] text-[#1B4D3E]"
                    : "text-[#635E55] hover:text-[#161614]"
                }`}
              >
                Naskah &amp; Glosarium
              </button>
              <button
                type="button"
                onClick={() => setSideTab("quiz")}
                className={`py-2.5 transition ${
                  sideTab === "quiz"
                    ? "border-b-2 border-[#1B4D3E] bg-[#FAF8F4] text-[#1B4D3E]"
                    : "text-[#635E55] hover:text-[#161614]"
                }`}
              >
                Uji LENTERA ({completedMissions}/4)
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {sideTab === "script" ? (
                <>
                  <div>
                    <h3 className="text-xs font-bold text-[#161614]">
                      Urutan Bacaan ({currentPage.title})
                    </h3>
                    <div className="mt-2 space-y-2">
                      {scriptLines.length === 0 ? (
                        <p className="text-xs text-[#635E55]">
                          Belum ada balon dialog atau narasi di halaman ini.
                        </p>
                      ) : (
                        scriptLines.map((line, i) => (
                          <div
                            key={line.id}
                            className={`rounded border px-3 py-2 text-xs transition ${
                              activeLineIdx === i
                                ? "border-[#1B4D3E] bg-[#1B4D3E]/10 text-[#161614]"
                                : "border-[#E4DDD0] bg-[#F5F1E8] text-[#2C2A26]"
                            }`}
                          >
                            <div className="font-semibold text-[#1B4D3E]">
                              {line.label}
                            </div>
                            <p className="mt-0.5 leading-relaxed">{line.text}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {story && story.glossary.length > 0 && (
                    <div className="border-t border-[#E4DDD0] pt-3">
                      <h3 className="text-xs font-bold text-[#161614]">
                        Glosarium Budaya ({story.region})
                      </h3>
                      <dl className="mt-2 space-y-2 text-xs">
                        {story.glossary.map((item) => (
                          <div
                            key={item.term}
                            className="rounded border border-[#E4DDD0] bg-[#FAF8F4] p-2.5"
                          >
                            <dt className="font-bold text-[#161614]">{item.term}</dt>
                            <dd className="mt-0.5 text-[#635E55]">{item.meaning}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* 4-Pillar Status */}
                  <div>
                    <h3 className="text-xs font-bold text-[#161614]">
                      Status 4 Pilar Karya
                    </h3>
                    <div className="mt-2 space-y-1.5">
                      {missions.map((m) => (
                        <div
                          key={m.id}
                          className="flex items-start gap-2 rounded border border-[#E4DDD0] bg-[#F5F1E8] p-2.5 text-xs"
                        >
                          <CheckCircle2
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              m.done ? "text-[#1B4D3E]" : "text-[#C5BEB2]"
                            }`}
                          />
                          <div>
                            <div className="font-bold text-[#161614]">
                              {m.pillar}
                            </div>
                            <div className="text-[11px] text-[#635E55]">
                              {m.detail}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Interactive Numeracy Challenge */}
                  {story?.numerasiChallenge && (
                    <div className="border-t border-[#E4DDD0] pt-3">
                      <h3 className="flex items-center gap-1.5 text-xs font-bold text-[#B83B24]">
                        <HelpCircle className="h-4 w-4" />
                        Tantangan Numerasi Cerita
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#161614]">
                        {story.numerasiChallenge.question}
                      </p>
                      <div className="mt-2.5 space-y-1.5">
                        {story.numerasiChallenge.options.map((opt, idx) => {
                          const picked = selectedAnswer === idx;
                          const isCorrect =
                            idx === story.numerasiChallenge.answerIndex;
                          let cls =
                            "border-[#D4CCC0] bg-white text-[#161614] hover:bg-[#F1ECE2]";
                          if (selectedAnswer !== null) {
                            if (isCorrect) {
                              cls =
                                "border-[#1B4D3E] bg-[#1B4D3E]/12 text-[#1B4D3E] font-bold";
                            } else if (picked) {
                              cls =
                                "border-[#B83B24] bg-[#B83B24]/12 text-[#B83B24]";
                            }
                          }
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setSelectedAnswer(idx)}
                              className={`w-full rounded border px-3 py-2 text-left text-xs transition ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {selectedAnswer !== null && (
                        <p className="mt-2 rounded border border-[#D4CCC0] bg-[#F1ECE2] p-2.5 text-[11px] text-[#2C2A26]">
                          <strong>Pembahasan:</strong>{" "}
                          {story.numerasiChallenge.explanation}
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
