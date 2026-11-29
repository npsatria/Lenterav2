# Graph Report - lentera-studio  (2026-11-28)

## Corpus Check
- 45 files · ~62,462 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .log 2, (none) 1, .css 1)

## Summary
- 447 nodes · 856 edges · 28 communities (25 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.88)
- Token cost: 154,303 input · 0 output

## Graph Freshness
- Built from commit: `26934e04`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- StudioApp
- AplikasiStudio.tsx
- ModalAtlasNusantara.tsx
- eksporKanvas.ts
- Dev Dependencies
- FlexCarousel.tsx
- Konfigurasi TypeScript
- buat-peta-nusantara.mjs
- Analisis Kode Inti
- Audit UX & Rencana
- Dual Layer Rendering (CanvasStage DOM and exportCanvas)
- Identitas Visual Produk
- Rancangan Sistem
- Celah & Prioritas Perbaikan
- Entry Next.js
- Konfigurasi ESLint
- Dependencies Runtime
- components.json
- Misi & Metrik LENTERA
- Alur Pengguna Awal
- Skrip NPM
- LayarAwal.tsx
- LeftSidebar
- Deteksi Pengguna Lama
- Konfigurasi PostCSS
- buildPanelsForLayout
- 3. Matriks Penerapan Hukum UX (Jakob's, Hick's, Fitts's Law)
- StoryReaderModal

## God Nodes (most connected - your core abstractions)
1. `StudioApp()` - 39 edges
2. `StudioDocument` - 21 edges
3. `WelcomeScreen()` - 18 edges
4. `getDocPages()` - 16 edges
5. `compilerOptions` - 16 edges
6. `react` - 13 edges
7. `CanvasStage()` - 12 edges
8. `studioReducer()` - 11 edges
9. `LeftSidebar()` - 11 edges
10. `Product Identity and Design Direction` - 11 edges

## Surprising Connections (you probably didn't know these)
- `textBox()` --calls--> `bubbleTextPadX()`  [EXTRACTED]
  tests/bentukBalon.test.ts → src/lib/bentukBalon.ts
- `Preview vs Export WYSIWYG Mismatch` --conceptually_related_to--> `Dual Layer Rendering (CanvasStage DOM and exportCanvas)`  [INFERRED]
  analisis_kode_inti.md → CLAUDE.md
- `Locked Minimal Ink and Warm Paper Palette` --semantically_similar_to--> `Color System Single Source of Truth`  [INFERRED] [semantically similar]
  ux_audit_dan_rencana.md → identitas_produk.md
- `Meja Cetak Nusantara Visual Persona` --semantically_similar_to--> `Anti-AI-Slop Visual Design System`  [INFERRED] [semantically similar]
  identitas_produk.md → system_Design.md
- `CLAUDE.md Project Guidance` --references--> `Guided User Flow`  [EXTRACTED]
  CLAUDE.md → flowchart.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Welcome to Studio to Reader User Journey** — flowchart_welcome_screen, flowchart_story_guide, flowchart_focused_comic_studio, flowchart_spotlight_tour, flowchart_story_reader_mode [EXTRACTED 1.00]
- **LENTERA Visual Identity System** — identitas_produk_logo_system, identitas_produk_color_system, identitas_produk_typography_system, identitas_produk_illustration_standard, identitas_produk_freeform_stickers [EXTRACTED 1.00]

## Communities (28 total, 3 thin omitted)

### Community 0 - "StudioApp"
Cohesion: 0.09
Nodes (44): HomePage(), StudioApp(), enterStudio(), flashStatus(), handleCloseGuide(), handleCompleteTour(), handleConsentChange(), handleExport() (+36 more)

### Community 1 - "AplikasiStudio.tsx"
Cohesion: 0.08
Nodes (47): lucide-react, SpokenLine, StoryReaderModalProps, RplShowcaseModalProps, GuideTab, StudioGuideAssistantProps, TOUR_STEPS, RightInspector() (+39 more)

### Community 2 - "ModalAtlasNusantara.tsx"
Cohesion: 0.12
Nodes (21): ACT_LABELS, buildTemplateInfo(), NusantaraAtlasModal(), NusantaraAtlasModalProps, TemplateInfo, FULL_VIEW, NusantaraMap(), NusantaraMapProps (+13 more)

### Community 3 - "eksporKanvas.ts"
Cohesion: 0.13
Nodes (23): buildBubbleSvgMarkup(), SpeechBubbleSvg(), CanvasStage(), handlePointerMove(), CanvasStageProps, DragMode, getStickerDef(), StickerDef (+15 more)

### Community 4 - "Dev Dependencies"
Cohesion: 0.12
Nodes (22): devDependencies, eslint@^9, eslint-config-next@15.5.28, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^20, @types/react@^19, @types/react-dom@^19 (+14 more)

### Community 5 - "FlexCarousel.tsx"
Cohesion: 0.10
Nodes (26): BEND_PRESETS, BendPreset, Callbacks, CardEffect, CardFit, CarouselIntro, clamp01(), CurlMode (+18 more)

### Community 6 - "Konfigurasi TypeScript"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 7 - "buat-peta-nusantara.mjs"
Cohesion: 0.12
Nodes (14): d3-geo@^3.1.1, topojson-client@^3.1.0, d3-geo, topojson-client, HEIGHT, indonesia, out, path (+6 more)

### Community 8 - "Analisis Kode Inti"
Cohesion: 0.21
Nodes (12): Uncaught Error in Bubble Export Rendering, DELETE_PAGE Index and ID Collision Bugs, Core Code Analysis (analisis_kode_inti.md), src/lib/exportCanvas.ts Canvas 2D PNG/PDF Pipeline, layer.locked Not Enforced in Reducer, No schemaVersion or Runtime Validation, normalizeDocument, src/types/studio.ts Type Contract (+4 more)

### Community 9 - "Audit UX & Rencana"
Cohesion: 0.17
Nodes (13): Consent-gated Autosave (lib/onboarding.ts), Stage 1 Focused Comic Studio (Collapsible Panels), 3-step Spotlight Tour, Stage 2 Putar Cerita Reader Mode, 2D Ink Comic Illustration Standard (timun-3.png), StoryReaderModal with Web Speech id-ID, Responsiveness and Accessibility Gaps, Crowded Studio Layout Gap (+5 more)

### Community 10 - "Dual Layer Rendering (CanvasStage DOM and exportCanvas)"
Cohesion: 0.50
Nodes (3): Font Presets via CSS Variables (typography.ts), Shared Bubble Shape (bubbleShape.ts, buildBubbleSvgMarkup), Speech Bubble Variants (speech, thought, shout, narration)

### Community 11 - "Identitas Visual Produk"
Cohesion: 0.24
Nodes (7): Brand Voice (Warm, Concise, Sentence Case), Color System Single Source of Truth, Product Identity and Design Direction, Freeform Ink Comic Sticker Rules, Lentera Gunungan Open-page Logo System, Panel Frame and Export Print Imprint Standard, Locked Minimal Ink and Warm Paper Palette

### Community 12 - "Rancangan Sistem"
Cohesion: 0.17
Nodes (8): Client-only Next.js App Router Architecture, CLAUDE.md Project Guidance, New Folklore Story Checklist (folklore.ts, Map Build, Test), StudioApp Component, Code Sync Plan, System Design v2.0, Folklore Catalog Schema (src/data/folklore.ts), Testing and Verification Flow

### Community 13 - "Celah & Prioritas Perbaikan"
Cohesion: 0.25
Nodes (6): Drag/Resize Undo Baseline Loss Bug, Cross-file Fix Priority List, SVG/XSS Injection Risk from Imported JSON Colors, Preview vs Export WYSIWYG Mismatch, Typography System (Fraunces, Newsreader, Plus Jakarta Sans, JetBrains Mono), Lint, Text Undo and Stale Cache Gaps

### Community 14 - "Entry Next.js"
Cohesion: 0.25
Nodes (4): nextConfig, next@15.5.28, next, metadata

### Community 15 - "Konfigurasi ESLint"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 16 - "Dependencies Runtime"
Cohesion: 0.20
Nodes (10): dependencies, jspdf@^3.0.1, lucide-react@^0.511.0, ogl@^1.0.11, react@19.1.0, react-dom@19.1.0, jspdf, ogl (+2 more)

### Community 17 - "components.json"
Cohesion: 0.11
Nodes (18): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+10 more)

