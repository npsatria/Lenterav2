# Graph Report - lentera-studio  (2026-11-29)

## Corpus Check
- 45 files · ~67,544 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .log 2, (none) 1, .css 1)

## Summary
- 472 nodes · 912 edges · 27 communities (24 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.88)
- Token cost: 154,303 input · 0 output

## Graph Freshness
- Built from commit: `6b5a745c`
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
- StudioDocument Type
- Identitas Visual Produk
- CLAUDE.md Project Guidance
- System Design v2.0
- Entry Next.js
- Konfigurasi ESLint
- Dependencies Runtime
- components.json
- Misi & Metrik LENTERA
- Alur Pengguna Awal
- Skrip NPM
- LayarAwal.tsx
- PanelKiri.tsx
- Deteksi Pengguna Lama
- Konfigurasi PostCSS
- buildPanelsForLayout
- 3. Matriks Penerapan Hukum UX (Jakob's, Hick's, Fitts's Law)

## God Nodes (most connected - your core abstractions)
1. `StudioApp()` - 39 edges
2. `StudioDocument` - 21 edges
3. `WelcomeScreen()` - 19 edges
4. `LeftSidebar()` - 17 edges
5. `getDocPages()` - 16 edges
6. `compilerOptions` - 16 edges
7. `react` - 13 edges
8. `StudioWorkflowShowcase()` - 12 edges
9. `CanvasStage()` - 12 edges
10. `resolveEnv()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `textBox()` --calls--> `bubbleTextPadX()`  [EXTRACTED]
  tests/bentukBalon.test.ts → src/lib/bentukBalon.ts
- `StudioApp()` --indirect_call--> `createInitialHistory()`  [INFERRED]
  src/components/AplikasiStudio.tsx → src/lib/pengelolaState.ts
- `StudioApp()` --indirect_call--> `studioReducer()`  [INFERRED]
  src/components/AplikasiStudio.tsx → src/lib/pengelolaState.ts
- `Preview vs Export WYSIWYG Mismatch` --conceptually_related_to--> `Dual Layer Rendering (CanvasStage DOM and exportCanvas)`  [INFERRED]
  analisis_kode_inti.md → CLAUDE.md
- `Locked Minimal Ink and Warm Paper Palette` --semantically_similar_to--> `Color System Single Source of Truth`  [INFERRED] [semantically similar]
  ux_audit_dan_rencana.md → identitas_produk.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Welcome to Studio to Reader User Journey** — flowchart_welcome_screen, flowchart_story_guide, flowchart_focused_comic_studio, flowchart_spotlight_tour, flowchart_story_reader_mode [EXTRACTED 1.00]
- **LENTERA Visual Identity System** — identitas_produk_logo_system, identitas_produk_color_system, identitas_produk_typography_system, identitas_produk_illustration_standard, identitas_produk_freeform_stickers [EXTRACTED 1.00]

## Communities (27 total, 3 thin omitted)

### Community 0 - "StudioApp"
Cohesion: 0.10
Nodes (33): HomePage(), StudioApp(), enterStudio(), flashStatus(), handleCloseGuide(), handleCompleteTour(), handleConsentChange(), handleImportJson() (+25 more)

### Community 1 - "AplikasiStudio.tsx"
Cohesion: 0.08
Nodes (58): lucide-react, react, CanvasStageProps, extractReadingScript(), SpokenLine, StoryReaderModal(), changePage(), playNarration() (+50 more)

### Community 2 - "ModalAtlasNusantara.tsx"
Cohesion: 0.12
Nodes (20): ACT_LABELS, buildTemplateInfo(), NusantaraAtlasModal(), NusantaraAtlasModalProps, TemplateInfo, FULL_VIEW, NusantaraMap(), NusantaraMapProps (+12 more)

### Community 3 - "eksporKanvas.ts"
Cohesion: 0.12
Nodes (25): handleExport(), buildBubbleSvgMarkup(), SpeechBubbleSvg(), CanvasStage(), handlePointerMove(), DragMode, getStickerDef(), StickerDef (+17 more)

### Community 4 - "Dev Dependencies"
Cohesion: 0.12
Nodes (22): devDependencies, eslint@^9, eslint-config-next@15.5.28, tailwindcss@^4, @tailwindcss/postcss@^4, @types/node@^20, @types/react@^19, @types/react-dom@^19 (+14 more)

### Community 5 - "FlexCarousel.tsx"
Cohesion: 0.09
Nodes (27): BEND_PRESETS, BendPreset, Callbacks, CardEffect, CardFit, CarouselIntro, clamp01(), CurlMode (+19 more)

### Community 6 - "Konfigurasi TypeScript"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 7 - "buat-peta-nusantara.mjs"
Cohesion: 0.12
Nodes (14): d3-geo@^3.1.1, topojson-client@^3.1.0, d3-geo, topojson-client, HEIGHT, indonesia, out, path (+6 more)

### Community 8 - "Analisis Kode Inti"
Cohesion: 0.19
Nodes (14): Uncaught Error in Bubble Export Rendering, DELETE_PAGE Index and ID Collision Bugs, Core Code Analysis (analisis_kode_inti.md), Drag/Resize Undo Baseline Loss Bug, src/lib/exportCanvas.ts Canvas 2D PNG/PDF Pipeline, Cross-file Fix Priority List, layer.locked Not Enforced in Reducer, src/types/studio.ts Type Contract (+6 more)

### Community 9 - "Audit UX & Rencana"
Cohesion: 0.20
Nodes (11): Consent-gated Autosave (lib/onboarding.ts), Stage 1 Focused Comic Studio (Collapsible Panels), 3-step Spotlight Tour, 2D Ink Comic Illustration Standard (timun-3.png), Responsiveness and Accessibility Gaps, Crowded Studio Layout Gap, UX Gap Audit and Final Design Plan, Figma AI Timun Mas-style Illustration Plan (+3 more)

### Community 10 - "StudioDocument Type"
Cohesion: 0.33
Nodes (3): No schemaVersion or Runtime Validation, normalizeDocument, StudioDocument Type

### Community 11 - "Identitas Visual Produk"
Cohesion: 0.18
Nodes (8): Brand Voice (Warm, Concise, Sentence Case), Color System Single Source of Truth, Product Identity and Design Direction, Freeform Ink Comic Sticker Rules, Lentera Gunungan Open-page Logo System, Panel Frame and Export Print Imprint Standard, Typography System (Fraunces, Newsreader, Plus Jakarta Sans, JetBrains Mono), Locked Minimal Ink and Warm Paper Palette

### Community 12 - "CLAUDE.md Project Guidance"
Cohesion: 0.20
Nodes (7): Client-only Next.js App Router Architecture, CLAUDE.md Project Guidance, Font Presets via CSS Variables (typography.ts), New Folklore Story Checklist (folklore.ts, Map Build, Test), Shared Bubble Shape (bubbleShape.ts, buildBubbleSvgMarkup), StudioApp Component, Speech Bubble Variants (speech, thought, shout, narration)

### Community 13 - "System Design v2.0"
Cohesion: 0.33
Nodes (6): Stage 2 Putar Cerita Reader Mode, Code Sync Plan, System Design v2.0, Folklore Catalog Schema (src/data/folklore.ts), StoryReaderModal with Web Speech id-ID, Testing and Verification Flow

### Community 14 - "Entry Next.js"
Cohesion: 0.25
Nodes (4): nextConfig, next@15.5.28, next, metadata

### Community 15 - "Konfigurasi ESLint"
Cohesion: 0.22
Nodes (6): compat, __dirname, eslintConfig, __filename, @eslint/eslintrc@^3, @eslint/eslintrc

### Community 16 - "Dependencies Runtime"
Cohesion: 0.22
Nodes (9): dependencies, jspdf@^3.0.1, lucide-react@^0.511.0, ogl@^1.0.11, react@19.1.0, react-dom@19.1.0, jspdf, ogl (+1 more)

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
Cohesion: 0.07
Nodes (39): ALL_FOLKLORE_DOME_ITEMS, AnimatedContent(), BlurText(), CARD_SWAP_STORIES, CardSwap(), CardSwapStoryItem, ClickSpark(), CountUp() (+31 more)

### Community 22 - "PanelKiri.tsx"
Cohesion: 0.14
Nodes (23): AssetSubTab, BG_SWATCHES, LeftSidebar(), addBubble(), addImageAsset(), addSticker(), addText(), handleFileUpload() (+15 more)

### Community 26 - "3. Matriks Penerapan Hukum UX (Jakob's, Hick's, Fitts's Law)"
Cohesion: 0.20
Nodes (9): 1. Jakob's Law (Kebiasaan Mental Pengguna), 1. Temuan Riset Live (`https://pryzm.design/?ref=saaspo.com`), 2. Hick's Law (Memangkas Waktu Pengambilan Keputusan), 2. Tabel Translasi ke LENTERA Studio (Meja Cetak Nusantara), 3. Fitts's Law (Ukuran Target, Kedekatan, dan Pencegahan Salah Klik), 3. Matriks Penerapan Hukum UX (Jakob's, Hick's, Fitts's Law), A. Halaman Utama (`/`), B. Workspace (`/studio`, `/lab`, `/flow`, `/gallery`) (+1 more)

## Knowledge Gaps
- **21 isolated node(s):** `Font Presets via CSS Variables (typography.ts)`, `Brand Voice (Warm, Concise, Sentence Case)`, `Panel Frame and Export Print Imprint Standard`, `New Folklore Story Checklist (folklore.ts, Map Build, Test)`, `StudioApp Component` (+16 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 174 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `AplikasiStudio.tsx` to `ModalAtlasNusantara.tsx`, `eksporKanvas.ts`, `Dev Dependencies`, `FlexCarousel.tsx`, `Dependencies Runtime`, `LayarAwal.tsx`, `PanelKiri.tsx`?**
  _High betweenness centrality (0.148) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `StudioApp()` (e.g. with `onKeyDown()` and `createInitialHistory()`) actually correct?**
  _`StudioApp()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Font Presets via CSS Variables (typography.ts)`, `Brand Voice (Warm, Concise, Sentence Case)`, `Panel Frame and Export Print Imprint Standard` to the rest of the system?**
  _21 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `StudioApp` be split into smaller, more focused modules?**
  _Cohesion score 0.09639953542392567 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `AplikasiStudio.tsx` to `ModalAtlasNusantara.tsx`, `Dev Dependencies`, `Dependencies Runtime`, `LayarAwal.tsx`, `PanelKiri.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `AplikasiStudio.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07806841046277666 - nodes in this community are weakly interconnected._
- **Why does `StudioApp()` connect `StudioApp` to `AplikasiStudio.tsx`, `ModalAtlasNusantara.tsx`, `eksporKanvas.ts`, `LayarAwal.tsx`, `PanelKiri.tsx`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._