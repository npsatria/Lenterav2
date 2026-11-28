"use client";

import React, { useEffect, useRef, useState } from "react";
import type { FolkloreStory, NusantaraIsland } from "../data/ceritaRakyat";
import {
  NUSANTARA_MAP_SIZE,
  NUSANTARA_REGIONS,
  STORY_PINS,
} from "../data/dataPetaNusantara";

type ViewBox = [number, number, number, number];

const FULL_VIEW: ViewBox = [0, 0, NUSANTARA_MAP_SIZE.width, NUSANTARA_MAP_SIZE.height];

export const REGION_LABELS: Record<NusantaraIsland, string> = {
  sumatera: "Sumatera",
  "jawa-bali": "Jawa & Bali",
  "nusa-tenggara": "Nusa Tenggara",
  kalimantan: "Kalimantan",
  sulawesi: "Sulawesi",
  "maluku-papua": "Maluku & Papua",
};

const REGION_IDS = Object.keys(REGION_LABELS) as NusantaraIsland[];

// Zoom box around a region, padded and widened to keep the map's aspect ratio.
function regionView(id: NusantaraIsland): ViewBox {
  const [x, y, w, h] = NUSANTARA_REGIONS[id].bbox;
  const aspect = NUSANTARA_MAP_SIZE.width / NUSANTARA_MAP_SIZE.height;
  let vw = w + 80;
  let vh = h + 80;
  if (vw / vh > aspect) vh = vw / aspect;
  else vw = vh * aspect;
  return [x + w / 2 - vw / 2, y + h / 2 - vh / 2, vw, vh];
}

function useAnimatedViewBox(target: ViewBox): ViewBox {
  const [view, setView] = useState<ViewBox>(target);
  const fromRef = useRef<ViewBox>(target);

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = fromRef.current;
    if (reduce) {
      fromRef.current = target;
      setView(target);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 420);
      const e = 1 - Math.pow(1 - t, 3);
      const next = from.map((v, i) => v + (target[i] - v) * e) as ViewBox;
      fromRef.current = next;
      setView(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target.join(",")]);

  return view;
}

interface NusantaraMapProps {
  stories: FolkloreStory[];
  covers: Record<string, string | undefined>;
  activeRegion: NusantaraIsland | "all";
  selectedStoryId: string;
  onSelectRegion: (region: NusantaraIsland | "all") => void;
  onSelectStory: (storyId: string) => void;
}

export function NusantaraMap({
  stories,
  covers,
  activeRegion,
  selectedStoryId,
  onSelectRegion,
  onSelectStory,
}: NusantaraMapProps) {
  const [hoverRegion, setHoverRegion] = useState<NusantaraIsland | null>(null);
  const [hoverStory, setHoverStory] = useState<string | null>(null);
  const view = useAnimatedViewBox(
    activeRegion === "all" ? FULL_VIEW : regionView(activeRegion)
  );
  const [vx, vy, vw, vh] = view;
  const k = vw / NUSANTARA_MAP_SIZE.width; // keeps pins and labels the same size while zoomed

  const cardStory = stories.find((s) => s.id === hoverStory);
  const cardPin = cardStory ? STORY_PINS[cardStory.id] : undefined;

  return (
    <div className="relative">
      <svg
        viewBox={view.join(" ")}
        className="block h-auto w-full rounded-sm border-2 border-[#171717] bg-[#D9E7EC]"
        role="group"
        aria-label="Peta Nusantara. Pilih wilayah atau titik cerita."
      >
        <defs>
          <pattern id="sea-dots" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#B9CFD7" />
          </pattern>
        </defs>
        <rect x={vx} y={vy} width={vw} height={vh} fill="url(#sea-dots)" pointerEvents="none" />

        {REGION_IDS.map((id) => {
          const active = activeRegion === id;
          const dimmed = activeRegion !== "all" && !active;
          const count = stories.filter((s) => s.island === id).length;
          const label = `${REGION_LABELS[id]}, ${count} cerita`;
          return (
            <path
              key={id}
              d={NUSANTARA_REGIONS[id].d}
              role="button"
              tabIndex={0}
              aria-label={label}
              aria-pressed={active}
              onClick={() => onSelectRegion(active ? "all" : id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectRegion(active ? "all" : id);
                }
              }}
              onMouseEnter={() => setHoverRegion(id)}
              onMouseLeave={() => setHoverRegion(null)}
              fill={active ? "#E8D9B5" : hoverRegion === id ? "#EFE4CC" : "#FAF8F4"}
              opacity={dimmed ? 0.55 : 1}
              stroke="#171717"
              strokeWidth={1.4}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="cursor-pointer outline-none transition-[fill,opacity] focus-visible:fill-[#E8D9B5]"
            >
              <title>{label}</title>
            </path>
          );
        })}

        {REGION_IDS.map((id) => {
          if (activeRegion !== "all" && activeRegion !== id) return null;
          const [x, y, w] = NUSANTARA_REGIONS[id].bbox;
          return (
            <text
              key={`label-${id}`}
              x={x + w / 2}
              y={Math.max(y - 8 * k, vy + 16 * k)}
              textAnchor="middle"
              fontSize={13 * k}
              fontWeight={700}
              fill="#171717"
              stroke="#D9E7EC"
              strokeWidth={4 * k}
              paintOrder="stroke"
              pointerEvents="none"
            >
              {REGION_LABELS[id]}
            </text>
          );
        })}

        {stories.map((story) => {
          const pin = STORY_PINS[story.id];
          if (!pin) return null;
          const selected = story.id === selectedStoryId;
          const color = story.rarity === "langka" ? "#B83B24" : "#1B4D3E";
          return (
            <g
              key={story.id}
              transform={`translate(${pin[0]} ${pin[1]})`}
              role="button"
              tabIndex={0}
              aria-label={`${story.title}, ${story.region}`}
              aria-pressed={selected}
              onClick={() => onSelectStory(story.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectStory(story.id);
                }
              }}
              onMouseEnter={() => setHoverStory(story.id)}
              onMouseLeave={() => setHoverStory(null)}
              onFocus={() => setHoverStory(story.id)}
              onBlur={() => setHoverStory(null)}
              className="cursor-pointer outline-none"
            >
              {selected && (
                <circle r={13 * k} fill="none" stroke="#171717" strokeWidth={2 * k} strokeDasharray={`${3 * k} ${2 * k}`} />
              )}
              <circle
                r={(selected ? 8 : 6.5) * k}
                fill={color}
                stroke="#171717"
                strokeWidth={2 * k}
              />
              <circle r={2.2 * k} fill="#FAF8F4" />
            </g>
          );
        })}
      </svg>

      {cardStory && cardPin && (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-10 w-44 overflow-hidden rounded-sm border-2 border-[#171717] bg-[#FFFDF8] shadow-[3px_3px_0px_#171717]"
          style={{
            left: `${((cardPin[0] - vx) / vw) * 100}%`,
            top: `${((cardPin[1] - vy) / vh) * 100}%`,
            transform: `translate(-50%, ${cardPin[1] - vy > vh / 2 ? "calc(-100% - 14px)" : "14px"})`,
          }}
        >
          {covers[cardStory.id] && (
            <img
              src={covers[cardStory.id]}
              alt=""
              className="aspect-video w-full border-b-2 border-[#171717] object-cover"
            />
          )}
          <div className="px-2 py-1.5">
            <p className="font-display text-xs font-bold leading-tight text-[#171717]">
              {cardStory.title}
            </p>
            <p className="text-[10px] text-[#5C574F]">{cardStory.region}</p>
          </div>
        </div>
      )}
    </div>
  );
}