### Community 18 - "Misi & Metrik LENTERA"
Cohesion: 0.33
Nodes (6): computeStudioMetrics, evaluateLenteraMissions, Numerasi Safe Margin Checks Active Page Only, LENTERA Pillars (Literasi, Numerasi, Terampil Berkarya), LENTERA Studio, LENTERA 4-Pillar Mission Engine

### Community 19 - "Alur Pengguna Awal"
Cohesion: 0.33
Nodes (4): Atlas Nusantara, Rare Nusantara Story Catalog, Regional Story Wizard, Guided User Flow

### Community 20 - "Skrip NPM"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

### Community 21 - "LayarAwal.tsx"
Cohesion: 0.09
Nodes (27): FlexCarouselItem, AnimatedContent(), BlurText(), ClickSpark(), DecryptedText(), easeInOutCubic(), FAQ_ITEMS, LightRays() (+19 more)

### Community 22 - "LeftSidebar"
Cohesion: 0.36
Nodes (8): LeftSidebar(), addBubble(), addImageAsset(), addSticker(), addText(), handleFileUpload(), uid(), PanelLayoutThumbnail()

### Community 26 - "3. Matriks Penerapan Hukum UX (Jakob's, Hick's, Fitts's Law)"
Cohesion: 0.20
Nodes (9): 1. Jakob's Law (Kebiasaan Mental Pengguna), 1. Temuan Riset Live (`https://pryzm.design/?ref=saaspo.com`), 2. Hick's Law (Memangkas Waktu Pengambilan Keputusan), 2. Tabel Translasi ke LENTERA Studio (Meja Cetak Nusantara), 3. Fitts's Law (Ukuran Target, Kedekatan, dan Pencegahan Salah Klik), 3. Matriks Penerapan Hukum UX (Jakob's, Hick's, Fitts's Law), A. Halaman Utama (`/`), B. Workspace (`/studio`, `/lab`, `/flow`, `/gallery`) (+1 more)

