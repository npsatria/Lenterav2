# Analisis Kode Inti — LENTERA Studio

Dokumen ini merangkum detail fungsi, tipe data, arsitektur, kelebihan, serta celah/kekurangan pada empat berkas inti (*core layer*) **LENTERA Studio**:

1. [`src/types/studio.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/types/studio.ts) — Kontrak tipe data dan skema dokumen/layer.
2. [`src/lib/geometry.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/lib/geometry.ts) — Geometri kanvas, tata letak panel, metrik numerasi, dan evaluator misi LENTERA.
3. [`src/lib/studioReducer.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/lib/studioReducer.ts) — Manajemen state dokumen imutabel dan riwayat *Undo/Redo*.
4. [`src/lib/exportCanvas.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/lib/exportCanvas.ts) — Pipeline rendering Canvas 2D dan ekspor PNG/PDF.

---

## Ringkasan Arsitektur & Ketergantungan

Keempat berkas ini membentuk fondasi *client-side* LENTERA Studio yang memisahkan kontrak tipe, kalkulasi murni, mutasi state terkelola, dan rendering ekspor:

```mermaid
flowchart LR
    T["src/types/studio.ts\n(Kontrak Tipe & Model Data)"] --> G["src/lib/geometry.ts\n(Preset, Panel, Metrik, Misi)"]
    T --> R["src/lib/studioReducer.ts\n(State & Riwayat Undo/Redo)"]
    T --> E["src/lib/exportCanvas.ts\n(Rendering Canvas 2D & Ekspor)"]
    G --> R
    G --> E
```

---

## 1. `src/types/studio.ts` (Model Data & Kontrak Tipe — 150 baris)

Berkas ini hanya berisi definisi *type alias* dan *interface* TypeScript murni tanpa kode *runtime*.

### Detail Tipe & Interface

| Simbol | Baris | Jenis | Fungsi / Peran |
| :--- | :---: | :--- | :--- |
| `PagePresetId` | L1–L5 | Union type | Pilihan ukuran kanvas: `"a4-portrait"`, `"a4-landscape"`, `"comic-strip"`, `"square-post"`. |
| `PanelLayoutId` | L7–L13 | Union type | 6 template tata letak panel: `"single-poster"`, `"grid-2x2"`, `"strip-3"`, `"comic-4"`, `"asymmetric-5"`, `"manga-6"`. |
| `BubbleStyle` | L15 | Union type | Gaya balon komik: `"speech"`, `"thought"`, `"shout"`, `"narration"`. |
| `TailDirection` | L16 | Union type | Arah ekor balon: `"bl"`, `"br"`, `"tl"`, `"tr"`, `"none"`. |
| `TextFontFamily` | L17 | Union type | Pilihan keluarga fon teks: `"display"`, `"sans"`, `"mono"`. |
| `PagePreset` | L19–L27 | Interface | Spesifikasi halaman fisik & piksel (`id`, `label`, `width`, `height`, `mmWidth`, `mmHeight`, `ratioLabel`). |
| `PanelSlot` | L29–L40 | Interface | Geometri dan gaya visual satu slot panel (`id`, `label`, `x`, `y`, `w`, `h`, `bgColor`, `borderColor`, `borderWidth`, `radius`). |
| `LayerBase` | L42–L54 | Interface | Properti dasar semua layer (`id`, `name`, `x`, `y`, `w`, `h`, `rotation`, `opacity`, `visible`, `locked`, `zIndex`). |
| `ImageLayer` | L56–L61 | Interface | Varian layer gambar (`type: "image"`, `src`, `fit: "cover" \| "contain"`, `caption?`). |
| `StickerLayer` | L63–L68 | Interface | Varian layer stiker SVG (`type: "sticker"`, `stickerId`, `primaryColor`, `accentColor`). |
| `BubbleLayer` | L70–L79 | Interface | Varian layer balon dialog (`type: "bubble"`, `bubbleStyle`, `tailDir`, `text`, `fontSize`, `textColor`, `fillColor`, `strokeColor`). |
| `TextLayer` | L81–L91 | Interface | Varian layer teks/narasi (`type: "text"`, `text`, `fontFamily`, `fontSize`, `fontWeight: 400 \| 700 \| 800`, `color`, `bgColor`, `align`, `uppercase`). |
| `StudioLayer` | L93 | Discriminated union | Gabungan `ImageLayer \| StickerLayer \| BubbleLayer \| TextLayer` dengan diskriminator `type`. |
| `NewStudioLayer` | L95–L99 | Distributive union | Bentuk layer baru sebelum diberi `zIndex`, memakai `Omit<..., "zIndex">` per varian agar *type narrowing* tetap utuh. |
| `StudioPage` | L101–L108 | Interface | Struktur satu halaman komik (`id`, `title`, `layoutId`, `background`, `panels`, `layers`). |
| `StudioDocument` | L110–L131 | Interface | Model dokumen utama: metadata cerita (`title`, `subtitle`, `author`, `storyId`, `oralSource?`), konfigurasi kanvas & grid (`presetId`, `width`, `height`, `gridSize`, `snapToGrid`, `showGrid`, `showSafeMargin`, `safeMargin`, `gutter`), properti aktif root (`layoutId`, `background`, `panels`, `layers`), serta dukungan multi-halaman (`activePageIndex?`, `pages?`). |
| `StudioMetrics` | L133–L142 | Interface | Output metrik numerasi kanvas (`ratioLabel`, `panelAreaPct`, `whitespacePct`, `layerCount`, `visibleLayerCount`, `wordCount`, `safeMarginViolations`, `effectiveDpiAt2x`). |
| `LenteraMissionStatus` | L144–L150 | Interface | Status evaluasi 4 pilar LENTERA (`id`, `pillar`, `label`, `detail`, `done`). |

