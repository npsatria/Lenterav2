# System Design — LENTERA Studio (v2.1)

> Platform web editor komik visual, numerasi kanvas, literasi budaya, dan pembaca cerita bersuara untuk **Digitalisasi Cerita Rakyat Nusantara** (Program **LENTERA**: *Literasi, Numerasi, Terampil Berkarya*).

---

## 1. Tujuan & Masalah yang Diselesaikan

1. **Mengangkat Cerita Rakyat Nusantara yang Sulit Ditemukan**: Katalog berisi 14 cerita (9 berlabel *langka*) dari lima wilayah, lengkap dengan glosarium istilah budaya dan fakta numerasi. Tersedia wizard agar siswa dapat mendigitalisasi cerita lisan daerahnya sendiri.
2. **Menyatukan 4 Pilar LENTERA Secara Aktif**:
   - **Komik Visual**: Multi-halaman, 6 tata letak panel, stiker SVG Nusantara, balon dialog, dan unggah gambar sendiri.
   - **Numerasi**: Metrik kanvas *real-time* (rasio halaman, cakupan area panel vs ruang kosong, pelanggaran *safe margin*, DPI efektif 2×), *snap-to-grid*, serta tantangan hitung per cerita.
   - **Literasi**: Penulisan ulang dialog/narasi, glosarium istilah lokal, dan evaluasi jumlah kata.
   - **Terampil Berkarya**: Manajemen layer (*drag, resize, rotate, opacity, z-index, lock, visibility*), *undo/redo* 50 langkah, simpan/muat JSON, serta ekspor PNG 2× dan PDF multi-halaman.
3. **Menghilangkan Tampilan Generik ("Anti-AI-Slop")**: Antarmuka netral dengan tipografi konsisten, garis pemisah tipis, dan aksen warna yang hemat, sehingga ilustrasi cerita menjadi pusat perhatian.

---

## 2. Arsitektur Aplikasi

Next.js App Router, berjalan di sisi klien. Repo ini tidak memiliki backend maupun database. Teks antarmuka berbahasa Indonesia.

`app/page.tsx` merender `AplikasiStudio.tsx`, yang memegang state UI, berpindah antara tampilan `welcome` dan `studio`, dan meneruskan callback ke panel serta modal.

| Berkas di `src/components/` | Peran |
| :--- | :--- |
| `LayarAwal.tsx` | Halaman awal |
| `AplikasiStudio.tsx` | Cangkang studio, autosave, ekspor, impor JSON, pintasan keyboard |
| `PanelKiri.tsx` | Cerita, panel, aset (termasuk unggah gambar), dialog |
| `KanvasEditor.tsx` | Kanvas editor (DOM) |
| `PanelKanan.tsx` | Properti, layer, dan misi LENTERA |
| `PanduanStudio.tsx` | Tur panduan studio |
| `ModalAtlasNusantara.tsx`, `PetaNusantara.tsx` | Atlas cerita dan peta Nusantara |
| `ModalBacaCerita.tsx` | Mode baca bersuara |
| `ModalCatatanTeknis.tsx` | Catatan teknis proyek |
| `BalonDialogSvg.tsx` | Gambar SVG balon dialog |
| `FlexCarousel.tsx` | Karusel ilustrasi |

Logika ada di `src/lib/`: `pengelolaState.ts`, `hitunganKanvas.ts`, `eksporKanvas.ts`, `bentukBalon.ts`, dan `alurAwal.ts`. Data ada di `src/data/`, tipe di `src/types/tipeStudio.ts`.

### Halaman Awal (`LayarAwal.tsx`)

| Bagian | Isi |
| :--- | :--- |
| Hero | Galeri kubah ilustrasi (`DomeGallery`) berlatar `LightRays`, judul, dan tombol aksi |
| Alur Studio (`#pratinjau`) | Pratinjau 3 langkah: pilih atau tulis kisah, susun panel dan dialog, ekspor atau putar suara |
| Galeri Template (`#template-cerita`) | Maksimal 6 cerita, difilter per wilayah, yang berilustrasi didahulukan; tautan ke Atlas Nusantara |
| Tanya Jawab (`#tanya-jawab`) | 9 pertanyaan dalam daftar buka/tutup |
| Footer & CTA penutup | Latar `Aurora`, tombol atlas dan studio, tautan repo GitHub |

Jika ada draf tersimpan, dialog menawarkan untuk melanjutkan atau membuangnya.