### Community 27 - "StoryReaderModal"
Cohesion: 0.60
Nodes (5): extractReadingScript(), StoryReaderModal(), changePage(), playNarration(), stopSpeech()

## Knowledge Gaps
- **21 isolated node(s):** `Font Presets via CSS Variables (typography.ts)`, `Brand Voice (Warm, Concise, Sentence Case)`, `Panel Frame and Export Print Imprint Standard`, `New Folklore Story Checklist (folklore.ts, Map Build, Test)`, `StudioApp Component` (+16 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 162 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Dependencies Runtime` to `StudioApp`, `AplikasiStudio.tsx`, `ModalAtlasNusantara.tsx`, `eksporKanvas.ts`, `Dev Dependencies`, `FlexCarousel.tsx`, `LayarAwal.tsx`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `StudioApp()` (e.g. with `onKeyDown()` and `createInitialHistory()`) actually correct?**
  _`StudioApp()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Font Presets via CSS Variables (typography.ts)`, `Brand Voice (Warm, Concise, Sentence Case)`, `Panel Frame and Export Print Imprint Standard` to the rest of the system?**
  _21 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `StudioApp` be split into smaller, more focused modules?**
  _Cohesion score 0.09025974025974026 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `AplikasiStudio.tsx` to `StudioApp`, `ModalAtlasNusantara.tsx`, `Dev Dependencies`, `Dependencies Runtime`, `LayarAwal.tsx`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `AplikasiStudio.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07740112994350283 - nodes in this community are weakly interconnected._
- **Why does `StudioApp()` connect `StudioApp` to `AplikasiStudio.tsx`, `ModalAtlasNusantara.tsx`, `eksporKanvas.ts`, `LayarAwal.tsx`, `LeftSidebar`, `StoryReaderModal`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._