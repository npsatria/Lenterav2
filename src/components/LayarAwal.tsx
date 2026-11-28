"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Feather,
  FileDown,
  Flame,
  Layers,
  Plus,
  RefreshCw,
  Sparkles,
  Volume2,
} from "lucide-react";
import { Mesh, Program, Renderer, Triangle } from "ogl";
import { FOLKLORE_IMAGES, FOLKLORE_STORIES } from "../data/ceritaRakyat";
import FlexCarousel, { type FlexCarouselItem } from "./FlexCarousel";

interface WelcomeScreenProps {
  fontPreset?: string;
  onChangeFont?: (key: never) => void;
  hasConsented: boolean;
  onConsentChange: (checked: boolean) => void;
  savedDraftInfo: { title: string; storyId: string; pageCount: number } | null;
  onResumeDraft: () => void;
  onDiscardDraft: () => void;
  onOpenAtlas: () => void;
  onOpenCustomWizard: () => void;
  onSkipToStudio: () => void;
  onSelectStoryTemplate?: (storyId: string) => void;
}

const NAV_ITEMS = [
  { id: "pratinjau", label: "Pratinjau" },
  { id: "template-cerita", label: "Template" },
  { id: "tanya-jawab", label: "Tanya Jawab" },
] as const;

type NavSectionId = (typeof NAV_ITEMS)[number]["id"];

const TEMPLATE_FILTERS = [
  { id: "all", label: "Semua" },
  { id: "langka", label: "Kisah Langka" },
  { id: "klasik", label: "Cerita Klasik" },
] as const;

type TemplateFilterId = (typeof TEMPLATE_FILTERS)[number]["id"];

const TIMUN_MAS_ITEMS: FlexCarouselItem[] = [
  {
    src: "/assets/folklore/timun-1.webp",
    alt: "Mbok Sirni berdoa di kebun agar dikaruniai seorang anak",
    title: "Doa Mbok Sirni",
    subtitle: "Awal mula Timun Mas · Jawa Tengah",
  },
  {
    src: "/assets/folklore/timun-2.webp",
    alt: "Timun emas raksasa bersinar terbelah dan melahirkan bayi perempuan",
    title: "Lahir dari Timun",
    subtitle: "Hadiah mentimun emas yang dijaga",
  },
  {
    src: "/assets/folklore/timun-3.webp",
    alt: "Timun Mas berlari sambil menebar biji mentimun, Buto Ijo sibuk melahap mentimun di kebun",
    title: "Empat Pusaka Timun Mas",
    subtitle: "Ibu memberi Timun Mas empat bekal.",
  },
  {
    src: "/assets/folklore/timun-4.webp",
    alt: "Timun Mas melempar jarum, Buto Ijo terjepit di hutan bambu berduri",
    title: "Hutan Bambu",
    subtitle: "Hutan bambu, tahan dia!",
  },
  {
    src: "/assets/folklore/timun-5.webp",
    alt: "Timun Mas menebar garam di pantai, Buto Ijo tenggelam di lautan",
    title: "Lautan Garam",
    subtitle: "Garam, jadilah lautan!",
  },
  {
    src: "/assets/folklore/timun-6.webp",
    alt: "Buto Ijo tenggelam di lautan lumpur mendidih setelah terasi dilempar",
    title: "Lumpur Terasi",
    subtitle: "Pusaka terakhir melumpuhkan Buto Ijo",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Pilih atau tulis kisah",
    desc: "Mulai dari 13 pustaka Nusantara atau tulis cerita daerah sendiri dengan panduan tiga babak.",
    icon: Compass,
  },
  {
    step: "02",
    title: "Susun panel & dialog",
    desc: "Atur grid komik, pasang ilustrasi, tempel stiker adat, dan cek fakta numerasi di tiap adegan.",
    icon: Layers,
  },
  {
    step: "03",
    title: "Ekspor PDF 2× / Suara",
    desc: "Unduh lembar komik siap cetak ukuran A4 atau putar pembacaan cerita langsung di browser.",
    icon: FileDown,
  },
];

const FAQ_ITEMS = [
  {
    q: "Apakah siswa atau guru perlu membuat akun untuk berkarya?",
    a: "Tidak perlu login. Seluruh editor berjalan di browser dan draf otomatis tersimpan lokal setelah Anda mencentang izin simpan draf.",
  },
  {
    q: "Format hasil apa saja yang bisa diunduh dari LENTERA Studio?",
    a: "Anda dapat mengekspor halaman komik menjadi PNG resolusi 2×, dokumen PDF multi-halaman siap cetak (A4), serta berkas proyek JSON.",
  },
  {
    q: "Apa maksud 4 pilar misi di ruang kerja editor?",
    a: "Setiap komik diajak memenuhi unsur Literasi (judul & dialog bermakna), Numerasi (fakta hitung atau data wilayah), Budaya (aset Nusantara), dan kerapian Margin Aman.",
  },
  {
    q: "Bisakah menulis cerita rakyat daerah yang belum ada di daftar?",
    a: "Bisa. Gunakan tombol Tulis cerita daerah untuk menyusun naskah kustom beserta tokoh dan alur 3 babak yang langsung berubah menjadi kanvas komik.",
  },
];

/* --------------------------------------------------------------------------
 * React Bits (reactbits.dev) — Komponen Zero-Dependency bergaya Pryzm Dark
 * -------------------------------------------------------------------------- */

function BlurText({
  text,
  className = "",
  delayStepMs = 55,
}: {
  text: string;
  className?: string;
  delayStepMs?: number;
}) {
  const words = useMemo(() => text.split(" "), [text]);

  return (
    <span className={className}>
      {words.map((word, index) => (
        <React.Fragment key={`${word}-${index}`}>
          <span
            style={{ animationDelay: `${index * delayStepMs}ms` }}
            className="rb-blur-word inline-block will-change-[filter,transform,opacity]"
          >
            {word}
          </span>
          {index < words.length - 1 ? " " : ""}
        </React.Fragment>
      ))}
    </span>
  );
}

function ShinyText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  return <span className={`rb-shiny-text ${className}`}>{text}</span>;
}