Efek bergaya React Bits ditulis langsung di berkas ini, tanpa pustaka animasi tambahan. Latar WebGL memakai `ogl` dengan gradien CSS sebagai cadangan. `AnimatedContent` memberi efek *scroll-reveal* (fade, geser, blur) lewat `IntersectionObserver`.

---

## 3. Arsitektur Data & State

State dokumen dikelola `useReducer` imutabel di `src/lib/pengelolaState.ts` dengan riwayat *undo/redo* 50 langkah. `SET_DOC` dan `UPDATE_LAYER` dengan `record: false` mengubah dokumen tanpa menambah riwayat.

Autosave ke `localStorage` (`lentera-studio-doc-v1`) hanya berjalan setelah pengguna memberi izin. Status izin, tur panduan, dan catatan aset unggahan diatur di `src/lib/alurAwal.ts`.

### Model Dokumen Multi-Halaman (`StudioDocument`)
Halaman aktif dicerminkan antara array `pages[]` dan properti root (`layoutId`, `background`, `panels`, `layers`):

```
StudioDocument
├── metadata: title, subtitle, author, storyId, oralSource?
├── kanvas: presetId, width, height, gridSize, snapToGrid, showGrid,
│           showSafeMargin, safeMargin, gutter
├── activePageIndex?
├── pages?: StudioPage[]
│   └── StudioPage: { id, title, layoutId, background, panels[], layers[] }
└── cermin halaman aktif: layoutId, background, panels[], layers[]
```

Jenis layer: `image`, `sticker`, `bubble` (`speech`, `thought`, `shout`, `narration`), dan `text`.

- **Normalisasi (`normalizeDocument`)**: Dokumen lama tanpa `pages` dibungkus menjadi satu halaman. Path aset cerita lama berakhiran `.png`/`.jpg` diarahkan ke `.webp`.
- **Sinkronisasi (`withActivePage`)**: Perubahan isi halaman lewat fungsi ini agar `pages[]` dan cermin root tetap sama.
- **Aksi terkait halaman dan cerita**: `ADD_PAGE`, `DELETE_PAGE`, `SELECT_PAGE`, `RENAME_PAGE`, `LOAD_STORY`, dan `CREATE_CUSTOM_STORY` (wizard cerita daerah).

### Unggah Gambar
Format PNG, JPG, atau WebP, maksimal 5 MB. Penyedia dipilih dari variabel lingkungan:

1. **Cloudinary**, jika `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` dan `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` terisi. Browser mengunggah langsung dengan *upload preset*. Kedua variabel ini terdaftar di lingkungan production Vercel.
2. **Cloudflare R2**, jika Cloudinary tidak diatur dan `NEXT_PUBLIC_R2_UPLOAD_ENDPOINT` terisi. Endpoint presign berada di luar repo ini.
3. **Lokal**, jika keduanya kosong: gambar disimpan sebagai data URL di dalam dokumen.

Pada dua mode pertama, gambar unggahan keluar dari perangkat pengguna.

---

## 4. Sistem Konten & Mesin Misi LENTERA

### Katalog Cerita Rakyat (`src/data/ceritaRakyat.ts`)
Setiap entri `FolkloreStory` menyimpan:
- Identitas: `id`, `title`, `region`, `accentColor`.
- `rarity`: `"langka"` atau `"klasik"`.
- `island`: `"sumatera" | "jawa-bali" | "kalimantan" | "sulawesi" | "maluku-papua"`, untuk filter galeri dan peta.
- Naskah: `summary`, `setting`, `characters`, `acts` (awal, konflik, akhir), `moral`, `heritage`.
- Asal: `oralSource` dan `sources` (rujukan tertulis yang sudah dicek; kosong berarti belum ada).
- Belajar: `numerasiFacts`, `literasiPrompt`, `glossary`, `numerasiChallenge`.
- `buildStarterDoc()`: membangun dokumen awal untuk studio.

Posisi pin peta ada di `src/data/dataPetaNusantara.ts` (dibuat oleh skrip, jangan diedit manual). Stiker ada di `src/data/stiker.ts`.

### Mesin Evaluasi Misi (`evaluateLenteraMissions`)
Fungsi murni di `src/lib/hitunganKanvas.ts`. Hanya layer yang terlihat yang dihitung.

