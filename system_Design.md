# System Design — LENTERA Studio (v2.0)

> Platform web editor komik visual, numerasi kanvas, literasi budaya, dan pembaca cerita bersuara untuk **Digitalisasi Cerita Rakyat Nusantara** (Program **LENTERA**: *Literasi, Numerasi, Terampil Berkarya*).

---

## 1. Tujuan & Masalah yang Diselesaikan

1. **Mengangkat Cerita Rakyat Nusantara yang Sulit Ditemukan**: Menyediakan kurasi cerita rakyat di luar arus utama (Papua Tengah, Kalimantan Timur, Sulawesi Utara, Maluku) lengkap dengan glosarium istilah budaya dan fakta geografis/konservasi nyata, serta wizard agar siswa dapat mendigitalisasi cerita lisan daerahnya sendiri.
2. **Menyatukan 4 Pilar LENTERA Secara Aktif**:
   - **Komik Visual**: Multi-halaman (*Sampul / Babak / Fakta*), 6 tata letak panel, stiker SVG Nusantara, balon dialog dinamis, dan unggah gambar lokal.
   - **Numerasi**: Kalkulasi geometri kanvas *real-time* (rasio halaman, cakupan area panel vs ruang kosong, *snap-to-grid*, deteksi *safe margin*, efektif DPI 2×) serta tantangan hitung kontekstual per cerita.
   - **Literasi**: Penulisan ulang dialog/narasi, glosarium istilah lokal, dan evaluasi jumlah kata.
   - **Terampil Berkarya**: Manajemen layer penuh (*drag, resize, rotate, opacity, z-index, lock, visibility, undo/redo 50 langkah*), simpan/muat JSON, serta ekspor PNG 2× dan PDF multi-halaman.
3. **Menghilangkan Tampilan Generik ("Anti-AI-Slop")**: Mengganti tema gelap generik beraksen oranye/ungu dengan identitas visual **Meja Gambar & Bengkel Cetak Nusantara** (*Drafting Parchment & Printmaker Ink*) yang terang, tenang, presisi, dan terstruktur dengan garis tegas tanpa kartu SaaS berulang.

---

## 2. Arsitektur Data & State (Client-Side Zero-Backend)

Seluruh state dokumen berjalan di browser dengan `useReducer` imutabel + tumpukan *Undo/Redo* dan autosave `localStorage` (`lentera-studio-doc-v1`), sehingga dapat didemokan di sekolah tanpa server atau database eksternal.

### Model Dokumen Multi-Halaman (`StudioDocument`)
Untuk menjaga kompatibilitas mundur dengan berkas `.json` proyek versi sebelumnya dan fungsi metrik numerasi, halaman aktif disinkronkan antara array `pages[]` dan properti root (`layoutId`, `background`, `panels`, `layers`):

```
StudioDocument
├── metadata: title, subtitle, author, storyId, oralSource?
├── page geometry: presetId, width, height, gridSize, snapToGrid, safeMargin, gutter
├── activePageIndex: number
├── pages: StudioPage[]
│   └── StudioPage: { id, title, layoutId, background, panels[], layers[] }
└── active mirror (selalu sinkron dengan pages[activePageIndex]):
    └── layoutId, background, panels[], layers[]
```

- **Migrasi Otomatis (`normalizeDocument`)**: Saat memuat dokumen lama dari `localStorage` atau impor JSON yang belum memiliki `pages`, sistem otomatis membungkus halaman tunggal menjadi `pages: [page1]` agar tidak merusak data pengguna.
- **Aksi Halaman di Reducer**: `ADD_PAGE`, `DELETE_PAGE`, `SELECT_PAGE`, `RENAME_PAGE`, serta `LOAD_CUSTOM_STORY` untuk wizard cerita daerah baru.

---

## 3. Sistem Konten & Mesin Misi LENTERA

### Katalog Cerita Rakyat (`src/data/folklore.ts`)
Setiap entri `FolkloreStory` menyimpan:
- `rarity`: `"langka"` (cerita yang jarang ditemukan) atau `"klasik"`.
- `island`: `"sumatera" | "jawa-bali" | "kalimantan" | "sulawesi" | "maluku-papua"` untuk pemetaan di **Peta Jelajah Nusantara**.
- `oralSource`: Keterangan tradisi lisan / wilayah asal naskah.
- `glossary`: Daftar istilah budaya daerah beserta maknanya.
- `numerasiChallenge`: Soal pilihan ganda kontekstual berbasis fakta geografis/numerasi cerita.
- `buildStarterDoc()`: Membangun dokumen multi-halaman (2–3 halaman awal) lengkap dengan adegan panel, balon dialog, dan ilustrasi SVG/gambar.