function Magnet({
  children,
  strength = 0.22,
  maxOffset = 5,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  maxOffset?: number;
  className?: string;
}) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({
      x: Math.max(-maxOffset, Math.min(maxOffset, dx)),
      y: Math.max(-maxOffset, Math.min(maxOffset, dy)),
    });
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
      style={{
        transform: `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0)`,
      }}
      className={`inline-block transition-transform duration-300 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

function SpotlightCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 0, y: 0, opacity: 0 });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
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
          background: `radial-gradient(320px circle at ${spot.x}px ${spot.y}px, rgba(255, 255, 255, 0.07), transparent 65%)`,
        }}
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
      />
      {children}
    </div>
  );
}

function AnimatedContent({
  children,
  delayMs = 0,
  className = "",
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:translate-y-0 motion-reduce:opacity-100 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

function StarBorder({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative inline-flex overflow-hidden rounded-lg p-[1px] ${className}`}
    >
      <span
        aria-hidden="true"
        className="rb-star-ring pointer-events-none absolute inset-[-100%] opacity-60"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

const FULLSCREEN_VERTEX_SHADER = `
  attribute vec2 uv;
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const LIGHT_RAYS_FRAGMENT_SHADER = `
  precision highp float;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  varying vec2 vUv;

  float rayStrength(
    vec2 raySource,
    vec2 rayDir,
    vec2 coord,
    float seedA,
    float seedB,
    float speed
  ) {
    vec2 toCoord = coord - raySource;
    float dist = length(toCoord);
    if (dist < 0.0001) return 0.0;
    vec2 dir = toCoord / dist;
    float cosAngle = dot(dir, rayDir);
    float base = pow(max(cosAngle, 0.0), 4.2);
    float waveA = 0.5 + 0.5 * sin(cosAngle * seedA + uTime * speed);
    float waveB = 0.5 + 0.5 * cos(-cosAngle * seedB + uTime * speed * 0.72);
    float pulse = clamp(0.42 + 0.58 * (waveA * 0.6 + waveB * 0.4), 0.0, 1.0);
    float falloff = smoothstep(1.38, 0.06, dist);
    return base * pulse * falloff;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 uv = vUv;
    vec2 coord = vec2((uv.x - 0.5) * aspect, uv.y);

    vec2 origin = vec2((uMouse.x - 0.5) * 0.14 * aspect, 1.08);
    vec2 aim = vec2((uMouse.x - 0.5) * 0.24 * aspect, -0.35);
    vec2 rayDir = normalize(aim - origin);

    float r1 = rayStrength(origin, rayDir, coord, 22.0, 14.0, 0.9);
    float r2 = rayStrength(
      origin,
      normalize(rayDir + vec2(0.11, 0.0)),
      coord,
      17.0,
      26.0,
      1.15
    );
    float r3 = rayStrength(
      origin,
      normalize(rayDir - vec2(0.11, 0.0)),
      coord,
      29.0,
      19.0,
      0.75
    );

    float intensity = clamp(r1 * 0.52 + r2 * 0.28 + r3 * 0.28, 0.0, 1.0);
    float verticalFade = smoothstep(0.06, 0.96, uv.y);
    float alpha = clamp(intensity * verticalFade * 0.24, 0.0, 0.24);
    vec3 color = vec3(0.95, 0.96, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
`;

const THREADS_FRAGMENT_SHADER = `
  precision highp float;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  varying vec2 vUv;

  float hash1(float n) {
    return fract(sin(n) * 43758.5453123);
  }

  float waveNoise(float x) {
    float i = floor(x);
    float f = fract(x);
    float u = f * f * (3.0 - 2.0 * f);
    return mix(hash1(i), hash1(i + 1.0), u) * 2.0 - 1.0;
  }

  void main() {
    vec2 uv = vUv;
    float edgeFade = smoothstep(0.0, 0.14, uv.x) * smoothstep(1.0, 0.86, uv.x);
    float vertFade = smoothstep(0.0, 0.2, uv.y) * smoothstep(1.0, 0.78, uv.y);
    float mousePull = (0.5 - uMouse.y) * 0.16;
    float mouseShift = (uMouse.x - 0.5) * 1.6;
    float acc = 0.0;

    for (int i = 0; i < 20; i++) {
      float fi = float(i);
      float p = fi / 19.0;
      float amp = 0.055 + p * 0.075 + abs(uMouse.y - 0.5) * 0.06;
      float freq = 2.4 + p * 1.4;
      float speed = uTime * (0.22 + p * 0.08);
      float n = waveNoise(uv.x * freq + speed + fi * 0.45 + mouseShift);
      float s = sin(uv.x * (3.2 + p * 2.1) - uTime * 0.35 + fi * 0.35);
      float yLine = 0.5 + (p - 0.5) * 0.42 + (n * 0.7 + s * 0.3) * amp + mousePull * (0.4 + p);
      float dist = abs(uv.y - yLine);
      float thickness = 0.0028 + p * 0.0014;
      float line = smoothstep(thickness, 0.0, dist);
      acc += line * (0.35 + 0.65 * (1.0 - abs(p - 0.5) * 1.4));
    }

    float alpha = clamp(acc * edgeFade * vertFade * 0.2, 0.0, 0.24);
    vec3 color = vec3(0.95, 0.96, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
`;

function useFullscreenShader(
  containerRef: React.RefObject<HTMLDivElement | null>,
  fragmentShader: string,
  mouseLerp = 0.07
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: Renderer | null = null;
    let rafId: number | null = null;
    let isVisible = true;
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;

    const targetMouse = { x: 0.5, y: 0.5 };
    const smoothMouse = { x: 0.5, y: 0.5 };

    const handlePointerMove = (e: PointerEvent) => {
      targetMouse.x = Math.max(0, Math.min(1, e.clientX / window.innerWidth));
      targetMouse.y = Math.max(0, Math.min(1, e.clientY / window.innerHeight));
    };

    try {
      renderer = new Renderer({
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      });

      const gl = renderer.gl;
      const canvas = gl.canvas as HTMLCanvasElement;
      canvas.style.display = "block";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      container.style.background = "none";
      container.appendChild(canvas);

      const geometry = new Triangle(gl);
      const uniforms = {
        uTime: { value: 0 },
        uResolution: { value: [1, 1] as [number, number] },
        uMouse: { value: [0.5, 0.5] as [number, number] },
      };

      const program = new Program(gl, {
        vertex: FULLSCREEN_VERTEX_SHADER,
        fragment: fragmentShader,
        uniforms,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });

      const mesh = new Mesh(gl, { geometry, program });

      const updateSize = () => {
        if (!renderer) return;
        const width = Math.max(1, container.clientWidth);
        const height = Math.max(1, container.clientHeight);
        renderer.setSize(width, height);
        uniforms.uResolution.value[0] = width * renderer.dpr;
        uniforms.uResolution.value[1] = height * renderer.dpr;
      };

      updateSize();

      const renderFrame = (timeMs: number) => {
        if (!renderer) return;
        smoothMouse.x += (targetMouse.x - smoothMouse.x) * mouseLerp;
        smoothMouse.y += (targetMouse.y - smoothMouse.y) * mouseLerp;
        uniforms.uTime.value = prefersReducedMotion ? 0 : timeMs * 0.001;
        uniforms.uMouse.value[0] = smoothMouse.x;
        uniforms.uMouse.value[1] = smoothMouse.y;
        renderer.render({ scene: mesh });
      };

      if (prefersReducedMotion) {
        renderFrame(0);
      } else {
        window.addEventListener("pointermove", handlePointerMove, {
          passive: true,
        });

        const loop = (timeMs: number) => {
          if (!isVisible) {
            rafId = null;
            return;
          }
          renderFrame(timeMs);
          rafId = requestAnimationFrame(loop);
        };

        intersectionObserver = new IntersectionObserver(
          ([entry]) => {
            isVisible = Boolean(entry?.isIntersecting);
            if (isVisible && rafId === null) {
              rafId = requestAnimationFrame(loop);
            } else if (!isVisible && rafId !== null) {
              cancelAnimationFrame(rafId);
              rafId = null;
            }
          },
          { threshold: 0.02 }
        );
        intersectionObserver.observe(container);
        rafId = requestAnimationFrame(loop);
      }

      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(updateSize);
        resizeObserver.observe(container);
      }
      window.addEventListener("resize", updateSize);

      return () => {
        if (rafId !== null) cancelAnimationFrame(rafId);
        resizeObserver?.disconnect();
        intersectionObserver?.disconnect();
        window.removeEventListener("resize", updateSize);
        window.removeEventListener("pointermove", handlePointerMove);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        if (canvas.parentNode === container) {
          container.removeChild(canvas);
        }
      };
    } catch {
      return undefined;
    }
  }, [containerRef, fragmentShader, mouseLerp]);
}

function LightRays({ className = "" }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  useFullscreenShader(containerRef, LIGHT_RAYS_FRAGMENT_SHADER, 0.07);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        background:
          "radial-gradient(60% 45% at 50% 24%, rgba(255, 255, 255, 0.065), transparent 72%)",
      }}
      className={className}
    />
  );
}

function Threads({ className = "" }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  useFullscreenShader(containerRef, THREADS_FRAGMENT_SHADER, 0.06);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        background:
          "radial-gradient(65% 55% at 50% 60%, rgba(255, 255, 255, 0.035), transparent 72%)",
      }}
      className={className}
    />
  );
}

const SCRAMBLE_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function DecryptedText({
  text,
  className = "",
  triggerKey = 0,
}: {
  text: string;
  className?: string;
  triggerKey?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(text);
  const hasPlayedInitialRef = useRef(false);

  const playScramble = useCallback(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplay(text);
      return;
    }

    const totalSteps = 8;
    let step = 0;
    const intervalId = window.setInterval(() => {
      step += 1;
      const revealedCount = Math.floor((step / totalSteps) * text.length);
      const nextText = text
        .split("")
        .map((char, idx) => {
          if (char === " " || idx < revealedCount) return char;
          return SCRAMBLE_ALPHABET[
            Math.floor(Math.random() * SCRAMBLE_ALPHABET.length)
          ];
        })
        .join("");

      setDisplay(nextText);
      if (step >= totalSteps) {
        window.clearInterval(intervalId);
        setDisplay(text);
      }
    }, 26);

    return () => window.clearInterval(intervalId);
  }, [text]);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasPlayedInitialRef.current) return;

    let stopScramble: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !hasPlayedInitialRef.current) {
          hasPlayedInitialRef.current = true;
          stopScramble = playScramble();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      stopScramble?.();
    };
  }, [playScramble]);

  useEffect(() => {
    if (triggerKey <= 0) return;
    let stopScramble: (() => void) | undefined;
    const raf = requestAnimationFrame(() => {
      stopScramble = playScramble();
    });
    return () => {
      cancelAnimationFrame(raf);
      stopScramble?.();
    };
  }, [triggerKey, playScramble]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}

interface SparkItem {
  id: number;
  x: number;
  y: number;
}

function ClickSpark({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sparkIdRef = useRef(0);
  const timersRef = useRef<Set<number>>(new Set());
  const [sparks, setSparks] = useState<SparkItem[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, []);

  function handleClick(e: React.MouseEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    sparkIdRef.current += 1;
    const id = sparkIdRef.current;

    setSparks((prev) => [...prev, { id, x, y }]);
    const timer = window.setTimeout(() => {
      setSparks((prev) => prev.filter((item) => item.id !== id));
      timersRef.current.delete(timer);
    }, 420);
    timersRef.current.add(timer);
  }

  return (
    <div ref={containerRef} onClick={handleClick} className={`relative ${className}`}>
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      >
        {sparks.map((spark) => (
          <div
            key={spark.id}
            style={{ left: `${spark.x}px`, top: `${spark.y}px` }}
            className="absolute h-0 w-0"
          >
            {Array.from({ length: 8 }, (_, idx) => (
              <span
                key={idx}
                style={
                  {
                    "--spark-angle": `${idx * 45}deg`,
                  } as React.CSSProperties
                }
                className="rb-spark-ray absolute top-0 left-0 h-2.5 w-[1.5px] -translate-x-1/2 rounded-full bg-white/70"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function TextPressure({
  text = "LENTERA",
  className = "",
}: {
  text?: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chars = useMemo(() => text.split(""), [text]);
  const [pointer, setPointer] = useState<{ x: number; active: boolean }>({
    x: 0.5,
    active: false,
  });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setPointer({ x: ratio, active: true });
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={text}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPointer((prev) => ({ ...prev, active: false }))}
      className={`font-heading flex w-full items-center justify-between overflow-hidden px-1 py-2 text-[clamp(3.25rem,13vw,9.25rem)] leading-[0.86] font-semibold tracking-[-0.04em] uppercase select-none ${className}`}
    >
      {chars.map((char, idx) => {
        const charCenter = (idx + 0.5) / chars.length;
        const dist = Math.abs(pointer.x - charCenter);
        const influence = pointer.active ? Math.max(0, 1 - dist * 2.8) : 0;
        const opacity = 0.14 + influence * 0.74;
        const scaleY = 1 + influence * 0.08;
        const scaleX = 1 + influence * 0.04;

        return (
          <span
            key={`${char}-${idx}`}
            aria-hidden="true"
            style={{
              opacity,
              transform: `scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`,
            }}
            className="inline-block origin-bottom text-[#FAFAFA] transition-[transform,opacity] duration-200 ease-out will-change-transform"
          >
            {char}
          </span>
        );
      })}
    </div>
  );
}

function CurvedLoop({ className = "" }: { className?: string }) {
  const pathId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const textPathRef = useRef<SVGTextPathElement>(null);
  const offsetRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastXRef = useRef(0);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const textPath = textPathRef.current;
    if (!wrapper || !textPath) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      textPath.setAttribute("startOffset", "0%");
      return;
    }

    let rafId: number | null = null;
    let isVisible = false;

    const tick = () => {
      if (!isVisible) {
        rafId = null;
        return;
      }
      if (!isDraggingRef.current) {
        offsetRef.current -= 0.032;
        if (offsetRef.current <= -50) {
          offsetRef.current += 50;
        }
        textPath.setAttribute("startOffset", `${offsetRef.current.toFixed(3)}%`);
      }
      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && rafId === null) {
          rafId = requestAnimationFrame(tick);
        } else if (!isVisible && rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(wrapper);

    return () => {
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    isDraggingRef.current = true;
    lastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDraggingRef.current || !textPathRef.current) return;
    const delta = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    offsetRef.current += delta * 0.04;
    if (offsetRef.current <= -50) offsetRef.current += 50;
    if (offsetRef.current > 0) offsetRef.current -= 50;
    textPathRef.current.setAttribute(
      "startOffset",
      `${offsetRef.current.toFixed(3)}%`
    );
  }

  function stopDragging() {
    isDraggingRef.current = false;
  }

  const loopText =
    "LENTERA · LITERASI · NUMERASI · KARYA NUSANTARA · ".repeat(6);

  return (
    <div
      ref={wrapperRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
      className={`w-full cursor-grab overflow-hidden select-none active:cursor-grabbing ${className}`}
    >
      <svg
        viewBox="0 0 1200 54"
        className="h-11 w-full overflow-visible sm:h-14"
        aria-hidden="true"
      >
        <defs>
          <path id={pathId} d="M -60,42 Q 600,6 1260,42" fill="none" />
        </defs>
        <text className="font-ui-mono fill-white/32 text-[11px] font-medium tracking-[0.26em] uppercase">
          <textPath ref={textPathRef} href={`#${pathId}`} startOffset="0%">
            {loopText}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

function StoryCardImage({ src, alt }: { src: string; alt: string }) {
  const [retryCount, setRetryCount] = useState(0);
  const [failed, setFailed] = useState(false);

  const effectiveSrc = retryCount > 0 ? `${src}?r=${retryCount}` : src;

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#171717] px-4 text-center text-xs text-white/60">
        <BookOpen className="h-4 w-4 text-white/50" strokeWidth={1.75} aria-hidden="true" />
        <button
          type="button"
          onClick={() => {
            setFailed(false);
            setRetryCount((c) => c + 1);
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-[#FAFAFA] transition-colors hover:bg-white/[0.14]"
        >
          <RefreshCw className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
          <span>Muat ulang gambar</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <img
        src={effectiveSrc}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-xl brightness-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-black/25"
      />
      <img
        key={effectiveSrc}
        src={effectiveSrc}
        alt={alt}
        loading="eager"
        decoding="async"
        onError={() => {
          if (retryCount < 1) {
            setRetryCount((c) => c + 1);
          } else {
            setFailed(true);
          }
        }}
        className="relative z-10 h-full w-full object-contain p-1.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
      />
    </>
  );
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function WelcomeScreen({
  hasConsented,
  onConsentChange,
  savedDraftInfo,
  onResumeDraft,
  onDiscardDraft,
  onOpenAtlas,
  onOpenCustomWizard,
  onSkipToStudio,
  onSelectStoryTemplate,
}: WelcomeScreenProps) {
  const resumeDialogRef = useRef<HTMLDialogElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Partial<Record<NavSectionId, HTMLAnchorElement | null>>>({});
  const filterNavRef = useRef<HTMLDivElement>(null);
  const filterBtnRefs = useRef<
    Partial<Record<TemplateFilterId, HTMLButtonElement | null>>
  >({});
  const scrollAnimRef = useRef<number | null>(null);

  const [dismissedDraftModal, setDismissedDraftModal] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [faqScrambleKeys, setFaqScrambleKeys] = useState<number[]>(() =>
    FAQ_ITEMS.map(() => 0)
  );
  const [templateFilter, setTemplateFilter] = useState<TemplateFilterId>("all");
  const [hoveredFilter, setHoveredFilter] = useState<TemplateFilterId | null>(null);
  const [activeFilterPill, setActiveFilterPill] = useState<{
    left: number;
    width: number;
    ready: boolean;
  }>({ left: 0, width: 0, ready: false });
  const [hoverFilterPill, setHoverFilterPill] = useState<{
    left: number;
    width: number;
    visible: boolean;
  }>({ left: 0, width: 0, visible: false });
  const [activeSection, setActiveSection] = useState<NavSectionId | null>(null);
  const [hoveredSection, setHoveredSection] = useState<NavSectionId | null>(null);
  const [pillStyle, setPillStyle] = useState<{
    left: number;
    width: number;
    visible: boolean;
  }>({ left: 0, width: 0, visible: false });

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

  // Pantau seksi aktif saat scroll agar indikator PillNav ikut berpindah halus
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 260) {
          setActiveSection(null);
          return;
        }
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveSection(visible[0].target.id as NavSectionId);
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: [0.15, 0.4, 0.7],
      }
    );

    sections.forEach((sec) => observer.observe(sec));

    const handleScrollTop = () => {
      if (window.scrollY < 260) {
        setActiveSection(null);
      }
    };
    window.addEventListener("scroll", handleScrollTop, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScrollTop);
    };
  }, []);

  const syncPillPosition = useCallback((targetId: NavSectionId | null) => {
    const navEl = navRef.current;
    if (!targetId || !navEl) {
      setPillStyle((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const linkEl = linkRefs.current[targetId];
    if (!linkEl) return;

    const navRect = navEl.getBoundingClientRect();
    const linkRect = linkEl.getBoundingClientRect();
    setPillStyle({
      left: linkRect.left - navRect.left,
      width: linkRect.width,
      visible: true,
    });
  }, []);

  useEffect(() => {
    const targetId = hoveredSection ?? activeSection;
    const raf = requestAnimationFrame(() => syncPillPosition(targetId));
    return () => cancelAnimationFrame(raf);
  }, [activeSection, hoveredSection, syncPillPosition]);

  useEffect(() => {
    const onResize = () => syncPillPosition(hoveredSection ?? activeSection);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeSection, hoveredSection, syncPillPosition]);

  const syncFilterPills = useCallback(
    (activeId: TemplateFilterId, hoverId: TemplateFilterId | null) => {
      const container = filterNavRef.current;
      if (!container) return;
      const containerRect = container.getBoundingClientRect();

      const activeBtn = filterBtnRefs.current[activeId];
      if (activeBtn) {
        const btnRect = activeBtn.getBoundingClientRect();
        setActiveFilterPill({
          left: btnRect.left - containerRect.left,
          width: btnRect.width,
          ready: true,
        });
      }

      if (hoverId && hoverId !== activeId) {
        const hoverBtn = filterBtnRefs.current[hoverId];
        if (hoverBtn) {
          const hoverRect = hoverBtn.getBoundingClientRect();
          setHoverFilterPill({
            left: hoverRect.left - containerRect.left,
            width: hoverRect.width,
            visible: true,
          });
          return;
        }
      }
      setHoverFilterPill((prev) =>
        prev.visible ? { ...prev, visible: false } : prev
      );
    },
    []
  );

  useEffect(() => {
    const raf = requestAnimationFrame(() =>
      syncFilterPills(templateFilter, hoveredFilter)
    );
    return () => cancelAnimationFrame(raf);
  }, [templateFilter, hoveredFilter, syncFilterPills]);

  useEffect(() => {
    const onResize = () => syncFilterPills(templateFilter, hoveredFilter);
    window.addEventListener("resize", onResize);

    let cancelled = false;
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          syncFilterPills(templateFilter, hoveredFilter);
        }
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
    };
  }, [templateFilter, hoveredFilter, syncFilterPills]);

  useEffect(() => {
    return () => {
      if (scrollAnimRef.current !== null) {
        cancelAnimationFrame(scrollAnimRef.current);
      }
    };
  }, []);

  function smoothScrollToY(targetY: number) {
    if (scrollAnimRef.current !== null) {
      cancelAnimationFrame(scrollAnimRef.current);
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo({ top: targetY, behavior: "auto" });
      return;
    }

    const startY = window.scrollY;
    const diff = targetY - startY;
    if (Math.abs(diff) < 2) return;

    const duration = 560;
    const startTime = performance.now();

    function step(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      window.scrollTo(0, startY + diff * easeInOutCubic(progress));
      if (progress < 1) {
        scrollAnimRef.current = requestAnimationFrame(step);
      } else {
        scrollAnimRef.current = null;
      }
    }

    scrollAnimRef.current = requestAnimationFrame(step);
  }

  function handleNavClick(
    e: React.MouseEvent<HTMLAnchorElement>,
    id: NavSectionId
  ) {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    setActiveSection(id);
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 72);
    smoothScrollToY(top);
    window.history.replaceState(null, "", `#${id}`);
  }

  const curatedStories = useMemo(() => {
    const filtered =
      templateFilter === "all"
        ? FOLKLORE_STORIES
        : FOLKLORE_STORIES.filter((s) => s.rarity === templateFilter);

    const withImageFirst = [...filtered].sort((a, b) => {
      const aHasImg = FOLKLORE_IMAGES.some((img) => img.storyId === a.id) ? 0 : 1;
      const bHasImg = FOLKLORE_IMAGES.some((img) => img.storyId === b.id) ? 0 : 1;
      return aHasImg - bHasImg;
    });

    return withImageFirst.slice(0, 6);
  }, [templateFilter]);

  function handleUseTemplate(storyId: string) {
    if (onSelectStoryTemplate) {
      onSelectStoryTemplate(storyId);
    } else {
      onOpenAtlas();
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-black text-[#FAFAFA]">
      <style>{`
        @keyframes rb-blur-in {
          0% {
            opacity: 0;
            filter: blur(8px);
            transform: translateY(8px);
          }
          100% {
            opacity: 1;
            filter: blur(0);
            transform: translateY(0);
          }
        }
        .rb-blur-word {
          animation: rb-blur-in 480ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes rb-shiny {
          0% { background-position: 120% 0; }
          100% { background-position: -120% 0; }
        }
        .rb-shiny-text {
          color: rgba(255, 255, 255, 0.7);
          background-image: linear-gradient(
            110deg,
            rgba(255, 255, 255, 0.58) 38%,
            rgba(255, 255, 255, 0.98) 50%,
            rgba(255, 255, 255, 0.58) 62%
          );
          background-size: 220% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: rb-shiny 4.5s linear infinite;
        }
        @keyframes rb-star-sweep {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .rb-star-ring {
          background: conic-gradient(
            from 0deg,
            transparent 0deg,
            rgba(255, 255, 255, 0.55) 45deg,
            transparent 95deg,
            transparent 360deg
          );
          animation: rb-star-sweep 5s linear infinite;
        }
        @keyframes rb-spark-ray {
          0% {
            opacity: 0.9;
            transform: rotate(var(--spark-angle, 0deg)) translateY(0) scaleY(1);
          }
          100% {
            opacity: 0;
            transform: rotate(var(--spark-angle, 0deg)) translateY(-20px) scaleY(0.25);
          }
        }
        .rb-spark-ray {
          transform-origin: center top;
          animation: rb-spark-ray 380ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .rb-blur-word {
            animation: none;
            opacity: 1;
            filter: none;
            transform: none;
          }
          .rb-shiny-text {
            animation: none;
            -webkit-text-fill-color: rgba(255, 255, 255, 0.72);
          }
          .rb-star-ring {
            animation: none;
          }
          .rb-spark-ray {
            animation: none;
            opacity: 0;
          }
        }
      `}</style>

      {/* Header Kaca Redup dengan PillNav Halus */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.07] bg-gradient-to-b from-black/85 via-black/55 to-black/25 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => {
                setActiveSection(null);
                smoothScrollToY(0);
              }}
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-lg py-1 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 bg-white/[0.08]">
                <Flame
                  className="h-4 w-4 text-[#FCBB00]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </span>
              <span className="font-heading text-[15px] font-semibold tracking-[-0.02em] text-[#FAFAFA]">
                LENTERA
              </span>
            </button>

            <nav
              ref={navRef}
              aria-label="Navigasi halaman awal"
              onMouseLeave={() => setHoveredSection(null)}
              className="relative hidden items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1 md:flex"
            >
              <span
                aria-hidden="true"
                style={{
                  transform: `translateX(${pillStyle.left}px)`,
                  width: `${pillStyle.width}px`,
                  opacity: pillStyle.visible ? 1 : 0,
                }}
                className="pointer-events-none absolute inset-y-1 left-0 rounded-full bg-white/[0.12] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              />
              {NAV_ITEMS.map((item) => {
                const isActive = (hoveredSection ?? activeSection) === item.id;
                return (
                  <a
                    key={item.id}
                    ref={(el) => {
                      linkRefs.current[item.id] = el;
                    }}
                    href={`#${item.id}`}
                    onMouseEnter={() => setHoveredSection(item.id)}
                    onFocus={() => setHoveredSection(item.id)}
                    onBlur={() => setHoveredSection(null)}
                    onClick={(e) => handleNavClick(e, item.id)}
                    className={`relative z-10 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5] ${
                      isActive ? "text-[#FAFAFA]" : "text-white/60 hover:text-[#FAFAFA]"
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSkipToStudio}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-white/18 bg-white/[0.12] px-3 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-white/[0.20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
            >
              <span>Buka studio</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Section 1 — Welcome Screen Full-Bleed 100svh (LightRays WebGL + 60-30-10 + React Bits) */}
        <section className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-black pt-16">
          {/* LightRays WebGL monokrom halus di ruang hitam 60% */}
          <LightRays className="pointer-events-none absolute inset-0 z-0" />

          {/* 60% Dominan: Stage Karya Komik Melayang Langsung di Ruang Hitam */}
          <div className="relative z-10 h-[44svh] min-h-[300px] w-full flex-1 sm:h-[54svh] lg:absolute lg:inset-x-0 lg:top-16 lg:bottom-[210px] lg:h-auto">
            <FlexCarousel
              items={TIMUN_MAS_ITEMS}
              preset="liquid"
              cardHeight={0.72}
              radius={12}
              gap={20}
              fit="landscape"
              captions={false}
              autoplay
              interval={4.5}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/70 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black via-black/60 to-transparent"
            />
          </div>

          {/* 30% Scrim + 10% Fokus Puncak */}
          <div className="relative z-20 w-full bg-gradient-to-t from-black via-black/95 to-transparent pt-8 pb-10 sm:pt-12 sm:pb-14">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
              <div className="mb-4 flex items-center justify-between gap-3 text-[11px] text-white/45">
                <span className="font-ui-mono">
                  Pratinjau: Timun Mas · Jawa Tengah
                </span>
                <span className="hidden sm:inline">
                  Geser atau klik panel untuk memperbesar
                </span>
              </div>

              <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
                {/* Fokus #1: ShinyText Pill + BlurText H1 48px */}
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-white/11 bg-[#141414]/80 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                    <Sparkles
                      className="h-3.5 w-3.5 text-white/60"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <ShinyText
                      text={`${FOLKLORE_STORIES.length} cerita rakyat · 8 kisah langka Nusantara`}
                    />
                  </div>

                  <h1 className="font-heading max-w-[16ch] text-[2.25rem] leading-[1.05] font-semibold tracking-[-0.02em] text-[#FAFAFA] sm:text-[3rem]">
                    <BlurText text="Tulis ulang cerita rakyat jadi komik." />
                  </h1>
                </div>

                {/* Fokus #2: Subjudul 2-Baris + Magnet Primary CTA (#E5E5E5) + Secondary Glass CTA */}
                <div className="space-y-4">
                  <p className="max-w-[36ch] text-sm leading-relaxed font-normal text-white/60">
                    Susun panel, dialog, dan fakta numerasi Nusantara, lalu unduh
                    PDF cetak atau dengarkan di browser.
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Magnet>
                      <button
                        type="button"
                        onClick={onOpenAtlas}
                        className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#E5E5E5] px-5 text-[13px] font-semibold text-[#171717] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
                      >
                        <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        <span>Buka atlas cerita</span>
                        <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    </Magnet>

                    <button
                      type="button"
                      onClick={onOpenCustomWizard}
                      className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.06] px-4 text-[13px] font-medium text-[#FAFAFA] backdrop-blur-xs transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
                    >
                      <Feather
                        className="h-4 w-4 text-white/75"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>Tulis cerita daerah</span>
                    </button>
                  </div>

                  {!hasConsented && (
                    <label className="flex cursor-pointer items-start gap-2 text-[11px] text-white/45 transition-colors hover:text-white/65">
                      <input
                        type="checkbox"
                        checked={hasConsented}
                        onChange={(e) => onConsentChange(e.target.checked)}
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 cursor-pointer accent-[#E5E5E5]"
                      />
                      <span className="leading-relaxed">
                        Simpan draf saya di browser ini tanpa login. Cukup centang sekali.
                      </span>
                    </label>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2 — Studio Preview Frame (AnimatedContent + SpotlightCard) */}
        <section
          id="pratinjau"
          className="scroll-mt-20 border-t border-white/11 px-4 py-20 sm:px-6 sm:py-24"
        >
          <AnimatedContent className="mx-auto max-w-6xl space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="font-ui-mono text-xs font-medium tracking-wider text-white/60 uppercase">
                  Alur Studio
                </p>
                <h2 className="font-heading text-2xl font-semibold text-[#FAFAFA] sm:text-3xl">
                  Dari naskah daerah ke komik cetak dalam tiga langkah.
                </h2>
              </div>
              <button
                type="button"
                onClick={onSkipToStudio}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-sm font-medium text-white/80 transition-colors hover:text-[#FAFAFA]"
              >
                <span>Masuk ke Studio</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/11 bg-[#141414]">
              <div className="flex items-center justify-between border-b border-white/11 bg-[#171717] px-5 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  <span className="font-ui-mono ml-2 text-xs text-white/60">
                    LENTERA Studio · Kanvas ISO A4
                  </span>
                </div>
                <span className="hidden items-center gap-1.5 text-xs font-medium text-white/70 sm:inline-flex">
                  <Volume2 className="h-3.5 w-3.5 text-[#00D294]" strokeWidth={1.75} aria-hidden="true" />
                  Pembaca suara aktif
                </span>
              </div>

              <div className="grid grid-cols-1 divide-y divide-white/11 md:grid-cols-3 md:divide-x md:divide-y-0">
                {WORKFLOW_STEPS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <SpotlightCard key={item.step} className="space-y-3 p-6">
                      <div className="flex items-center justify-between">
                        <span className="font-ui-mono rounded-md bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-white/70">
                          {item.step}
                        </span>
                        <Icon
                          className="h-4 w-4 text-white/55"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="font-heading text-lg font-semibold text-[#FAFAFA]">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-white/60">
                        {item.desc}
                      </p>
                    </SpotlightCard>
                  );
                })}
              </div>
            </div>
          </AnimatedContent>
        </section>

        {/* Section 3 — Galeri Template Cerita (AnimatedContent + SpotlightCard) */}
        <section
          id="template-cerita"
          className="scroll-mt-20 border-t border-white/11 px-4 py-20 sm:px-6 sm:py-24"
        >
          <AnimatedContent className="mx-auto max-w-6xl space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="font-ui-mono text-xs font-medium tracking-wider text-white/60 uppercase">
                  Pustaka Cerita
                </p>
                <h2 className="font-heading text-2xl font-semibold text-[#FAFAFA] sm:text-3xl">
                  Mulai dari template, bukan kanvas kosong.
                </h2>
              </div>

              <div
                ref={filterNavRef}
                role="tablist"
                aria-label="Filter template cerita"
                onMouseLeave={() => setHoveredFilter(null)}
                className="relative inline-flex rounded-full border border-white/11 bg-[#171717] p-1"
              >
                <span
                  aria-hidden="true"
                  style={{
                    transform: `translateX(${hoverFilterPill.left}px)`,
                    width: `${hoverFilterPill.width}px`,
                    opacity: hoverFilterPill.visible ? 1 : 0,
                  }}
                  className="pointer-events-none absolute inset-y-1 left-0 rounded-full bg-white/[0.08] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
                <span
                  aria-hidden="true"
                  style={{
                    transform: `translateX(${activeFilterPill.left}px)`,
                    width: `${activeFilterPill.width}px`,
                    opacity: activeFilterPill.ready ? 1 : 0,
                  }}
                  className="pointer-events-none absolute inset-y-1 left-0 rounded-full bg-[#E5E5E5] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
                {TEMPLATE_FILTERS.map((item) => {
                  const isActive = templateFilter === item.id;
                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        filterBtnRefs.current[item.id] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onMouseEnter={() => setHoveredFilter(item.id)}
                      onFocus={() => setHoveredFilter(item.id)}
                      onBlur={() => setHoveredFilter(null)}
                      onClick={() => setTemplateFilter(item.id)}
                      className={`relative z-10 min-h-[34px] cursor-pointer rounded-full px-4 text-xs transition-colors duration-200 ${
                        isActive
                          ? "font-semibold text-[#171717]"
                          : "font-medium text-white/60 hover:text-[#FAFAFA]"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {curatedStories.map((story) => {
                const thumb = FOLKLORE_IMAGES.find(
                  (img) => img.storyId === story.id
                );
                return (
                  <SpotlightCard
                    key={`${templateFilter}-${story.id}`}
                    className="group flex flex-col rounded-2xl border border-white/11 bg-[#141414] transition-colors hover:border-white/25"
                  >
                    <article className="flex flex-1 flex-col">
                      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/11 bg-[#0D0D0D]">
                        {thumb ? (
                          <StoryCardImage src={thumb.src} alt={thumb.label} />
                        ) : (
                          <div className="flex h-full items-center justify-center gap-2 px-4 text-center text-xs text-white/60">
                            <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            <span>Siap disusun di kanvas</span>
                          </div>
                        )}
                        <span
                          className={`font-ui-mono absolute top-3 right-3 z-20 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                            story.rarity === "langka"
                              ? "bg-[#FCBB00] text-[#171717]"
                              : "bg-black/75 text-[#FAFAFA] backdrop-blur-xs"
                          }`}
                        >
                          {story.rarity === "langka" ? "Langka" : "Klasik"}
                        </span>
                      </div>

                      <div className="relative z-20 flex flex-1 flex-col justify-between gap-4 p-5">
                        <div className="space-y-1.5">
                          <p className="text-xs font-medium text-white/55">
                            {story.region}
                          </p>
                          <h3 className="font-heading text-lg font-semibold text-[#FAFAFA]">
                            {story.title}
                          </h3>
                          <p className="line-clamp-2 text-xs leading-relaxed text-white/60">
                            {story.summary}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleUseTemplate(story.id)}
                          className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-4 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-[#E5E5E5] hover:font-semibold hover:text-[#171717]"
                        >
                          <span>Pakai template</span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  </SpotlightCard>
                );
              })}
            </div>

            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={onOpenAtlas}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-white/[0.05] px-5 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-white/[0.12]"
              >
                <Compass className="h-4 w-4 text-white/75" strokeWidth={1.75} aria-hidden="true" />
                <span>
                  Lihat seluruh {FOLKLORE_STORIES.length} cerita di Atlas Nusantara
                </span>
              </button>
            </div>
          </AnimatedContent>
        </section>

        {/* Section 4 — FAQ 2 Kolom Sticky Interaktif (SpotlightCard + ClickSpark + DecryptedText + AnimatedContent) */}
        <section
          id="tanya-jawab"
          className="scroll-mt-20 border-t border-white/11 px-4 py-20 sm:px-6 sm:py-24"
        >
          <AnimatedContent className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="space-y-3 lg:sticky lg:top-24 lg:self-start">
              <p className="font-ui-mono text-xs font-medium tracking-wider text-white/60 uppercase">
                <DecryptedText text="Tanya Jawab" />
              </p>
              <h2 className="font-heading text-2xl font-semibold text-[#FAFAFA] sm:text-3xl">
                Pertanyaan umum, terjawab ringkas.
              </h2>
              <p className="text-sm leading-relaxed text-white/60">
                Berjalan penuh di peramban siswa maupun guru tanpa instalasi.
              </p>
            </div>

            <ClickSpark className="space-y-3">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = openFaqIndex === index;
                const panelId = `faq-panel-${index}`;
                const numLabel = String(index + 1).padStart(2, "0");
                return (
                  <AnimatedContent key={item.q} delayMs={index * 70}>
                    <SpotlightCard
                      className={`rounded-2xl border bg-[#141414]/90 transition-colors duration-300 ${
                        isOpen
                          ? "border-white/25"
                          : "border-white/11 hover:border-white/20"
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => {
                          setOpenFaqIndex((prev) =>
                            prev === index ? null : index
                          );
                          setFaqScrambleKeys((prev) =>
                            prev.map((val, i) => (i === index ? val + 1 : val))
                          );
                        }}
                        className="relative z-20 flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
                      >
                        <span className="flex items-center gap-3.5">
                          <span
                            className={`font-ui-mono inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-[11px] font-medium transition-colors duration-200 ${
                              isOpen
                                ? "border-white/25 bg-[#E5E5E5] text-[#171717]"
                                : "border-white/12 bg-white/[0.04] text-white/60"
                            }`}
                          >
                            <DecryptedText
                              text={numLabel}
                              triggerKey={faqScrambleKeys[index] ?? 0}
                            />
                          </span>
                          <span className="font-heading text-[15px] leading-snug font-semibold text-[#FAFAFA] sm:text-base">
                            {item.q}
                          </span>
                        </span>

                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                            isOpen
                              ? "border-white/25 bg-white/[0.12] text-[#FAFAFA]"
                              : "border-white/12 bg-white/[0.04] text-white/60"
                          }`}
                        >
                          <Plus
                            className={`h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              isOpen ? "rotate-45" : "rotate-0"
                            }`}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </span>
                      </button>

                      <div
                        id={panelId}
                        aria-hidden={!isOpen}
                        className={`relative z-20 grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <p className="px-5 pb-5 pl-[3.65rem] text-sm leading-relaxed text-white/65">
                            {item.a}
                          </p>
                        </div>
                      </div>
                    </SpotlightCard>
                  </AnimatedContent>
                );
              })}
            </ClickSpark>
          </AnimatedContent>
        </section>

        {/* Pre-Footer CTA */}
        <section className="border-t border-white/11 px-4 py-20 sm:px-6">
          <AnimatedContent className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
            <h2 className="font-heading text-2xl font-semibold text-[#FAFAFA] sm:text-4xl">
              Komik daerah berikutnya siap dibuat.
            </h2>
            <p className="max-w-[50ch] text-sm text-white/60">
              Pilih kisah dari peta Nusantara atau langsung masuk ke kanvas studio.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <StarBorder>
                <button
                  type="button"
                  onClick={onOpenAtlas}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-[7px] bg-[#E5E5E5] px-5 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90"
                >
                  <Compass className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Buka atlas cerita</span>
                </button>
              </StarBorder>
              <button
                type="button"
                onClick={onSkipToStudio}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-white/[0.06] px-5 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-white/[0.12]"
              >
                <span>Buka studio</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </AnimatedContent>
        </section>
      </main>

      {/* Footer: Threads WebGL + CurvedLoop + TextPressure (Minimalis Kreatif) */}
      <footer className="relative overflow-hidden border-t border-white/11 bg-black pt-10 pb-8 sm:pt-14 sm:pb-10">
        <Threads className="pointer-events-none absolute inset-0 z-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-16 bg-gradient-to-b from-black to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-16 bg-gradient-to-t from-black to-transparent"
        />

        <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 sm:gap-5 sm:px-6">
          <CurvedLoop />
          <TextPressure text="LENTERA" />
        </div>
      </footer>

      {/* Native <dialog> Popup for Returning User with Saved Draft */}
      <dialog
        ref={resumeDialogRef}
        aria-labelledby="resume-draft-title"
        onCancel={() => setDismissedDraftModal(true)}
        className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-white/15 bg-[#141414] p-6 text-[#FAFAFA] shadow-[0_20px_60px_rgba(0,0,0,0.75)]"
      >
        {savedDraftInfo && (
          <div className="space-y-4">
            <div>
              <h2
                id="resume-draft-title"
                className="font-heading text-xl font-semibold text-[#FAFAFA]"
              >
                Lanjutkan draf terakhir?
              </h2>
              <p className="measure-prose mt-1.5 text-sm leading-relaxed text-white/60">
                Ada draf <strong className="text-[#FAFAFA]">{savedDraftInfo.title}</strong> (
                {savedDraftInfo.pageCount} halaman) di browser ini. Mau lanjut
                mengedit atau mulai cerita baru?
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setDismissedDraftModal(true);
                  onDiscardDraft();
                }}
                className="min-h-[40px] cursor-pointer rounded-lg border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white/80 hover:bg-white/[0.12] hover:text-[#FAFAFA]"
              >
                Mulai cerita baru
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => {
                  setDismissedDraftModal(true);
                  onResumeDraft();
                }}
                className="min-h-[40px] cursor-pointer rounded-lg bg-[#E5E5E5] px-4 py-2 text-xs font-semibold text-[#171717] hover:opacity-90"
              >
                Lanjutkan draf
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