| Pilar | Syarat selesai |
| :--- | :--- |
| Komik Visual | Minimal 2 halaman **atau** minimal 3 layer gambar/stiker |
| Literasi | Minimal 25 kata teks dan balon di seluruh halaman, **dan** judul minimal 3 karakter |
| Numerasi | Tidak ada pelanggaran *safe margin* pada halaman aktif, **dan** ada angka di teks atau balon halaman mana pun |
| Terampil Berkarya | Minimal 1 stiker, **dan** minimal 2 gaya balon berbeda |

---

## 5. Pipeline Render, Ekspor & Mode Baca

Layer dirender dua kali, sehingga perubahan tampilan harus masuk ke keduanya:
- **Editor (DOM)**: `KanvasEditor.tsx`.
- **Canvas 2D**: `src/lib/eksporKanvas.ts`, untuk ekspor dan mode baca.

Bentuk dan padding balon dipakai bersama lewat `src/lib/bentukBalon.ts`.

### Ekspor
- `exportDocumentAsPng(doc)`: halaman aktif pada skala 2× (~192 DPI pada A4).
- `exportDocumentAsPdf(doc)`: seluruh halaman pada skala 2× menjadi satu PDF lewat `jsPDF`, dengan ukuran halaman mengikuti preset.
- **Simpan/impor JSON** (`AplikasiStudio.tsx`): memindahkan proyek antar-perangkat.

### Mode Baca (`ModalBacaCerita.tsx`)
- Menampilkan tiap halaman tanpa kontrol editor.
- Narasi `window.speechSynthesis` berbahasa `id-ID`, dibacakan berurutan dengan sorotan pada baris aktif. Hanya berjalan jika browser mendukungnya.
- Tab **Naskah & glosarium** serta **Uji LENTERA** (status misi dan tantangan numerasi cerita).

---

## 6. Sistem Desain Visual

Rujukan identitas ada di `identitas_produk.md`. Nilai yang dipakai kode ada di `src/app/gayaGlobal.css`.

### Tema
Tema mengikuti pengaturan perangkat. Bawaan (`:root`) **gelap netral**. Pada perangkat bermode terang, `@media (prefers-color-scheme: light)` di `gayaGlobal.css` mengganti token dan memetakan ulang sebagian kelas utilitas gelap (misalnya `bg-black` dan `text-white/60`). Kelas yang tidak dipetakan tetap berwarna gelap, jadi tampilan baru perlu dicek di kedua mode. Aplikasi belum menyediakan tombol ganti tema.

### Token Warna Inti (tema bawaan)
| Token | Nilai | Peran |
| :--- | :--- | :--- |
| `--desk` | `#000000` | Latar meja kerja |
| `--surface` | `#171717` | Permukaan panel |
| `--surface-card` | `#141414` | Kartu |
| `--surface-alt` | `#262626` | Permukaan sekunder |
| `--border` | `rgba(255,255,255,0.11)` | Garis pemisah |
| `--pryzm-fg` | `#fafafa` | Teks utama |
| `--muted` | `rgba(255,255,255,0.6)` | Teks sekunder |
| `--pryzm-primary` | `#e5e5e5` | Aksi utama netral |
| `--pryzm-emerald` / `--pryzm-amber` | `#00d294` / `#fcbb00` | Aksen status dan latar Aurora |
| `--primary` / `--seal` | `#1b4d3e` / `#b83b24` | Warna merek |

### Tipografi
- **Judul** (`--font-heading`): Poppins.
- **Antarmuka dan isi** (`--font-ui`): Inter.
- **Angka dan metrik** (`--font-ui-mono`): Geist Mono.

Font dimuat dari Google Fonts di `src/app/layout.tsx`. Ekspor canvas memakai peta font sendiri (`CANVAS_FONT_MAP` di `eksporKanvas.ts`), jadi pergantian font perlu dicek di kedua tempat.

---

## 7. Pengujian, Verifikasi & Rilis

| Berkas di `tests/` | Cakupan |
| :--- | :--- |
| `hitunganKanvas.test.ts` | Tata letak panel, *safe margin*, *snap-to-grid*, metrik halaman, dokumen multi-halaman, misi 4 pilar |
| `bentukBalon.test.ts` | Bentuk dan padding balon teriak |
| `alurAwal.test.ts` | Izin penyimpanan dan tur panduan |
| `dataPetaNusantara.test.ts` | Posisi pin peta per wilayah |

- Verifikasi: `npm test`, `npm run lint`, `npx tsc --noEmit` (tidak mencakup `tests/`), dan `npm run build`.
- Rilis: deploy production ke Vercel lewat CLI (`vercel deploy --prod`).
