"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Feather,
  FileDown,
  Github,
  Layers,
  Menu,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { Mesh, Program, Renderer, Triangle } from "ogl";
import {
  FOLKLORE_IMAGES,
  FOLKLORE_STORIES,
  type NusantaraIsland,
} from "../data/ceritaRakyat";
import { REGION_LABELS } from "./PetaNusantara";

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

type TemplateFilterId = "all" | NusantaraIsland;

const TEMPLATE_FILTERS: { id: TemplateFilterId; label: string }[] = [
  { id: "all", label: "Semua" },
  ...(Object.keys(REGION_LABELS) as NusantaraIsland[]).map((id) => ({
    id,
    label: REGION_LABELS[id],
  })),
];

interface DomeGalleryItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  region: string;
  storyId: string;
}

/** Menggabungkan seluruh ilustrasi cerita rakyat & menyusunnya selang-seling agar merata di kubah 3D. */
function buildAllFolkloreDomeItems(): DomeGalleryItem[] {
  const storyMap = new Map(FOLKLORE_STORIES.map((story) => [story.id, story]));
  const grouped = new Map<string, DomeGalleryItem[]>();

  for (const img of FOLKLORE_IMAGES) {
    const story = storyMap.get(img.storyId);
    const item: DomeGalleryItem = {
      id: img.id,
      src: img.src,
      alt: img.label,
      title: story ? story.title : "Cerita Rakyat Daerah",
      region: story ? story.region : "Nusantara",
      storyId: img.storyId,
    };
    const bucket = grouped.get(img.storyId);
    if (bucket) {
      bucket.push(item);
    } else {
      grouped.set(img.storyId, [item]);
    }
  }

  const buckets = Array.from(grouped.values());
  const interleaved: DomeGalleryItem[] = [];
  let round = 0;
  let remaining = true;
  while (remaining) {
    remaining = false;
    for (const bucket of buckets) {
      if (round < bucket.length) {
        interleaved.push(bucket[round]);
        remaining = true;
      }
    }
    round += 1;
  }
  return interleaved;
}

const ALL_FOLKLORE_DOME_ITEMS: DomeGalleryItem[] = buildAllFolkloreDomeItems();

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Pilih atau tulis kisah",
    desc: "Mulai dari 13 pustaka Nusantara atau tulis cerita daerah sendiri dengan panduan tiga babak.",
    icon: Compass,
    accent: "#FCBB00",
    metricValue: 13,
    metricSuffix: " pustaka · 3 babak",
    statusText: "PUSTAKA NUSANTARA · 13 KISAH",
    ctaLabel: "Buka atlas cerita",
    ctaAction: "atlas" as const,
  },
  {
    step: "02",
    title: "Susun panel & dialog",
    desc: "Atur grid komik, pasang ilustrasi, tempel stiker adat, dan cek fakta numerasi di tiap adegan.",
    icon: Layers,
    accent: "#E5E5E5",
    metricValue: 40,
    metricSuffix: "px margin · grid presisi",
    statusText: "ISO A4 · SNAP MARGIN 40PX",
    ctaLabel: "Susun di kanvas Studio",
    ctaAction: "studio" as const,
  },
  {
    step: "03",
    title: "Ekspor PDF 2× / Suara",
    desc: "Unduh lembar komik siap cetak ukuran A4 atau putar pembacaan cerita langsung di browser.",
    icon: FileDown,
    accent: "#00D294",
    metricValue: 2,
    metricSuffix: "× HD cetak · audio ID",
    statusText: "SIAP CETAK 1588×2246 · AUDIO",
    ctaLabel: "Coba ekspor di Studio",
    ctaAction: "studio" as const,
  },
] as const;

interface CardSwapStoryItem {
  id: string;
  title: string;
  region: string;
  rarity: "Langka" | "Klasik";
  src: string;
  acts: [string, string, string];
}

const CARD_SWAP_STORIES: CardSwapStoryItem[] = [
  {
    id: "biwar-naga",
    title: "Biwar Sang Penakluk Naga",
    region: "Papua Selatan",
    rarity: "Langka",
    src: "/assets/folklore/biwar-1.webp",
    acts: ["Sungai Tamanapia", "Jerat Rakit", "Sagu Pulang"],
  },
  {
    id: "timun-mas",
    title: "Timun Mas & Empat Pusaka",
    region: "Jawa Tengah",
    rarity: "Klasik",
    src: "/assets/folklore/timun-3.webp",
    acts: ["Doa Mbok Sirni", "Hutan Bambu", "Lautan Garam"],
  },
  {
    id: "pesut-mahakam",
    title: "Legenda Pesut Mahakam",
    region: "Kalimantan Timur",
    rarity: "Langka",
    src: "/assets/folklore/pesut-mahakam-1.webp",
    acts: ["Tepi Mahakam", "Turun ke Sungai", "Menjadi Pesut"],
  },
];