### Mesin Evaluasi Misi LENTERA (`evaluateLenteraMissions`)
Fungsi murni di `src/lib/geometry.ts` yang mengecek seluruh halaman secara *real-time* untuk 4 pilar:
1. **Komik Visual**: Minimal 2 halaman atau 3+ layer visual (gambar/stiker) terpasang.
2. **Literasi**: Total kata dialog & narasi lintas halaman >= 25 kata.
3. **Numerasi**: Tidak ada pelanggaran *safe margin* pada halaman aktif dan terdapat minimal 1 angka/data faktual di teks/narasi.
4. **Terampil Berkarya**: Menggunakan minimal 1 stiker budaya Nusantara dan minimal 2 jenis balon/teks berbeda.

---

## 4. Pipeline Ekspor & Mode Baca Bersuara

### Mode "Putar Cerita" (`StoryReaderModal`)
- Merender pratinjau kanvas tiap halaman secara bersih tanpa kontrol editor.
- **Narasi Suara Otomatis (`window.speechSynthesis`)**: Membacakan judul halaman serta isi kotak narasi dan balon dialog secara berurutan dengan bahasa `id-ID`, menyorot teks yang sedang dibacakan. Tersedia fallback visual murni jika browser tidak mendukung Web Speech API.
- Menyediakan tab **Glosarium Budaya** dan **Uji Literasi & Numerasi** interaktif untuk setiap cerita.

### Ekspor Cetak (`src/lib/exportCanvas.ts`)
- `exportDocumentAsPng(doc)`: Merender halaman aktif pada skala 2× (~192 DPI pada A4) via HTML5 Canvas.
- `exportDocumentAsPdf(doc)`: Merender seluruh halaman di `doc.pages` pada skala 2× secara berurutan ke dalam satu berkas PDF multi-halaman melalui `jsPDF`.

---

## 5. Sistem Desain Visual (Anti-AI-Slop)

### Prinsip Desain
1. **Meja Cetak Terang, Bukan SaaS Gelap**: Latar meja gambar hangat (`#ECE7DD`) membuat kanvas kertas komik tampil alami tanpa kontras artifisial.
2. **Hierarki Tanpa Dekorasi Berlebihan**: Mengganti kartu-kartu gelap bersudut membulat dan label *all-caps* bertitik tengah dengan pemisah garis tipis (`1px`), radius taktil kecil (`4px–6px`), dan bahasa antarmuka kalimat normal (*sentence case*).
3. **Satu Titik Fokus Kuat**: Kanvas komik berada di pusat perhatian dengan bar halaman dan kontrol aksi utama (*Jelajah Peta*, *Putar Cerita*, *Ekspor PDF*) yang tegas di atas.

### Token Warna Inti
| Token | Hex | Peran |
| :--- | :--- | :--- |
| `--desk` | `#ECE7DD` | Latar meja kerja / *artboard desk* |
| `--surface` | `#FAF8F4` | Panel sidebar, topbar, dan inspektur |
| `--surface-alt` | `#F1ECE2` | Kontrol tertekan, input, dan hover halus |
| `--border` | `#D4CCC0` | Garis pemisah struktural 1px |
| `--ink` | `#161614` | Teks utama dan garis panel cetak |
| `--muted` | `#635E55` | Teks sekunder dan keterangan ukuran |
| `--accent` | `#1B4D3E` | Aksi utama studio (Hijau Tua Indigo Nusantara) |
| `--seal` | `#B83B24` | Stempel aksen, lencana cerita langka, dan peringatan *margin* |

### Tipografi
- **Judul / Editorial**: Serif klasik (*Georgia / Charter / Times New Roman*) untuk nuansa buku cerita dan naskah sastra.
- **Antarmuka**: Sans humanis (`Plus Jakarta Sans / system-ui`) dengan kalimat ringkas dan label aktif.
- **Koordinat & Metrik**: Monospace `tabular-nums` khusus untuk angka piksel, rasio, dan DPI.

---

## 6. Alur Pengujian & Verifikasi
- Unit test di `tests/geometry.test.ts` memverifikasi:
  - Kalkulasi tata letak panel dan batas *safe margin*.
  - Fungsi *snap-to-grid*.
  - Metrik numerasi halaman.
  - Evaluasi misi 4 pilar LENTERA dan migrasi/operasi dokumen multi-halaman.
- Verifikasi build penuh melalui `npm test`, `npm run lint`, dan `npm run build`.