### Kelebihan

- **Discriminated Union yang Rapi**: `StudioLayer` menggunakan literal `type` yang mempermudah *exhaustiveness checking* dan *type narrowing* saat rendering maupun pembaruan layer.
- **Distributive `Omit` pada `NewStudioLayer`**: Penulisan `Omit<ImageLayer, "zIndex"> | ...` per anggota union menghindari jebakan umum TypeScript (`Omit<StudioLayer, "zIndex">` yang meruntuhkan discriminated union).
- **Zero Runtime Overhead**: Seluruh definisi hanya tipe statis sehingga tidak menambah ukuran *bundle* produksi.
- **Pemisahan Domain Jelas**: Batas antara geometri (`PagePreset`, `PanelSlot`), konten layer (`StudioLayer`), dokumen (`StudioDocument`), dan evaluasi (`StudioMetrics`, `LenteraMissionStatus`) sangat mudah dibaca.

### Celah / Kekurangan

1. ***Dual Source of Truth* pada `StudioDocument`**: Properti halaman aktif (`layoutId`, `background`, `panels`, `layers` di root L117, L120, L127–L128) disimpan paralel bersama `pages?: StudioPage[]` (L130). Jika kode di luar reducer memodifikasi salah satunya tanpa memanggil `normalizeDocument`, data root dan `pages[activePageIndex]` akan *desync*.
2. **Tidak Ada `schemaVersion` & Validasi Skema Runtime**: Dokumen diserialisasi ke `localStorage` dan diimpor dari file `.json` eksternal (di [`StudioApp.tsx`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/StudioApp.tsx#L64-L76)), tetapi kontrak ini tidak menyertakan versi skema maupun validator runtime (seperti Zod) untuk menolak struktur korup atau migrasi antarversi.
3. **Tipe String Terlalu Longgar (Risiko Injeksi SVG/XSS)**: Properti warna (`bgColor`, `borderColor`, `primaryColor`, `accentColor`, `fillColor`, `strokeColor`, `textColor`, `color`), `stickerId`, dan `ImageLayer.src` bertipe `string` bebas. Pada praktik kode saat ini, `primaryColor`/`accentColor` dan `fillColor`/`strokeColor` diinterpolasi mentah ke template string SVG ([`src/data/stickers.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/data/stickers.ts#L17-L28), [`src/components/SpeechBubbleSvg.tsx`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/SpeechBubbleSvg.tsx#L20-L105)) lalu dirender via `dangerouslySetInnerHTML` di [`CanvasStage.tsx`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/CanvasStage.tsx#L266-L270). File JSON yang dimodifikasi dapat menyisipkan payload SVG/XSS melalui field warna tersebut.
4. **Properti Yatim `ImageLayer.caption`**: Field `caption?: string` (L60) didefinisikan pada tipe, namun tidak pernah dirender di [`CanvasStage.tsx`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/CanvasStage.tsx#L252-L261) maupun [`exportCanvas.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/lib/exportCanvas.ts#L106-L113).
5. **Keterbatasan Ekspresivitas Editor & Batas Nilai**: Belum tersedia properti untuk *flip* horizontal/vertikal, *clipping/masking* layer ke dalam `PanelSlot`, *grouping*, *border-radius* pada `ImageLayer`, maupun pilihan `fontFamily`/`align` pada `BubbleLayer`. Rentang angka valid (mis. `opacity` `0..1`, `w/h > 0`) juga belum didokumentasikan secara eksplisit.

---

## 2. `src/lib/geometry.ts` (Geometri Kanvas, Tata Letak Panel, Metrik & Misi — 293 baris)

Berkas ini berfungsi sebagai mesin kalkulasi murni (*pure computation*) untuk preset ukuran, perhitungan koordinat panel, kompatibilitas halaman, metrik kanvas, dan evaluasi 4 pilar LENTERA.

### Detail Konstanta & Fungsi

| Simbol | Baris | Parameter / Nilai | Fungsi / Perilaku |
| :--- | :---: | :--- | :--- |
| `PAGE_PRESETS` | L12–L49 | `Record<PagePresetId, PagePreset>` | Kamus 4 ukuran kanvas standar (A4 Portrait `794×1123`, A4 Landscape `1123×794`, Strip Komik `1280×720`, Persegi `1080×1080`) lengkap dengan ukuran milimeter dan label rasio. |
| `PANEL_LAYOUT_META` | L51–L58 | Array metadata (6 item) | Daftar label UI dan jumlah panel untuk tiap `PanelLayoutId`. |
| `snapValue` | L60–L63 | `(value, gridSize, enabled)` | Membulatkan nilai ke kelipatan `gridSize` terdekat bila `enabled && gridSize > 1`; jika tidak, hanya `Math.round(value)`. |
| `clamp` | L65–L67 | `(value, min, max)` | Membatasi `value` di antara `min` dan `max` menggunakan `Math.max(min, Math.min(max, value))`. |
| `makePanel` *(internal)* | L69–L88 | `(index, x, y, w, h)` | Membuat objek `PanelSlot` dengan nilai koordinat/dimensi dibulatkan (`Math.round`) serta gaya default (`#FFFDF8`, border `#1C1917` 3px, radius 6px). |
| `buildPanelsForLayout` | L90–L177 | `(layoutId, pageW, pageH, safeMargin=40, gutter=14, headerHeight=104)` | Menghitung posisi & dimensi panel untuk keenam layout di dalam area tersedia (`availW`, `availH`). Layout `strip-3` otomatis membagi kolom jika `pageW > pageH` atau baris jika tidak; fallback akhir menghasilkan grid `manga-6` (2×3). |
| `getDocPages` | L179–L193 | `(doc: StudioDocument)` | Mengembalikan `doc.pages` jika berisi array tidak kosong; bila tidak ada (dokumen versi lama), membungkus properti root menjadi satu `StudioPage` (`"page-1"`). |
| `computeStudioMetrics` | L195–L232 | `(doc: StudioDocument)` | Menghitung `panelAreaPct`, `whitespacePct`, jumlah layer total vs terlihat, `wordCount` dari layer `text`/`bubble`, jumlah pelanggaran *safe margin* (dengan toleransi `2px`), dan `effectiveDpiAt2x`. |
| `evaluateLenteraMissions` | L234–L293 | `(doc: StudioDocument)` | Mengevaluasi 4 misi LENTERA (`visual`, `literasi`, `numerasi`, `berkarya`) berdasarkan jumlah halaman, layer visual terlihat lintas halaman, total kata lintas halaman, keberadaan digit angka, stiker, variasi gaya balon, dan `safeMarginViolations`. |

### Kelebihan

- **Pure & Deterministik**: Seluruh fungsi tidak bergantung pada DOM atau state global, sehingga mudah diuji secara unit (*unit test*) dan aman dipanggil di `useMemo`.
- **Adaptif Orientasi**: Layout `strip-3` (L107–L123) menyesuaikan susunan horizontal vs vertikal berdasarkan rasio halaman (`pageW > pageH`).
- **Kompatibilitas Mundur**: `getDocPages` (L179–L193) menjaga proyek JSON halaman tunggal generasi lama tetap berjalan mulus tanpa migrasi manual.
- **Kalkulasi Cetak Nyata**: `effectiveDpiAt2x` (L220) menghitung kerapatan piksel aktual terhadap ukuran fisik milimeter (`(doc.width * 2) / preset.mmWidth * 25.4`).

### Celah / Kekurangan

1. **Misi Numerasi Hanya Memeriksa *Safe Margin* Halaman Aktif**: Di `evaluateLenteraMissions` (L239, L279–L283), `metrics = computeStudioMetrics(doc)` hanya mengecek `doc.layers` (halaman aktif), sedangkan metrik lain (`visualAssetsCount`, `totalWordsAllPages`, `hasNumericFact`, `hasSticker`, `bubbleStyles`) dihitung dari `pages.flatMap(...)` lintas semua halaman. Akibatnya, layer yang keluar margin di halaman 1 akan lolos begitu pengguna pindah ke halaman 2.
2. **Deteksi `safeMarginViolations` Mengabaikan Rotasi**: Pengecekan pada L211–L217 hanya memakai kotak awal `(x, y, w, h)` tanpa menghitung *bounding box* setelah `layer.rotation`. Layer yang diputar 45° dapat menembus batas aman namun tetap dilaporkan `0` pelanggaran.
3. **Inkonsistensi Perhitungan `wordCount`**: `computeStudioMetrics` (L202–L208) menjumlahkan kata dari **semua** `doc.layers` termasuk layer tersembunyi (`visible: false`), sementara `evaluateLenteraMissions` (L238, L244–L249) memfilter `visible` terlebih dahulu.
4. ***False Positive* Deteksi Fakta Numerasi**: Regex `/\d/` (L250–L252) langsung menandai syarat fakta angka terpenuhi jika ada digit apa pun di teks terlihat — termasuk judul otomatis `"— Babak 2"` yang dibuat oleh aksi `ADD_PAGE` di `studioReducer.ts`.
5. ***Edge Case* Geometri pada `buildPanelsForLayout`**:
   - `availW = Math.max(200, pageW - safeMargin * 2)` dan `availH = Math.max(200, pageH - top - safeMargin - 44)` (L100–L101) memaksa minimal `200px` meskipun `safeMargin` sangat besar, sehingga panel bisa keluar batas kanan/bawah kanvas.
   - Nilai `gutter` yang besar dapat menghasilkan lebar/tinggi panel negatif atau `<= 0` (mis. `colW`, `rowH`, `r3H`, `botH`).
   - Pembulatan `Math.round` per panel di `makePanel` memicu selisih akumulatif (*rounding drift*) 1–2 px pada tepi kanan/bawah antar baris/kolom.
   - *Magic numbers* `headerHeight = 104` (L96) dan pengurangan footer `- 44` (L101) tidak sinkron dengan tinggi header default halaman 2+ yang hanya `44px` (`h: 44` di `studioReducer.ts` L276).
6. **Tidak Ada Fallback pada `PAGE_PRESETS[doc.presetId]`**: Pada L219–L220, jika file JSON impor membawa `presetId` yang tidak dikenal/rusak, akses `preset.mmWidth` dan `preset.ratioLabel` akan melempar `TypeError`.
7. **Ketidakakuratan Minor**: `panelAreaPct` (L197–L198) menjumlahkan `p.w * p.h` tanpa menghitung potensi tumpang-tindih (*overlap*), dan `clamp(value, min, max)` (L65–L67) tidak menjaga kondisi apabila `min > max`.

---

## 3. `src/lib/studioReducer.ts` (Manajemen State & Riwayat Undo/Redo — 405 baris)

Berkas ini mengimplementasikan mesin state utama berbasis `useReducer` dengan arsitektur *history stack* (`past`, `present`, `future`).

### Detail Tipe, Helper & Aksi Reducer

| Bagian | Baris | Detail |
| :--- | :---: | :--- |
| `HistoryState` & `CustomStoryInput` | L12–L25 | Struktur tumpukan Undo/Redo (`past`, `present`, `future`) dan payload input wizard cerita daerah baru. |
| `MAX_HISTORY` | L63 | Batas kapasitas riwayat sebanyak `50` langkah. |
| `normalizeDocument` | L65–L78 | Memastikan `pages` terisi (via `getDocPages`), `activePageIndex` berada dalam rentang valid, serta menyinkronkan properti root dengan halaman aktif. |
| `withActivePage` *(internal)* | L80–L97 | Helper imutabel untuk memutasi halaman aktif di `pages[]` sekaligus memperbarui cermin properti di root `StudioDocument`. |
| `createInitialDocument` & `createInitialHistory` | L99–L111 | Memilih cerita awal (prioritas `rarity === "langka"`) dari `FOLKLORE_STORIES` dan membungkusnya ke `HistoryState` awal. |
| `pushHistory` *(internal)* | L113–L116 | Menyimpan `state.present` ke akhir `past` (dipotong maksimal `MAX_HISTORY`), menormalisasi `nextDoc`, dan mengosongkan `future`. |
| `normalizeZIndices` *(internal)* | L118–L122 | Mengurutkan layer berdasarkan `zIndex` lalu menomori ulang secara berurutan `1..N`. |
| **Aksi Riwayat** (`UNDO`, `REDO`) | L131–L149 | Menggeser snapshot antara `past`, `present`, dan `future` secara aman bila stack tidak kosong. |
| **Aksi Dokumen & Cerita** (`SET_DOC`, `UPDATE_META`, `SET_PRESET`, `SET_LAYOUT`, `LOAD_STORY`, `CREATE_CUSTOM_STORY`) | L151–L240 | Mengganti dokumen (opsional `record: false`), mengubah metadata/pengaturan grid/margin (membangun ulang semua panel jika `gutter`/`safeMargin` berubah), mengganti ukuran kanvas preset untuk seluruh halaman, mengubah layout halaman aktif, atau memuat cerita bawaan/kustom. |
| **Aksi Halaman** (`SELECT_PAGE`, `ADD_PAGE`, `DELETE_PAGE`, `RENAME_PAGE`) | L242–L317 | Berpindah halaman (tanpa mencatat riwayat), menambah halaman baru dengan layer header bawaan, menghapus halaman (minimal tersisa 1 halaman), dan mengganti judul halaman. |
| **Aksi Layer** (`ADD_LAYER`, `UPDATE_LAYER`, `MOVE_LAYER_ORDER`, `DUPLICATE_LAYER`, `DELETE_LAYER`) | L319–L400 | Menambah layer di `zIndex` teratas, memperbarui properti layer (opsional `record: false` untuk *drag/resize*), mengatur urutan tumpukan (`up`/`down`/`top`/`bottom`), menduplikasi layer dengan offset `+20px`, dan menghapus layer. |

### Kelebihan

- **Manajemen State Imutabel Terpusat**: Seluruh transisi dokumen terkonsentrasi dalam satu *pure reducer* dengan 17 aksi bertipe ketat (`StudioAction`).
- **Dukungan Interaksi Frekuensi Tinggi**: Opsi `record?: boolean` pada `SET_DOC` dan `UPDATE_LAYER` mencegah tumpukan Undo penuh oleh ratusan event `pointermove` atau ketikan karakter demi karakter.
- **Sinkronisasi Otomatis Root–Pages**: `normalizeDocument` dan `withActivePage` menjaga halaman aktif tetap konsisten dengan field root yang masih dipakai oleh komponen UI/metrik.
- **Proteksi Halaman Minimum**: `DELETE_PAGE` (L302) mencegah dokumen memiliki 0 halaman.

### Celah / Kekurangan

1. **Bug Undo pada Alur `record: false` → `record: true` (Saat Drag/Resize di Canvas)**:
   Pada [`CanvasStage.tsx`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/CanvasStage.tsx#L71-L148), setiap gerakan mouse memanggil `UPDATE_LAYER` dengan `record: false`, yang langsung menimpa `state.present` (L340–L342) tanpa menyimpan posisi awal ke `state.past`. Saat `pointerup`, `CanvasStage` memanggil `UPDATE_LAYER` dengan `record: true`, sehingga `pushHistory` (L114) mendorong `state.present` (yang sudah berada di posisi akhir) ke `past`. Akibatnya, posisi awal sebelum *drag/resize* **hilang dari riwayat Undo**.
2. **Properti `layer.locked` Tidak Ditegakkan di Reducer**: `UPDATE_LAYER` (L333–L344), `DELETE_LAYER` (L392–L400), dan `MOVE_LAYER_ORDER` (L346–L370) tidak memeriksa `layer.locked`. Layer yang terkunci tetap bisa dihapus lewat pintasan `Delete`/`Backspace` di [`StudioApp.tsx`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/StudioApp.tsx#L107-L110) atau diubah lewat panel inspektor.
3. **Ketidakamanan Tipe pada `UPDATE_LAYER`**: Definisi `patch: Partial<StudioLayer>` (L56) dan cast `({ ...l, ...action.patch } as StudioLayer)` (L337) mengizinkan pengiriman properti lintas tipe (mis. memberi `fontSize` ke `ImageLayer` atau menimpa field diskriminator `type`).
4. **Dampak Samping `SET_PRESET`, `UPDATE_META`, & Pencemaran Riwayat**:
   - `SET_PRESET` (L193–L212) membangun ulang `panels`, tetapi koordinat & ukuran semua `layers` tidak diskalakan atau disesuaikan sehingga elemen bisa terlempar ke luar kanvas. Jika `action.presetId` tidak valid pada data eksternal, `PAGE_PRESETS[action.presetId]` akan melempar `TypeError`.
   - `UPDATE_META` (L163–L181) membangun ulang seluruh `panels` ketika `gutter` atau `safeMargin` diubah, yang diam-diam menghapus kustomisasi warna/radius panel jika ada.
   - Mengubah opsi tampilan UI semata seperti `showGrid` atau `showSafeMargin` lewat `UPDATE_META` ikut memanggil `pushHistory` dan menghapus stack `future` (Redo).
   - Tidak ada pembatasan nilai minimum/maksimum untuk `gutter`, `safeMargin`, atau `gridSize` (angka negatif atau 0 dapat merusak layout).
5. **Bug Indeks & Potensi Tabrakan ID pada Halaman/Layer**:
   - `DELETE_PAGE` (L300–L310) tidak memvalidasi rentang `action.index` dan tidak menggeser `activePageIndex` turun `1` saat halaman sebelum halaman aktif dihapus (posisi aktif bergeser ke halaman berikutnya).
   - `ADD_PAGE` (L257, L270) dan `DUPLICATE_LAYER` (L381) memakai `Date.now().toString(36)` dan `p${nextNum}-hdr`, yang berisiko menghasilkan ID duplikat jika dieksekusi dalam milidetik yang sama atau setelah siklus hapus-tambah halaman.
   - `DUPLICATE_LAYER` (L383–L386) menghitung `Math.min(cur.width - src.w, src.x + 20)` yang menghasilkan koordinat negatif bila `src.w > cur.width`, serta ikut menyalin `locked: true`.
   - `MOVE_LAYER_ORDER` dan `RENAME_PAGE` tetap memanggil `pushHistory` meski indeks/judul tidak berubah (*no-op history*).
6. **Performa & Konsumsi Memori**: `normalizeDocument(state.present)` dieksekusi di awal **setiap** aksi (L128), termasuk selama *drag* 60fps. Selain itu, menyimpan hingga `50` salinan penuh `StudioDocument` (L63, L114) berpotensi memboroskan RAM jika dokumen berisi gambar unggahan berformat base64 Data URL berukuran besar. Pada `LOAD_STORY` (L232–L235), `storyId` yang tidak ditemukan diam-diam fallback ke `FOLKLORE_STORIES[0]` tanpa indikasi error.

---

## 4. `src/lib/exportCanvas.ts` (Rendering Canvas 2D & Ekspor PNG/PDF — 289 baris)

Berkas ini menangani proses rasterisasi dokumen LENTERA Studio langsung ke `<canvas>` HTML5 dan mengekspornya sebagai berkas `.png` atau `.pdf` multi-halaman.

### Detail Fungsi

| Fungsi | Baris | Parameter & Return | Fungsi / Perilaku |
| :--- | :---: | :--- | :--- |
| `loadImage` *(internal)* | L7–L15 | `(src: string) => Promise<HTMLImageElement>` | Memuat `HTMLImageElement` secara asinkron dengan `img.crossOrigin = "anonymous"`. |
| `drawRoundedRect` *(internal)* | L17–L37 | `(ctx, x, y, w, h, r) => void` | Menggambar path persegi panjang bersudut melengkung memakai `quadraticCurveTo` dengan radius dibatasi `Math.min(r, w/2, h/2)`. |
| `wrapLines` *(internal)* | L39–L65 | `(ctx, text, maxWidth) => string[]` | Memecah teks berdasarkan `\n` dan membungkus kata demi kata agar lebar per baris tidak melebihi `maxWidth` berdasarkan `ctx.measureText`. |
| `drawImageCoverOrContain` *(internal)* | L67–L90 | `(ctx, img, x, y, w, h, fit) => void` | Menggambar gambar ke kotak `(x, y, w, h)` dengan clipping dan perhitungan rasio skala `"cover"` atau `"contain"` rata tengah. |
| `renderLayerToCanvas` *(internal)* | L92–L189 | `(ctx, layer) => Promise<void>` | Merender satu `StudioLayer` yang `visible`: menerapkan `globalAlpha` dan rotasi dari titik pusat layer, lalu menggambar konten spesifik `image`, `sticker`, `bubble`, atau `text`. |
| `renderPageToCanvas` | L191–L245 | `(doc, page, scale=2, pageNumber?, totalPages?) => Promise<HTMLCanvasElement>` | Membuat kanvas berskala `scale` (default `2×`), menggambar latar halaman, seluruh `PanelSlot`, seluruh `layers` terurut `zIndex`, dan *footer imprint bar* (penulis, preset, dimensi, dan nomor halaman). |
| `renderDocumentToCanvas` | L247–L254 | `(doc, scale=2) => Promise<HTMLCanvasElement>` | Merender halaman yang sedang aktif pada `doc` memakai `renderPageToCanvas`. |
| `exportDocumentAsPng` | L256–L265 | `(doc) => Promise<void>` | Mengekspor halaman aktif skala `2×` ke PNG Data URL dan memicu unduhan otomatis `lentera-komik-{slug}-hal{N}.png`. |
| `exportDocumentAsPdf` | L267–L289 | `(doc) => Promise<void>` | Membuat dokumen `jsPDF` berdimensi milimeter sesuai `PAGE_PRESETS[doc.presetId]` dan orientasinya, merender seluruh halaman `2×`, menyisipkan tiap halaman sebagai PNG, lalu menyimpan `lentera-komik-{slug}.pdf`. |

### Kelebihan

- **Rendering Canvas 2D Deterministik**: Tidak bergantung pada *library* DOM-to-image seperti `html2canvas` yang kerap bermasalah dengan CSS modern/SVG, dan langsung menghasilkan resolusi `2×` tajam.
- **Ekspor PDF Multi-Halaman Akurat Secara Fisik**: `exportDocumentAsPdf` mengonfigurasi ukuran halaman `jsPDF` dalam satuan `mm` sesuai `mmWidth` dan `mmHeight` dari `PAGE_PRESETS` beserta deteksi `portrait`/`landscape` otomatis.
- **Transformasi & Fallback Gambar**: Mendukung rotasi berpusat di tengah, transparansi, mode `cover`/`contain` dengan clipping presisi, serta kotak placeholder `#E7E5E4` bila gambar gagal dimuat.

### Celah / Kekurangan

1. **Uncaught Error pada Rendering `bubble` (dan Error Senyap pada `sticker`)**:
   - Pada cabang `bubble` (L134), `await loadImage(stickerToDataUri(svg))` **tidak** dibungkus `try/catch` (berbeda dengan cabang `image` di L107–L113 dan `sticker` di L119–L124). Jika markup SVG balon gagal dimuat oleh browser, seluruh proses ekspor PNG/PDF langsung gagal total.
   - Sebaliknya, pada cabang `sticker` (L122–L124), kegagalan `loadImage` ditelan diam-diam (`// ignore`) tanpa fallback visual ataupun log peringatan.
2. **Ketidaksesuaian WYSIWYG antara Preview Kanvas dan Hasil Ekspor**:
   - **Teks tidak di-clip**: Cabang `bubble` dan `text` (L144–L185) tidak memanggil `ctx.clip()` terhadap batas layer, sehingga teks yang panjang akan meluber keluar kotak teks/balon di hasil ekspor.
   - **Selisih metrik teks**: `padX` (`12`/`4` di ekspor vs `px-2`/`px-4` di `CanvasStage.tsx`) dan `lineH` (`1.28`/`1.22` vs `leading-snug`/`leading-tight`) berbeda antara DOM dan Canvas 2D.
   - **Font belum tentu siap**: `renderPageToCanvas` tidak menunggu `await document.fonts.ready` sebelum menggambar, sehingga ekspor pertama berisiko memakai *system font* pengganti alih-alih `"Plus Jakarta Sans"`.
   - **Footer hanya muncul di ekspor**: *Footer imprint bar* (L228–L242) tidak tampil pada pratinjau `CanvasStage.tsx`, dan warna teksnya statis `#57534E` sehingga hampir tak terlihat bila latar belakang halaman berwarna gelap.
3. **Keterbatasan Algoritma `wrapLines`**: Pada L39–L65, sebuah kata tunggal yang melebihi `maxWidth` (mis. URL atau kata majemuk panjang) tidak dipecah per karakter sehingga keluar batas horizontal, dan penggunaan `split(/\s+/)` menghilangkan spasi beruntun.
4. **Risiko CORS & *Tainted Canvas***: `loadImage` (L10) selalu menyetel `img.crossOrigin = "anonymous"`. Untuk gambar lokal `data:`/`blob:` aman, tetapi gambar URL eksternal dari server tanpa header `Access-Control-Allow-Origin` akan gagal dimuat (langsung masuk fallback abu-abu).
5. **Beban Memori, Ukuran File PDF & Keandalan Unduhan**:
   - `exportDocumentAsPdf` (L282–L285) menanamkan setiap halaman sebagai `image/png` *lossless* secara berurutan tanpa cache `HTMLImageElement` dan tanpa melepas memori kanvas (`canvas.width = 0; canvas.height = 0`). Untuk komik multi-halaman dengan foto, ukuran PDF dapat membengkak sangat besar dan proses ekspor terasa lambat.
   - `exportDocumentAsPng` (L258–L264) memakai `canvas.toDataURL("image/png")` langsung pada `<a href>` tanpa `canvas.toBlob` + `URL.createObjectURL` serta tanpa menyisipkan elemen `<a>` ke DOM sementara, yang kurang andal pada kanvas besar di beberapa browser.
   - Nama file unduhan memakai `doc.storyId` (L260, L287) tanpa sanitasi karakter ilegal *filesystem*; akses `PAGE_PRESETS[doc.presetId]` di L269 tidak memiliki fallback bila `presetId` tidak valid; serta `drawRoundedRect` (L25) belum meng-clamp `r < 0`.

---

## 5. Ringkasan Prioritas Perbaikan Lintas File

| Prioritas | Fokus Masalah | Lokasi Terkait | Dampak & Rekomendasi Singkat |
| :---: | :--- | :--- | :--- |
| **Tinggi** | Bug Undo setelah drag/resize & tidak adanya penegakan `locked` | [`studioReducer.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/lib/studioReducer.ts#L333-L400), [`CanvasStage.tsx`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/CanvasStage.tsx#L71-L148) | Simpan snapshot awal sebelum interaksi drag/ketik (mis. aksi `COMMIT_SNAPSHOT` atau baseline sebelum drag) dan tolak mutasi/hapus layer jika `layer.locked === true`. |
| **Tinggi** | Validasi JSON impor, fallback `PAGE_PRESETS`, & sanitasi warna/SVG | [`studio.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/types/studio.ts), [`geometry.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/lib/geometry.ts#L219), [`exportCanvas.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/lib/exportCanvas.ts#L269) | Tambahkan validasi skema runtime (termasuk format warna hex/rgb dan `schemaVersion`) saat load `localStorage`/impor JSON serta fallback preset agar aplikasi tidak crash atau rentan injeksi SVG. |
| **Tinggi** | *Uncaught error* pada render `bubble` & ketidakakuratan misi Numerasi | [`exportCanvas.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/lib/exportCanvas.ts#L134), [`geometry.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/lib/geometry.ts#L211-L284) | Bungkus render SVG `bubble` dalam `try/catch`, evaluasi `safeMarginViolations` di seluruh halaman (dengan *bounding box* pasca-rotasi), dan samakan filter `visible` pada `wordCount`. |
| **Sedang** | Konsistensi WYSIWYG & kesiapan font saat ekspor | [`exportCanvas.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/lib/exportCanvas.ts#L144-L242) | Tunggu `await document.fonts.ready`, terapkan `ctx.clip()` pada layer teks/balon, samakan padding/line-height dengan DOM, dan tampilkan atau sesuaikan kontras footer. |
| **Sedang** | Bug indeks `DELETE_PAGE`, tabrakan ID, & pengotoran riwayat Undo | [`studioReducer.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/lib/studioReducer.ts#L159-L389) | Perbaiki pergeseran `activePageIndex` saat hapus halaman, gunakan `crypto.randomUUID()` untuk ID unik, dan pisahkan pengaturan tampilan (`showGrid`/`showSafeMargin`) dari stack Undo/Redo. |
| **Rendah** | Optimasi ukuran PDF, memori kanvas, & *edge case* `buildPanelsForLayout` | [`exportCanvas.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/lib/exportCanvas.ts#L256-L289), [`geometry.ts`](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/lib/geometry.ts#L90-L177) | Gunakan `toBlob` untuk ekspor PNG, pertimbangkan kompresi JPEG opsional pada PDF dan pembersihan kanvas sementara, serta jaga agar `gutter`/`safeMargin` ekstrem tidak menghasilkan panel berdimensi negatif. |