const FAQ_ITEMS = [
  {
    q: "Apakah siswa atau guru perlu membuat akun untuk berkarya?",
    a: "Tidak perlu login. Seluruh editor berjalan di browser dan draf otomatis tersimpan lokal setelah Anda mencentang izin simpan draf.",
  },
  {
    q: "Format hasil apa saja yang bisa diunduh dari Bonbori Studio?",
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
  {
    q: "Apakah perubahan di kanvas bisa dibatalkan?",
    a: "Bisa. Gunakan tombol undo dan redo, atau tekan Ctrl/Cmd + Z (tambah Shift untuk redo). Riwayat menyimpan hingga 50 langkah.",
  },
  {
    q: "Bisakah memakai gambar atau foto sendiri di komik?",
    a: "Bisa. Unggah berkas PNG, JPG, atau WebP lewat panel aset. Jika penyimpanan cloud aktif, gambar dikirim ke layanan tersebut. Jika tidak, gambar tetap di browser.",
  },
  {
    q: "Bagaimana melanjutkan karya di komputer lain?",
    a: "Draf otomatis hanya tersimpan di browser yang sama. Simpan proyek sebagai berkas JSON, pindahkan berkasnya, lalu impor kembali di studio.",
  },
  {
    q: "Apakah komik bisa dibacakan dengan suara?",
    a: "Bisa. Mode baca cerita membacakan teks komik memakai fitur suara bawaan browser. Pilihan dan kualitas suara bergantung pada perangkat Anda.",
  },
  {
    q: "Apakah draf karya saya aman dan privat?",
    a: "Tidak ada akun, dan draf hanya disimpan di browser setelah Anda memberi izin. Di komputer bersama, orang lain yang memakai browser yang sama bisa melihat draf tersebut.",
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
  immediate = false,
  className = "",
}: {
  children: React.ReactNode;
  delayMs?: number;
  immediate?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (immediate) return;
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.04, rootMargin: "80px 0px 60px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate]);

  const isShown = immediate || visible;

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${immediate ? 0 : delayMs}ms` }}
      className={`transition-[opacity,translate,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:blur-none motion-reduce:transition-none ${
        isShown ? "translate-y-0 opacity-100 blur-none" : "translate-y-5 opacity-0 blur-[2px]"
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
    float alpha = clamp(intensity * verticalFade * 0.36, 0.0, 0.36);
    vec3 color = vec3(0.95, 0.96, 1.0);
    gl_FragColor = vec4(color * alpha, alpha);
  }
`;

// Port React Bits "Aurora" untuk useFullscreenShader (ogl).
const AURORA_FRAGMENT_SHADER = `
  precision highp float;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  varying vec2 vUv;

  vec3 permute(vec3 x) {
    return mod(((x * 34.0) + 1.0) * x, 289.0);
  }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = x0.x > x0.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 a0 = x - floor(x + 0.5);
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vec2 uv = vUv;
    // Merah di atas memudar ke putih, mengikuti susunan bendera tanpa garis potong keras.
    vec3 red = vec3(0.835, 0.075, 0.165);
    vec3 white = vec3(1.0);
    float flag = smoothstep(0.46, 0.80, uv.y);
    vec3 color = mix(white, red, flag);

    float waveA = snoise(vec2(uv.x * 2.1 + uTime * 0.22 + (uMouse.x - 0.5) * 0.55, uTime * 0.28));
    float waveB = snoise(vec2(uv.x * 3.4 - uTime * 0.16 + (uMouse.y - 0.5) * 0.35, uTime * 0.36 + 4.2));
    float height = exp((waveA * 0.7 + waveB * 0.3) * 0.52);
    float intensity = 0.65 * (uv.y * 2.0 - height + 0.25);
    float topFeather = smoothstep(1.0, 0.90, uv.y);
    // Bagian putih diredupkan agar teks putih tetap terbaca, merah tetap kaya dan berombak.
    float alpha = smoothstep(-0.05, 0.45, intensity) * mix(0.28, 0.78, flag) * topFeather;
    gl_FragColor = vec4(color * alpha, alpha);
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

    let hasWebgl = false;
    try {
      const probe = document.createElement("canvas");
      const probeOpts: WebGLContextAttributes = {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        powerPreference: "low-power",
      };
      const probeGl =
        probe.getContext("webgl2", probeOpts) ||
        probe.getContext("webgl", probeOpts);
      if (probeGl) {
        hasWebgl = true;
        probeGl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    } catch {
      hasWebgl = false;
    }

    if (!hasWebgl) {
      return undefined;
    }

    try {
      renderer = new Renderer({
        dpr: Math.min(window.devicePixelRatio || 1, 2),
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        powerPreference: "low-power",
      });

      const gl = renderer.gl;
      gl.clearColor(0, 0, 0, 0);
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
        transparent: false,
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

function Aurora({ className = "" }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  useFullscreenShader(containerRef, AURORA_FRAGMENT_SHADER, 0.06);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        background:
          "linear-gradient(180deg, rgba(0, 0, 0, 0.9) 0%, rgba(206, 17, 38, 0.52) 16%, rgba(206, 17, 38, 0.24) 34%, rgba(255, 255, 255, 0.12) 52%, transparent 76%)",
      }}
      className={className}
    />
  );
}

interface DomeGalleryProps {
  items: DomeGalleryItem[];
  fit?: number;
  minRadius?: number;
  maxRadius?: number;
  segments?: number;
  maxVerticalRotationDeg?: number;
  dragSensitivity?: number;
  grayscale?: boolean;
  overlayBlurColor?: string;
  imageBorderRadius?: string;
  autoRotateSpeed?: number;
  onSelectStory?: (storyId: string) => void;
}

interface DomeSlot {
  slotKey: string;
  rotY: number;
  rotX: number;
  item: DomeGalleryItem;
}

function DomeGallery({
  items,
  fit = 0.62,
  minRadius = 440,
  maxRadius = 760,
  segments = 24,
  maxVerticalRotationDeg = 14,
  dragSensitivity = 4.5,
  grayscale = false,
  overlayBlurColor = "#000000",
  imageBorderRadius = "16px",
  autoRotateSpeed = 3.2,
  onSelectStory,
}: DomeGalleryProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const sphereRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 1200, height: 520 });
  const [activeItem, setActiveItem] = useState<DomeGalleryItem | null>(null);
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  const rotationRef = useRef({ x: -2, y: 0 });
  const velocityRef = useRef({ vx: 0, vy: 0 });
  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    lastTime: number;
    movedPx: number;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    movedPx: 0,
  });
  const hoveredRef = useRef(false);
  const activeItemRef = useRef<DomeGalleryItem | null>(null);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    activeItemRef.current = activeItem;
  }, [activeItem]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };
    update();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const radius = useMemo(() => {
    const responsiveFloor =
      stageSize.width < 640
        ? Math.max(250, Math.round(stageSize.width * 0.78))
        : Math.min(minRadius, Math.max(300, Math.round(stageSize.width * 0.65)));
    const basis =
      Math.min(stageSize.width, stageSize.height) * 1.15 * fit +
      stageSize.width * 0.28;
    return Math.max(responsiveFloor, Math.min(maxRadius, Math.round(basis)));
  }, [stageSize.width, stageSize.height, fit, minRadius, maxRadius]);

  const tileW = useMemo(
    () => Math.round(((2 * Math.PI * radius) / segments) * 0.88),
    [radius, segments]
  );
  const tileH = useMemo(() => Math.round(tileW * 0.78), [tileW]);

  const slots = useMemo<DomeSlot[]>(() => {
    if (items.length === 0) return [];
    const colStepDeg = 360 / segments;
    const latStepDeg = 12.5;
    const evenRows = [-2, -1, 0, 1, 2];
    const oddRows = [-1.5, -0.5, 0.5, 1.5];
    const list: DomeSlot[] = [];
    let itemCursor = 0;

    for (let col = 0; col < segments; col += 1) {
      const rows = col % 2 === 0 ? evenRows : oddRows;
      const rotY = col * colStepDeg;
      for (let rIdx = 0; rIdx < rows.length; rIdx += 1) {
        const rotX = rows[rIdx] * latStepDeg;
        const item = items[itemCursor % items.length];
        list.push({
          slotKey: `${col}-${rIdx}-${item.id}`,
          rotY,
          rotX,
          item,
        });
        itemCursor += 1;
      }
    }
    return list;
  }, [items, segments]);

  const applyTransform = useCallback(() => {
    const el = sphereRef.current;
    if (!el) return;
    const { x, y } = rotationRef.current;
    el.style.transform = `translateZ(${-radius}px) rotateX(${x.toFixed(3)}deg) rotateY(${y.toFixed(3)}deg)`;
  }, [radius]);

  useEffect(() => {
    applyTransform();
  }, [applyTransform]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId: number | null = null;
    let isVisible = true;
    let prevTime = performance.now();

    const clampVertical = (deg: number) =>
      Math.max(-maxVerticalRotationDeg, Math.min(maxVerticalRotationDeg, deg));

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      if (!dragRef.current.active && !activeItemRef.current) {
        const vel = velocityRef.current;
        if (Math.abs(vel.vx) > 0.01 || Math.abs(vel.vy) > 0.01) {
          rotationRef.current.y += vel.vx * dt;
          rotationRef.current.x = clampVertical(
            rotationRef.current.x + vel.vy * dt
          );
          vel.vx *= Math.pow(0.04, dt);
          vel.vy *= Math.pow(0.02, dt);
          applyTransform();
        } else {
          vel.vx = 0;
          vel.vy = 0;
          if (!prefersReducedMotion && !hoveredRef.current) {
            rotationRef.current.y += autoRotateSpeed * dt;
            applyTransform();
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        ([entry]) => {
          isVisible = Boolean(entry?.isIntersecting);
          if (isVisible && rafId === null) {
            prevTime = performance.now();
            rafId = requestAnimationFrame(tick);
          } else if (!isVisible && rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
          }
        },
        { threshold: 0.02 }
      );
      observer.observe(stage);
    }

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [applyTransform, autoRotateSpeed, maxVerticalRotationDeg]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag.active || drag.pointerId !== e.pointerId) return;

      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      const now = performance.now();
      const dt = Math.max(0.004, (now - drag.lastTime) / 1000);

      drag.movedPx += Math.hypot(dx, dy);
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      drag.lastTime = now;

      const degPerPx = dragSensitivity * 0.022;
      const dYaw = dx * degPerPx;
      const dPitch = -dy * degPerPx;

      rotationRef.current.y += dYaw;
      rotationRef.current.x = Math.max(
        -maxVerticalRotationDeg,
        Math.min(maxVerticalRotationDeg, rotationRef.current.x + dPitch)
      );

      velocityRef.current.vx = Math.max(-120, Math.min(120, dYaw / dt));
      velocityRef.current.vy = Math.max(-60, Math.min(60, dPitch / dt));

      applyTransform();
    };

    const endDrag = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag.active || drag.pointerId !== e.pointerId) return;
      suppressClickRef.current = drag.movedPx >= 6;
      drag.active = false;
      drag.pointerId = null;
      setIsDraggingUI(false);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
    };
  }, [applyTransform, dragSensitivity, maxVerticalRotationDeg]);

  useEffect(() => {
    if (!activeItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveItem(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeItem]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    suppressClickRef.current = false;
    velocityRef.current = { vx: 0, vy: 0 };
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTime: performance.now(),
      movedPx: 0,
    };
    setIsDraggingUI(true);
  };

  return (
    <>
      <div
        ref={stageRef}
        role="region"
        aria-label="Galeri kubah 3D seluruh cerita rakyat Nusantara"
        onPointerDown={handleStagePointerDown}
        onPointerEnter={() => {
          hoveredRef.current = true;
        }}
        onPointerLeave={() => {
          hoveredRef.current = false;
        }}
        style={{
          perspective: `${Math.round(radius * 2.1)}px`,
          perspectiveOrigin: "50% 50%",
          touchAction: "pan-y",
        }}
        className={`relative h-full min-h-[340px] w-full overflow-hidden select-none ${
          isDraggingUI ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        <div
          ref={sphereRef}
          style={{
            transformStyle: "preserve-3d",
            willChange: "transform",
          }}
          className="relative h-full w-full"
        >
          {slots.map((slot) => (
            <button
              key={slot.slotKey}
              type="button"
              aria-label={`Perbesar ${slot.item.alt} — ${slot.item.title}`}
              onClick={() => {
                if (suppressClickRef.current) {
                  suppressClickRef.current = false;
                  return;
                }
                setActiveItem(slot.item);
              }}
              style={{
                left: "50%",
                top: "50%",
                width: `${tileW}px`,
                height: `${tileH}px`,
                marginLeft: `${-tileW / 2}px`,
                marginTop: `${-tileH / 2}px`,
                borderRadius: imageBorderRadius,
                backfaceVisibility: "hidden",
                transform: `rotateY(${slot.rotY}deg) rotateX(${slot.rotX}deg) translateZ(${radius}px)`,
              }}
              className="group absolute overflow-hidden border border-white/15 bg-[#121212] text-left shadow-[0_14px_38px_rgba(0,0,0,0.68)] transition-[border-color,box-shadow] duration-200 hover:border-white/55 hover:shadow-[0_18px_46px_rgba(0,0,0,0.85)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
            >
              <img
                src={slot.item.src}
                alt={slot.item.alt}
                draggable={false}
                loading="eager"
                style={{
                  filter: grayscale ? "grayscale(1)" : "none",
                }}
                className="pointer-events-none h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-2.5 pt-5 pb-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
              >
                <p className="truncate text-[10px] font-semibold tracking-tight text-[#FAFAFA]">
                  {slot.item.title}
                </p>
                <p className="truncate text-[9px] text-white/70">
                  {slot.item.region}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Vignette lembut menyatu dengan latar hitam hero */}
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(ellipse 78% 74% at 50% 50%, transparent 50%, ${overlayBlurColor} 100%)`,
          }}
          className="pointer-events-none absolute inset-0 z-10"
        />
      </div>

      {activeItem &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dome-lightbox-title"
            onClick={() => setActiveItem(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/82 p-4 backdrop-blur-md sm:p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-[#121212] shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
            >
              <button
                type="button"
                aria-label="Tutup pratinjau ilustrasi"
                onClick={() => setActiveItem(null)}
                className="absolute top-3 right-3 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/75 text-white/80 backdrop-blur-sm transition-colors hover:bg-black hover:text-white"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>

              <div className="flex max-h-[66vh] w-full items-center justify-center bg-black">
                <img
                  src={activeItem.src}
                  alt={activeItem.alt}
                  style={{ filter: grayscale ? "grayscale(1)" : "none" }}
                  className="max-h-[66vh] w-full object-contain"
                />
              </div>

              <div className="flex flex-col gap-3 border-t border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
                <div className="min-w-0">
                  <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[11px] font-medium text-white/80">
                    <span>{activeItem.region}</span>
                  </div>
                  <h3
                    id="dome-lightbox-title"
                    className="font-heading truncate text-lg font-semibold text-[#FAFAFA]"
                  >
                    {activeItem.title}
                  </h3>
                  <p className="truncate text-xs text-white/65">{activeItem.alt}</p>
                </div>

                {onSelectStory && activeItem.storyId !== "custom-folklore" && (
                  <button
                    type="button"
                    onClick={() => {
                      const targetStoryId = activeItem.storyId;
                      setActiveItem(null);
                      onSelectStory(targetStoryId);
                    }}
                    className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#E5E5E5] px-4 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90"
                  >
                    <span>Buka cerita ini</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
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
      <div
        aria-hidden="true"
        style={{ backgroundImage: `url(${effectiveSrc})` }}
        className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-35 blur-xl brightness-75"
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

function CountUp({
  to,
  suffix = "",
  durationMs = 620,
}: {
  to: number;
  suffix?: string;
  durationMs?: number;
}) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const startAt = performance.now();

    const tick = (now: number) => {
      if (reduced) {
        setValue(to);
        return;
      }
      const t = Math.min(1, (now - startAt) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(to * eased));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, durationMs]);

  return (
    <span className="font-ui-mono tabular-nums">
      {value}
      {suffix}
    </span>
  );
}

function TiltedCard({
  children,
  className = "",
  maxTilt = 6,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)));
    setTilt({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  }

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() =>
        setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }))
      }
      className={`relative [perspective:920px] ${className}`}
    >
      <div
        style={{
          transform: tilt.active
            ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale3d(1.01,1.01,1.01)`
            : "rotateX(0deg) rotateY(0deg) scale3d(1,1,1)",
        }}
        className="relative transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d] motion-reduce:transform-none"
      >
        {children}
        <div
          aria-hidden="true"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.14), transparent 62%)`,
          }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 motion-reduce:hidden"
        />
      </div>
    </div>
  );
}

function CardSwap({
  cards,
  paused,
  onActiveChange,
}: {
  cards: CardSwapStoryItem[];
  paused: boolean;
  onActiveChange?: (card: CardSwapStoryItem) => void;
}) {
  const [frontIndex, setFrontIndex] = useState(0);

  useEffect(() => {
    onActiveChange?.(cards[frontIndex]);
  }, [frontIndex, cards, onActiveChange]);

  useEffect(() => {
    if (paused || cards.length <= 1) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setFrontIndex((prev) => (prev + 1) % cards.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [paused, cards.length]);

  const deckSlots = [
    {
      transform: "translate3d(0px, 0px, 0px) rotate(0deg) scale(1)",
      opacity: 1,
      zIndex: 30,
    },
    {
      transform: "translate3d(18px, -12px, -36px) rotate(2.5deg) scale(0.95)",
      opacity: 0.78,
      zIndex: 20,
    },
    {
      transform: "translate3d(-16px, -22px, -72px) rotate(-2.5deg) scale(0.9)",
      opacity: 0.52,
      zIndex: 10,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="relative mx-auto h-[228px] w-full max-w-[400px] pt-5 sm:h-[248px]">
        {cards.map((card, i) => {
          const offset = (i - frontIndex + cards.length) % cards.length;
          const slot = deckSlots[offset] ?? deckSlots[2];
          const isFront = offset === 0;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() =>
                setFrontIndex((prev) =>
                  isFront ? (prev + 1) % cards.length : i
                )
              }
              aria-label={
                isFront
                  ? `${card.title} (${card.region}) — klik untuk tukar kartu`
                  : `Tampilkan ${card.title}`
              }
              style={{
                transform: slot.transform,
                opacity: slot.opacity,
                zIndex: slot.zIndex,
              }}
              className={`group absolute inset-x-0 bottom-0 h-[196px] cursor-pointer overflow-hidden rounded-xl border bg-[#141414] text-left shadow-[0_18px_40px_rgba(0,0,0,0.45)] transition-[transform,opacity,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCBB00] motion-reduce:transition-none sm:h-[214px] ${
                isFront
                  ? "border-white/25 hover:border-[#FCBB00]/75"
                  : "border-white/12"
              }`}
            >
              <img
                src={card.src}
                alt={`${card.title} dari ${card.region}`}
                loading="eager"
                className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10"
              />
              <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3">
                <span
                  className={`font-ui-mono rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                    card.rarity === "Langka"
                      ? "bg-[#FCBB00] text-[#171717]"
                      : "bg-black/75 text-[#FAFAFA] ring-1 ring-white/20"
                  }`}
                >
                  {card.rarity}
                </span>
                {isFront && (
                  <span className="font-ui-mono inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] text-white/80 ring-1 ring-white/15">
                    <RefreshCw className="h-2.5 w-2.5" aria-hidden="true" />
                    Tukar kartu
                  </span>
                )}
              </div>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3.5">
                <div>
                  <p className="font-ui-mono text-[10px] tracking-wider text-white/70 uppercase">
                    {card.region}
                  </p>
                  <p className="font-heading text-sm font-semibold text-[#FAFAFA] sm:text-base">
                    {card.title}
                  </p>
                </div>
                <span className="font-ui-mono shrink-0 text-[11px] text-white/65 tabular-nums">
                  {String(i + 1).padStart(2, "0")}/0{cards.length}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const VOICE_EQ_HEIGHTS = [0.45, 0.9, 0.6, 1, 0.72, 0.85, 0.5];

function StudioWorkflowShowcase({
  onOpenAtlas,
  onSkipToStudio,
}: {
  onOpenAtlas: () => void;
  onSkipToStudio: () => void;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [stepTick, setStepTick] = useState(0);
  const [isPausedByUser, setIsPausedByUser] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isFocusedWithin, setIsFocusedWithin] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [activeSwapCard, setActiveSwapCard] = useState<CardSwapStoryItem>(
    CARD_SWAP_STORIES[0]
  );

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const sync = () => setPrefersReducedMotion(mq.matches);
    const raf = requestAnimationFrame(sync);
    mq.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const effectivePaused =
    isPausedByUser || isHovering || isFocusedWithin || prefersReducedMotion;

  useEffect(() => {
    if (!isInView || effectivePaused) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % WORKFLOW_STEPS.length);
      setStepTick((t) => t + 1);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isInView, effectivePaused]);

  function selectStep(nextIndex: number) {
    const wrapped =
      ((nextIndex % WORKFLOW_STEPS.length) + WORKFLOW_STEPS.length) %
      WORKFLOW_STEPS.length;
    setActiveStep(wrapped);
    setStepTick((t) => t + 1);
  }

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      selectStep(activeStep + 1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      selectStep(activeStep - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectStep(0);
    } else if (e.key === "End") {
      e.preventDefault();
      selectStep(WORKFLOW_STEPS.length - 1);
    }
  }

  const current = WORKFLOW_STEPS[activeStep];
  const progressPercent = (activeStep / (WORKFLOW_STEPS.length - 1)) * 100;

  return (
    <div
      ref={sectionRef}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onFocusCapture={() => setIsFocusedWithin(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusedWithin(false);
        }
      }}
      className="relative overflow-hidden rounded-2xl border border-white/11 bg-[#141414] shadow-[0_24px_60px_rgba(0,0,0,0.42)]"
    >
      {/* Top hairline sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />

      {/* Studio Chrome Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/11 bg-[#171717] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="font-ui-mono text-xs font-medium tracking-wider text-white/60 uppercase">
            Alur 3 Langkah
          </span>
          <span className="hidden h-3 w-px bg-white/12 sm:inline-block" aria-hidden="true" />
          <span className="hidden text-xs text-white/55 md:inline-block">
            {current.title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={isPausedByUser}
            onClick={() => setIsPausedByUser((p) => !p)}
            className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 text-[11px] font-medium text-white/80 transition-colors hover:bg-white/[0.1] hover:text-[#FAFAFA]"
          >
            {isPausedByUser ? (
              <>
                <Play className="h-3 w-3 text-[#00D294]" aria-hidden="true" />
                <span>Putar</span>
              </>
            ) : (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                <span>Jeda</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Split: Left Stepper Rail (5 cols) + Right Live Stage (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: React Bits Stepper */}
        <ClickSpark className="border-b border-white/11 bg-[#141414] lg:col-span-5 lg:border-r lg:border-b-0">
          <div className="flex h-full flex-col justify-between p-5 sm:p-6 lg:p-7">
            {/* Mobile Compact Tabs (< lg) */}
            <div
              role="tablist"
              aria-label="Langkah alur studio (mobile)"
              onKeyDown={handleTabKeyDown}
              className="mb-4 grid grid-cols-3 gap-2 lg:hidden"
            >
              {WORKFLOW_STEPS.map((item, idx) => {
                const isActive = activeStep === idx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    role="tab"
                    id={`wf-mobile-tab-${idx}`}
                    aria-selected={isActive}
                    aria-controls="wf-stage-panel"
                    onClick={() => selectStep(idx)}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-semibold transition-colors ${
                      isActive
                        ? "border-white/25 bg-[#E5E5E5] text-[#171717]"
                        : "border-white/11 bg-[#171717] text-white/70 hover:text-[#FAFAFA]"
                    }`}
                  >
                    <span className="font-ui-mono text-[11px]">{item.step}</span>
                    <span className="truncate lowercase">
                      {idx === 0 ? "kisah" : idx === 1 ? "kanvas" : "ekspor"}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Mobile Active Copy Summary */}
            <div className="space-y-1.5 rounded-xl border border-white/11 bg-[#171717] p-3.5 lg:hidden">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading text-base font-semibold text-[#FAFAFA]">
                  {current.title}
                </h3>
                <span className="shrink-0 whitespace-nowrap rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-white/75">
                  <CountUp key={`mob-${stepTick}`} to={current.metricValue} suffix={current.metricSuffix} />
                </span>
              </div>
              <p className="text-xs leading-relaxed text-white/60">
                {current.desc}
              </p>
            </div>

            {/* Desktop Vertical React Bits Stepper Rail */}
            <div
              role="tablist"
              aria-label="Langkah alur studio"
              aria-orientation="vertical"
              onKeyDown={handleTabKeyDown}
              className="relative hidden space-y-3 lg:block"
            >
              {/* Connecting vertical track */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-9 bottom-9 left-[26px] w-[2px] bg-white/[0.08]"
              >
                <div
                  style={{ height: `${progressPercent}%` }}
                  className="w-full bg-[#00D294] transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                />
              </div>

              {WORKFLOW_STEPS.map((item, idx) => {
                const Icon = item.icon;
                const isActive = activeStep === idx;
                const isDone = idx < activeStep;
                return (
                  <SpotlightCard
                    key={item.step}
                    className={`rounded-xl border transition-[border-color,background-color] duration-300 ${
                      isActive
                        ? "border-white/25 bg-white/[0.06]"
                        : "border-white/10 bg-[#171717]/75 hover:border-white/20"
                    }`}
                  >
                    <button
                      type="button"
                      role="tab"
                      id={`wf-tab-${idx}`}
                      aria-selected={isActive}
                      aria-controls="wf-stage-panel"
                      onClick={() => selectStep(idx)}
                      className="relative z-20 flex w-full cursor-pointer items-start gap-3.5 p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
                    >
                      <span
                        className={`font-ui-mono relative z-10 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold transition-all duration-300 ${
                          isActive
                            ? "scale-105 border-white/30 bg-[#E5E5E5] text-[#171717]"
                            : isDone
                              ? "border-[#00D294]/50 bg-[#00D294]/15 text-[#00D294]"
                              : "border-white/15 bg-[#141414] text-white/65"
                        }`}
                      >
                        {isDone ? (
                          <Check className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
                        ) : (
                          item.step
                        )}
                      </span>

                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-heading text-[15px] font-semibold text-[#FAFAFA]">
                            {item.title}
                          </h3>
                          <Icon
                            className={`h-4 w-4 shrink-0 transition-colors ${
                              isActive ? "text-[#FAFAFA]" : "text-white/45"
                            }`}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </div>

                        <p className="text-xs leading-relaxed text-white/60">
                          {item.desc}
                        </p>

                        {isActive && (
                          <div className="pt-1">
                            <span className="inline-flex items-center rounded-md border border-white/12 bg-black/35 px-2 py-0.5 text-[11px] font-medium text-white/85">
                              <CountUp
                                key={`cnt-${stepTick}`}
                                to={item.metricValue}
                                suffix={item.metricSuffix}
                              />
                            </span>
                          </div>
                        )}
                      </div>

                      {isActive && !prefersReducedMotion && (
                        <span
                          key={`prog-${stepTick}`}
                          aria-hidden="true"
                          style={{
                            backgroundColor: item.accent,
                            animationPlayState:
                              !isInView || effectivePaused ? "paused" : "running",
                          }}
                          className="wf-progress-bar pointer-events-none absolute inset-x-0 bottom-0 h-[2px]"
                        />
                      )}
                    </button>
                  </SpotlightCard>
                );
              })}
            </div>

            {/* Stepper Footer Navigation + Contextual CTA */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => selectStep(activeStep - 1)}
                  aria-label="Langkah sebelumnya"
                  className="inline-flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-white/80 transition-colors hover:bg-white/[0.1] hover:text-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => selectStep(activeStep + 1)}
                  aria-label="Langkah berikutnya"
                  className="inline-flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-white/80 transition-colors hover:bg-white/[0.1] hover:text-[#FAFAFA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <Magnet strength={0.22}>
                <button
                  type="button"
                  onClick={
                    current.ctaAction === "atlas" ? onOpenAtlas : onSkipToStudio
                  }
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#E5E5E5] px-4 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
                >
                  <span>{current.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </Magnet>
            </div>
          </div>
        </ClickSpark>

        {/* Right: Recessed Live Mini-Studio Stage (7 cols) */}
        <div
          id="wf-stage-panel"
          role="tabpanel"
          aria-labelledby={`wf-tab-${activeStep}`}
          className="studio-desk relative flex min-h-[390px] flex-col justify-between overflow-hidden bg-[#0B1120] p-5 shadow-[inset_0_1px_24px_rgba(11,17,32,0.65)] sm:min-h-[430px] sm:p-7 lg:col-span-7"
        >
          {/* Ambient glow tinted by active step accent */}
          <div
            aria-hidden="true"
            style={{
              background: `radial-gradient(420px circle at 50% 42%, ${current.accent}22, transparent 70%)`,
            }}
            className="pointer-events-none absolute inset-0 transition-[background] duration-500"
          />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="font-ui-mono inline-flex min-w-0 items-center gap-2 truncate rounded-full border border-white/15 bg-[#141414]/85 px-3 py-1 text-[11px] font-medium whitespace-nowrap text-white/80 backdrop-blur-xs">
              <span
                aria-hidden="true"
                style={{ backgroundColor: current.accent }}
                className="h-2 w-2 shrink-0 rounded-full"
              />
              <span className="truncate">
                Langkah {current.step}
                <span className="hidden sm:inline"> · Pratinjau Meja Kerja</span>
              </span>
            </span>
            <span className="font-ui-mono shrink-0 whitespace-nowrap text-[11px] text-white/60 tabular-nums">
              0{activeStep + 1} / 0{WORKFLOW_STEPS.length}
            </span>
          </div>

          <div
            key={`stage-${activeStep}`}
            className="wf-stage-in relative z-10 my-auto py-4"
          >
            {activeStep === 0 && (
              <div className="space-y-4">
                <CardSwap
                  cards={CARD_SWAP_STORIES}
                  paused={!isInView || effectivePaused}
                  onActiveChange={setActiveSwapCard}
                />
                <div className="mx-auto flex max-w-[400px] flex-wrap items-center justify-center gap-2">
                  {activeSwapCard.acts.map((act, idx) => (
                    <span
                      key={`${activeSwapCard.id}-${act}`}
                      className="font-ui-mono inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-[#141414]/90 px-2.5 py-1 text-[10px] text-white/80"
                    >
                      <span className="text-[#FCBB00]">B{idx + 1}</span>
                      <span>{act}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeStep === 1 && (
              <div className="mx-auto max-w-[430px] space-y-3">
                <TiltedCard className="mx-auto">
                  <div className="relative rounded-xl border-2 border-[#171717] bg-[#FFFDF8] p-3 text-[#171717] shadow-[8px_8px_0px_#171717]">
                    {/* Dashed ISO A4 safe margin */}
                    <div className="space-y-2 rounded-md border border-dashed border-[#1B4D3E]/50 p-2">
                      <div className="flex items-center justify-between text-[10px] font-bold tracking-tight text-[#171717]">
                        <span>TIMUN MAS · HALAMAN 01</span>
                        <span className="font-ui-mono text-[#1B4D3E]">
                          4 PUSAKA · 3 BABAK
                        </span>
                      </div>

                      {/* Top Panel */}
                      <div className="relative overflow-hidden rounded-sm border-2 border-[#171717] bg-[#ECE7DD]">
                        <img
                          src="/assets/folklore/timun-3.webp"
                          alt="Timun Mas menebar biji mentimun di kebun"
                          loading="eager"
                          className="h-24 w-full object-cover sm:h-28"
                        />
                        <span className="absolute top-1.5 right-1.5 rounded-xs border border-[#171717] bg-[#FFFDF8] px-1.5 py-0.5 text-[9px] font-bold">
                          Ibu memberi 4 bekal
                        </span>
                      </div>

                      {/* Bottom Active Panel with Selection Handles + Pop Bubble */}
                      <div className="relative grid grid-cols-12 gap-2">
                        <div className="relative col-span-8 overflow-visible rounded-sm border-2 border-[#00D294] ring-2 ring-[#00D294]/35">
                          <img
                            src="/assets/folklore/timun-4.webp"
                            alt="Buto Ijo terjepit di hutan bambu berduri"
                            loading="eager"
                            className="h-24 w-full rounded-[1px] object-cover sm:h-28"
                          />
                          {/* 4 Selection Handles */}
                          <span className="absolute -top-1 -left-1 h-2 w-2 border border-[#171717] bg-[#00D294]" />
                          <span className="absolute -top-1 -right-1 h-2 w-2 border border-[#171717] bg-[#00D294]" />
                          <span className="absolute -bottom-1 -left-1 h-2 w-2 border border-[#171717] bg-[#00D294]" />
                          <span className="absolute -right-1 -bottom-1 h-2 w-2 border border-[#171717] bg-[#00D294]" />

                          {/* Spring-pop speech bubble */}
                          <div className="wf-bubble-pop absolute bottom-1.5 left-1.5 rounded-xl border-2 border-[#171717] bg-white px-2.5 py-1 text-[10px] font-bold text-[#171717] shadow-xs">
                            Hutan bambu, tahan dia!
                          </div>
                        </div>

                        <div className="col-span-4 flex flex-col justify-between rounded-sm border border-[#171717]/25 bg-[#F1ECE2] p-2 text-[10px]">
                          <span className="font-bold text-[#1B4D3E]">
                            Fakta Numerasi
                          </span>
                          <p className="leading-snug text-[#5C574F]">
                            4 benda ajaib berjarak aman.
                          </p>
                          <span className="font-ui-mono text-[9px] text-[#171717]/75">
                            L2 / Dialog
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </TiltedCard>

                <div className="flex justify-center">
                  <span className="font-ui-mono rounded-full border border-white/15 bg-[#141414]/90 px-3 py-1 text-[10px] text-white/80">
                    <DecryptedText
                      key={`hud-${stepTick}`}
                      text="X: 40 · Y: 128 · MARGIN 40PX · SNAP ON"
                    />
                  </span>
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div className="mx-auto max-w-[430px] space-y-3.5">
                <TiltedCard className="mx-auto">
                  <div className="relative pt-3 pl-3">
                    {/* Back Page (Depth Stack) */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-3 top-0 bottom-3 translate-x-2 -translate-y-1.5 rotate-[1.8deg] rounded-xl border border-white/25 bg-[#EAE4D7]/90 shadow-lg"
                    />
                    {/* Front Exported A4 Sheet */}
                    <div className="relative rounded-xl border-2 border-[#171717] bg-[#FFFDF8] p-3 text-[#171717] shadow-[8px_8px_0px_#171717]">
                      <div className="flex items-center justify-between gap-2 pb-2">
                        <span className="font-ui-mono text-[10px] font-bold text-[#171717]">
                          Timun_Mas_A4.pdf
                        </span>
                        <StarBorder className="rounded-full bg-[#141414]">
                          <span className="font-ui-mono inline-flex items-center gap-1 rounded-full bg-[#141414] px-2.5 py-0.5 text-[10px] font-semibold text-[#00D294]">
                            PDF 2× · 1588×2246
                          </span>
                        </StarBorder>
                      </div>
                      <div className="overflow-hidden rounded-sm border-2 border-[#171717]">
                        <img
                          src="/assets/folklore/timun-5.webp"
                          alt="Halaman akhir Timun Mas siap ekspor PDF"
                          loading="eager"
                          className="h-32 w-full object-cover sm:h-36"
                        />
                      </div>
                    </div>
                  </div>
                </TiltedCard>

                {/* Mini Voice Reader Bar */}
                <div className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#141414]/95 px-3.5 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#00D294]/15 text-[#00D294]">
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-ui-mono text-[10px] text-[#00D294] uppercase">
                        Pembaca Suara · id-ID
                      </p>
                      <p className="truncate text-xs text-[#FAFAFA]">
                        &ldquo;Garam ditaburkan, seketika menjelma lautan luas.&rdquo;
                      </p>
                    </div>
                  </div>

                  {/* 7-bar Equalizer */}
                  <div
                    className="flex h-5 shrink-0 items-end gap-0.5"
                    aria-hidden="true"
                  >
                    {VOICE_EQ_HEIGHTS.map((ratio, idx) => (
                      <span
                        key={idx}
                        style={{
                          height: `${Math.round(ratio * 18)}px`,
                          animationDelay: `${idx * 110}ms`,
                          animationPlayState:
                            !isInView || effectivePaused ? "paused" : "running",
                        }}
                        className="wf-eq-bar w-1 rounded-full bg-[#00D294]"
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <p className="font-ui-mono relative z-10 text-center text-[11px] text-white/55">
            {activeStep === 0
              ? "Klik kartu untuk berganti kisah · tersedia 13 cerita Nusantara"
              : activeStep === 1
                ? "Gerakkan kursor di atas kanvas untuk pratinjau sudut meja cetak"
                : "Ekspor 2× DPI & pembacaan suara berjalan penuh di browser"}
          </p>
        </div>
      </div>
    </div>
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
  const filterDropdownRef = useRef<HTMLDivElement>(null);
  const scrollAnimRef = useRef<number | null>(null);

  const [dismissedDraftModal, setDismissedDraftModal] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [faqScrambleKeys, setFaqScrambleKeys] = useState<number[]>(() =>
    FAQ_ITEMS.map(() => 0)
  );
  const [templateFilter, setTemplateFilter] = useState<TemplateFilterId>("all");
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [showAllTemplates, setShowAllTemplates] = useState(false);
  const [hasChangedFilter, setHasChangedFilter] = useState(false);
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

  useEffect(() => {
    if (!filterMenuOpen) return;
    function handlePointerDown(e: MouseEvent) {
      if (
        filterDropdownRef.current &&
        !filterDropdownRef.current.contains(e.target as Node)
      ) {
        setFilterMenuOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setFilterMenuOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [filterMenuOpen]);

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
        : FOLKLORE_STORIES.filter((s) => s.island === templateFilter);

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
        @keyframes wf-stage-in {
          0% {
            opacity: 0;
            transform: translateY(10px) scale(0.985);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .wf-stage-in {
          animation: wf-stage-in 360ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @keyframes wf-progress {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
        .wf-progress-bar {
          transform-origin: left center;
          animation: wf-progress 5500ms linear forwards;
        }
        @keyframes wf-bubble-pop {
          0% {
            opacity: 0;
            transform: scale(0.84) translateY(6px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .wf-bubble-pop {
          animation: wf-bubble-pop 420ms cubic-bezier(0.34, 1.56, 0.64, 1) 180ms both;
        }
        @keyframes wf-eq {
          0%, 100% { transform: scaleY(0.35); }
          50% { transform: scaleY(1); }
        }
        .wf-eq-bar {
          transform-origin: bottom center;
          animation: wf-eq 900ms ease-in-out infinite;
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
          .wf-stage-in,
          .wf-bubble-pop {
            animation: none;
            opacity: 1;
            transform: none;
          }
          .wf-progress-bar {
            animation: none;
            transform: scaleX(1);
          }
          .wf-eq-bar {
            animation: none;
            transform: scaleY(0.75);
          }
        }
      `}</style>

      {/* Header Kaca Redup dengan PillNav Halus (Terpusat di Desktop + Drawer Mobile) */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.07] bg-gradient-to-b from-black/85 via-black/60 to-black/30 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center justify-self-start">
            <button
              type="button"
              onClick={() => {
                setActiveSection(null);
                setMobileNavOpen(false);
                smoothScrollToY(0);
              }}
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-lg py-1 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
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
            </button>
          </div>

          <nav
            ref={navRef}
            aria-label="Navigasi halaman awal"
            onMouseLeave={() => setHoveredSection(null)}
            className="relative hidden items-center gap-1 justify-self-center rounded-full border border-white/[0.08] bg-white/[0.03] p-1 md:flex"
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

          <div className="ml-auto flex items-center gap-2 justify-self-end md:ml-0">
            <button
              type="button"
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileNavOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-white/[0.05] text-[#FAFAFA] transition-colors hover:bg-white/[0.12] md:hidden"
            >
              {mobileNavOpen ? (
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onSkipToStudio}
              className="hidden h-8 cursor-pointer items-center gap-1.5 rounded-md border border-white/18 bg-white/[0.12] px-3 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-white/[0.20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5] md:inline-flex"
            >
              <span>Buka studio</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Tutup menu navigasi"
            onClick={() => setMobileNavOpen(false)}
            className="absolute inset-0 cursor-default bg-black/65 backdrop-blur-xs"
          />
          <aside
            id="mobile-nav-drawer"
            aria-label="Navigasi mobile"
            className="absolute inset-y-0 right-0 flex w-[min(80vw,18rem)] flex-col justify-between border-l border-white/12 bg-[#0D0D0D]/95 p-5 shadow-[-16px_0_40px_rgba(0,0,0,0.8)] backdrop-blur-md"
          >
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="font-heading text-sm font-semibold text-[#FAFAFA]">
                  Navigasi
                </span>
                <button
                  type="button"
                  aria-label="Tutup menu navigasi"
                  onClick={() => setMobileNavOpen(false)}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-white/[0.05] text-[#FAFAFA] hover:bg-white/[0.12]"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Menu mobile" className="mt-4 flex flex-col gap-2">
                {NAV_ITEMS.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      setMobileNavOpen(false);
                      handleNavClick(e, item.id);
                    }}
                    className="inline-flex min-h-[42px] items-center rounded-lg border border-white/12 bg-white/[0.05] px-3.5 text-xs font-medium text-[#FAFAFA] transition-colors hover:bg-white/[0.12]"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                onSkipToStudio();
              }}
              className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#E5E5E5] px-4 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90"
            >
              <span>Buka studio</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </aside>
        </div>
      )}

      <main className="flex-1">
        {/* Section 1 — Welcome Screen Full-Bleed 100svh (LightRays WebGL + 60-30-10 + React Bits) */}
        <section className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-black pt-16">
          {/* LightRays WebGL monokrom halus di ruang hitam 60% */}
          <LightRays className="pointer-events-none absolute inset-0 z-0" />

          {/* 60% Dominan: Kubah 3D DomeGallery Seluruh Cerita Rakyat Nusantara */}
          <div className="relative z-10 h-[350px] w-full sm:h-[420px] lg:absolute lg:inset-x-0 lg:top-16 lg:bottom-[200px] lg:h-auto">
            <DomeGallery
              items={ALL_FOLKLORE_DOME_ITEMS}
              fit={0.62}
              minRadius={440}
              maxRadius={760}
              segments={24}
              maxVerticalRotationDeg={14}
              dragSensitivity={4.5}
              grayscale={false}
              overlayBlurColor="#000000"
              imageBorderRadius="16px"
              autoRotateSpeed={3.2}
              onSelectStory={onSelectStoryTemplate}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-20 h-10 bg-gradient-to-b from-black/75 to-transparent sm:h-16"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16 bg-gradient-to-t from-black via-black/70 to-transparent sm:h-24"
            />
          </div>

          {/* 30% Scrim + 10% Fokus Puncak */}
          <div className="relative z-20 w-full bg-gradient-to-t from-black via-black/95 to-transparent pt-8 pb-10 sm:pt-12 sm:pb-14">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
              <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
                {/* Fokus #1: ShinyText Pill + BlurText H1 48px */}
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-white/11 bg-[#141414]/85 px-3 py-1 text-xs font-medium backdrop-blur-sm">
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
                <div className="space-y-3.5">
                  <p className="max-w-[38ch] text-sm leading-relaxed font-normal text-white/65">
                    Susun panel, dialog, dan fakta numerasi Nusantara, lalu unduh
                    PDF cetak atau dengarkan di browser.
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Magnet>
                      <Link
                        href="/baca"
                        className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#E5E5E5] px-5 text-[13px] font-semibold text-[#171717] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
                      >
                        <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        <span>Baca Cerita</span>
                        <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </Link>
                    </Magnet>

                    <button
                      type="button"
                      onClick={onOpenAtlas}
                      className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.06] px-4 text-[13px] font-medium text-[#FAFAFA] backdrop-blur-xs transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
                    >
                      <Compass className="h-4 w-4 text-white/75" strokeWidth={1.75} aria-hidden="true" />
                      <span>Buka atlas cerita</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={onOpenCustomWizard}
                      className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-white/75 underline-offset-4 transition-colors hover:text-[#FAFAFA] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
                    >
                      <Feather
                        className="h-3.5 w-3.5 text-[#FCBB00]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>Atau tulis cerita daerah sendiri →</span>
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
          className="scroll-mt-20 border-t border-white/11 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
            <AnimatedContent>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-2">
                  <p className="font-ui-mono text-xs font-medium tracking-wider text-white/60 uppercase">
                    <DecryptedText text="Alur Studio" />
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
            </AnimatedContent>

            <AnimatedContent delayMs={120}>
              <StudioWorkflowShowcase
                onOpenAtlas={onOpenAtlas}
                onSkipToStudio={onSkipToStudio}
              />
            </AnimatedContent>
          </div>
        </section>

        {/* Section 3 — Galeri Template Cerita (AnimatedContent + SpotlightCard) */}
        <section
          id="template-cerita"
          className="scroll-mt-20 border-t border-white/11 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
            <AnimatedContent className="relative z-30">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-2">
                  <p className="font-ui-mono text-xs font-medium tracking-wider text-white/60 uppercase">
                    Pustaka Cerita
                  </p>
                  <h2 className="font-heading text-2xl font-semibold text-[#FAFAFA] sm:text-3xl">
                    Mulai dari template, bukan kanvas kosong.
                  </h2>
                </div>

                {/* React-Bits Compact Filter Popover (Magnet + ClickSpark + SpotlightCard) */}
                <div ref={filterDropdownRef} className="relative flex items-center gap-1.5">
                  <Magnet strength={0.18} maxOffset={3}>
                    <button
                      type="button"
                      aria-expanded={filterMenuOpen}
                      aria-haspopup="listbox"
                      onClick={() => setFilterMenuOpen((prev) => !prev)}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full border border-white/[0.12] bg-[#111827] px-3.5 text-xs font-medium text-[#F8FAFC] transition-colors hover:border-[#818CF8]/60 hover:bg-[#1E293B]"
                    >
                      <Compass className="h-3.5 w-3.5 text-[#818CF8]" strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        {TEMPLATE_FILTERS.find((f) => f.id === templateFilter)?.label ?? "Semua"}
                      </span>
                      <span className="font-ui-mono rounded-full bg-white/[0.08] px-1.5 py-0.5 text-[10px] text-white/75 tabular-nums">
                        {templateFilter === "all"
                          ? FOLKLORE_STORIES.length
                          : curatedStories.length}
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-white/55 transition-transform duration-200 ${
                          filterMenuOpen ? "rotate-180" : ""
                        }`}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </button>
                  </Magnet>

                  {templateFilter !== "all" && (
                    <button
                      type="button"
                      aria-label="Reset filter pulau"
                      title="Reset ke semua pulau"
                      onClick={() => {
                        setHasChangedFilter(true);
                        setTemplateFilter("all");
                        setFilterMenuOpen(false);
                      }}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/[0.1] bg-[#111827] text-white/65 transition-colors hover:border-white/25 hover:text-[#F8FAFC]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}

                  {filterMenuOpen && (
                    <div className="absolute left-0 top-full z-50 mt-2 w-64 origin-top-left sm:left-auto sm:right-0 sm:origin-top-right">
                      <ClickSpark>
                        <SpotlightCard className="rounded-2xl border border-white/[0.12] bg-[#0F172A]/95 p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop-blur-md">
                          <div className="relative z-20 px-2.5 pt-1 pb-1.5 text-[10px] font-medium tracking-wider text-white/45 uppercase">
                            Filter wilayah
                          </div>
                          <ul role="listbox" aria-label="Pilih pulau cerita" className="relative z-20 space-y-0.5">
                            {TEMPLATE_FILTERS.map((item) => {
                              const isActive = templateFilter === item.id;
                              const count =
                                item.id === "all"
                                  ? FOLKLORE_STORIES.length
                                  : FOLKLORE_STORIES.filter((s) => s.island === item.id).length;
                              return (
                                <li key={item.id}>
                                  <button
                                    type="button"
                                    role="option"
                                    aria-selected={isActive}
                                    onClick={() => {
                                      setHasChangedFilter(true);
                                      setTemplateFilter(item.id);
                                      setFilterMenuOpen(false);
                                    }}
                                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs transition-colors ${
                                      isActive
                                        ? "bg-[#818CF8] font-semibold text-[#0F172A]"
                                        : "text-white/80 hover:bg-white/[0.07] hover:text-[#F8FAFC]"
                                    }`}
                                  >
                                    <span className="flex items-center gap-2">
                                      <Check
                                        className={`h-3.5 w-3.5 shrink-0 ${
                                          isActive ? "opacity-100" : "opacity-0"
                                        }`}
                                        strokeWidth={2.25}
                                        aria-hidden="true"
                                      />
                                      <span>{item.label}</span>
                                    </span>
                                    <span
                                      className={`font-ui-mono text-[11px] tabular-nums ${
                                        isActive ? "text-[#0F172A]/75" : "text-white/50"
                                      }`}
                                    >
                                      {count}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </SpotlightCard>
                      </ClickSpark>
                    </div>
                  )}
                </div>
              </div>
            </AnimatedContent>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {(templateFilter === "all" && !showAllTemplates
                ? curatedStories.slice(0, 6)
                : curatedStories
              ).map((story, index) => {
                const thumb = FOLKLORE_IMAGES.find(
                  (img) => img.storyId === story.id
                );
                return (
                  <AnimatedContent
                    key={`${templateFilter}-${story.id}`}
                    delayMs={(index % 3) * 100}
                    immediate={hasChangedFilter}
                    className="flex"
                  >
                    <SpotlightCard
                      className="group flex w-full flex-col rounded-2xl border border-white/11 bg-[#141414] transition-colors hover:border-white/25"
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
                  </AnimatedContent>
                );
              })}
            </div>

            <AnimatedContent>
              <div className="flex justify-center pt-2">
                {templateFilter === "all" && curatedStories.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setShowAllTemplates((v) => !v)}
                    className="mr-2 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-xs font-medium text-white/80 transition-colors hover:bg-white/[0.1] hover:text-[#FAFAFA]"
                  >
                    {showAllTemplates
                      ? "Ringkas (6 cerita)"
                      : `Tampilkan semua (${curatedStories.length})`}
                  </button>
                )}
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
          </div>
        </section>

        {/* Section 4 — FAQ 2 Kolom Sticky Interaktif (SpotlightCard + ClickSpark + DecryptedText + AnimatedContent) */}
        <section
          id="tanya-jawab"
          className="scroll-mt-20 border-t border-white/11 py-20 sm:py-24"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr]">
            <AnimatedContent className="space-y-3 lg:sticky lg:top-24 lg:self-start">
              <p className="font-ui-mono text-xs font-medium tracking-wider text-white/60 uppercase">
                <DecryptedText text="Tanya Jawab" />
              </p>
              <h2 className="font-heading text-2xl font-semibold text-[#FAFAFA] sm:text-3xl">
                Pertanyaan umum, terjawab ringkas.
              </h2>
              <p className="text-sm leading-relaxed text-white/60">
                Berjalan penuh di peramban siswa maupun guru tanpa instalasi.
              </p>
            </AnimatedContent>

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
          </div>
        </section>
      </main>

      {/* Footer + CTA Penutup Menyatu (Aurora Merah-Putih berombak mulus di belakang konten) */}
      <footer className="relative overflow-hidden bg-black pt-24 pb-24 sm:pt-28 sm:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
        />
        <div className="relative z-10 px-4 sm:px-6">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
            <AnimatedContent>
              <h2 className="font-heading text-2xl font-semibold text-[#FAFAFA] sm:text-4xl">
                Komik daerah berikutnya siap dibuat.
              </h2>
            </AnimatedContent>
            <AnimatedContent delayMs={100}>
              <p className="max-w-[54ch] text-sm text-white/65">
                Pilih kisah dari peta Nusantara atau langsung masuk ke kanvas studio.
              </p>
            </AnimatedContent>
            <AnimatedContent delayMs={200}>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Magnet>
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
                </Magnet>
                <button
                  type="button"
                  onClick={onSkipToStudio}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-white/[0.06] px-5 text-xs font-medium text-[#FAFAFA] backdrop-blur-xs transition-[background-color,transform] duration-200 hover:scale-[1.02] hover:bg-white/[0.12]"
                >
                  <span>Buka studio</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </AnimatedContent>
            <AnimatedContent delayMs={300}>
              <a
                href="https://github.com/npsatria/Tugas-Lenterav2"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 text-xs font-medium text-white/80 backdrop-blur-xs transition-[background-color,transform] duration-200 hover:scale-[1.02] hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E5E5]"
              >
                <Github className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Lihat repo lentera-studio di GitHub</span>
              </a>
            </AnimatedContent>
          </div>
        </div>

        <Aurora className="pointer-events-none absolute inset-0 z-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-10 bg-gradient-to-b from-black to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-12 bg-gradient-to-t from-black to-transparent"
        />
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
