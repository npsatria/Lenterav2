# Audit Celah Website & Rencana Desain Final — LENTERA Studio

Dokumen ini merangkum temuan celah website saat ini beserta keputusan desain yang sudah disepakati bersama pengguna sebelum eksekusi kode, penyuntingan teks `humanizer`, animasi `SplitText`, dan pembuatan ilustrasi gaya *Timun Mas* via Figma AI.

---

## 1. Audit Celah Website Saat Ini

1. **Ruang kosong minim dan fitur menumpuk (`StudioApp.tsx`)**: Aplikasi langsung menampilkan dua baris header bertumpuk bersama sidebar kiri (`w-76`) dan inspektur kanan (`w-76`) sekaligus sejak detik pertama dibuka, membuat kanvas terasa sesak. Perbaikannya adalah memisahkan *Welcome Screen* lapang dan membuat panel kiri/kanan bisa dilipat (*collapsible*).
2. **Belum ada pemandu awal (*onboarding*)**: Pengguna baru langsung bertemu angka koordinat `X/Y/W/H`, `z-index`, dan banyak tombol. Perbaikannya adalah menghadirkan **Story Guide** di layar pembuka serta tur sorot (*spotlight*) 3 langkah di kanvas dengan tombol **Kembali** dan **Lewati**.
3. **Inkonsistensi visual ilustrasi cerita**: Empat cerita lama (*Timun Mas, Malin Kundang, Roro Jonggrang, Leak Bali*) memakai ilustrasi komik 2D PNG yang detail, sedangkan cerita langka baru dan *Danau Toba* masih memakai stiker SVG geometris sederhana di `stickers.ts`. Perbaikannya adalah menyamakan kualitas ilustrasi memakai **Figma AI (`generate_image`)** dengan gaya visual yang mengacu pada `timun-3.png`.
4. **Celah responsivitas dan aksesibilitas**: Kontrol Undo, Redo, Grid, Margin, dan Zoom di `StudioApp.tsx` memakai kelas `hidden lg:flex` sehingga hilang pada layar di bawah `1024px`. Beberapa tombol ikon belum memakai `aria-label`, dan aplikasi belum menghormati `prefers-reduced-motion`. Perbaikannya adalah memastikan seluruh kontrol inti tetap dapat diakses di tablet/laptop kecil, melengkapi atribut aksesibilitas, dan menambahkan guard gerak terkurangi.
5. **Celah teknis pada lint, riwayat Undo teks, dan cache lama**:
   - Perintah `npm run lint` gagal karena ESLint v9 belum memiliki berkas `eslint.config.mjs`.
   - Di `CanvasStage.tsx`, suntingan teks langsung lewat klik ganda memanggil `onUpdateLayer(..., false)` tanpa mengonfirmasi perubahan ke riwayat Undo saat keluar fokus (`onBlur`).
   - Cache `localStorage` key `lentera-studio-doc-v1` dapat menutupi pembaruan cerita langka bawaan bagi pengguna lama. Solusinya adalah menambah `eslint.config.mjs`, mencatat riwayat Undo saat `onBlur`, dan menampilkan popup deteksi draft lama saat web dibuka.

---

## 2. Keputusan Desain yang Sudah Dikunci & Pilihan Font Google Baru

### A. Color Palette (Terkonfirmasi: Opsi 1 — Minimal Ink & Warm Paper)
- Latar kanvas meja kerja: `#ECE7DD` (kertas draf hangat)
- Permukaan panel & kartu bersih: `#FAF8F4` dan `#FFFFFF`
- Garis pemisah struktural 1px: `#E5E0D8`
- Teks tinta utama: `#171717` dan teks sekunder `#5C574F` (kontras WCAG >= 4.5:1)
- Warna aksi utama (Hijau Indigo Nusantara): `#1B4D3E`
- Warna aksen stempel / lencana cerita langka / peringatan margin: `#B83B24`

### B. Icons (Terkonfirmasi: `lucide-react`)
Tetap memakai `lucide-react` yang sudah terpasang agar ukuran bundle ringan, konsisten, dan tidak menambah dependensi ikon ganda.

### C. Gaya Ilustrasi & Bahasa Teks (Terkonfirmasi)
- **Gaya ilustrasi**: Komik 2D *hand-drawn digital* seperti `timun-3.png` dengan garis tinta hitam bersih, warna tropis cerah (*cel-shaded*), ekspresi tokoh hidup, dan busana/lanskap adat Indonesia.
- **Standar teks (`humanizer` skill)**: Seluruh teks pembuka, panduan Story Guide, ringkasan cerita, dan label antarmuka disusun langsung dengan bahasa Indonesia yang wajar, ringkas, aktif, bebas tanda hubung panjang berulang (`—`), bebas label tebal dekoratif, dan bebas kalimat pembuka klise AI.

### D. Pilihan Google Fonts Pengganti (Non-Generik, Hasil Riset `ui-ux-pro-max`)
Untuk menghindari pairing generik seperti `Newsreader + Plus Jakarta Sans` atau `Playfair Display`, berikut 3 alternatif Google Fonts yang lebih segar dan khas:

| Opsi | Font Judul (*Display*) | Font Deskripsi & UI (*Body*) | Font Angka (*Mono*) | Karakter & Alasan Pemilihan |
| :--- | :--- | :--- | :--- | :--- |
| **Opsi A (Rekomendasi)** | **Fraunces** *(Variable Serif)* | **Onest** *(Clean Humanist Sans)* | **JetBrains Mono** | `Fraunces` adalah serif variabel yang hangat, berkarakter sastra rakyat namun modern; `Onest` sangat terbaca untuk teks UI Indonesia dan jarang muncul di template AI. |
| **Opsi B (Karya Desainer Indonesia)** | **Instrument Serif** | **Mohave** / **Instrument Sans** | **JetBrains Mono** | `Instrument Serif` tajam dan editorial; `Mohave` adalah font karya desainer Indonesia Gumpita Rahayu, atau `Instrument Sans` untuk keterbacaan panjang yang lebih tenang. |
| **Opsi C (Ekspresif Studio Kreatif)** | **Bricolage Grotesque** | **Spline Sans** | **JetBrains Mono** | `Bricolage Grotesque` punya kepribadian studio kreatif dan komik modern tanpa serif klasik; `Spline Sans` rapi untuk kontrol editor dan balon dialog. |

### E. Hierarki Tipografi per Halaman (Standar `modern-web-guidance`)
Mengacu pada panduan `typography` dan `improve-text-layout-and-legibility` dari `modern-web-guidance`:
- **Satuan ukuran**: Gunakan `rem` dan `clamp()` (bukan `px` statis) agar preferensi skala teks browser dan zoom 200% pengguna tetap bekerja, dengan batas rasio `max <= 2.5 * min`.
- **Jarak baris & lebar baca**: Gunakan `line-height` tanpa satuan (`1.15` untuk judul, `1.5` hingga `1.6` untuk paragraf), dan batasi blok paragraf pada `max-width: 60ch`.
- **Pembungkusan baris (*text-wrap*)**: Terapkan `text-wrap: balance` hanya pada elemen judul (`h1` hingga `h6`, maksimal 6 baris, tidak pada kotak berbingkai/berlatar), dan `text-wrap: pretty` pada paragraf `<p>` serta butir daftar `<li>` agar tidak ada kata yatim (*orphan*) di akhir baris.
- **Tinggi elemen kontrol**: Tombol, tab, badge, dan kartu tidak boleh memakai `height` tetap; gunakan `min-block-size` agar teks tidak terpotong jika pengguna memperbesar spasi huruf/baris (WCAG 1.4.12).
- **Penekanan**: Hindari huruf kapital penuh (*all-caps*) sebagai penekanan; gunakan ketebalan font (*bold*) atau struktur heading yang jelas (termasuk memakai `<h1>` sebagai heading utama di dalam modal `<dialog>`).

| Tampilan / Halaman | Judul Utama (`h1`) | Subjudul / Keterangan (`h2`) | Deskripsi / Paragraf (`p`, `li`) | Kontrol UI & Angka |
| :--- | :--- | :--- | :--- | :--- |
| **1. Guided Welcome Screen** | Font Display `clamp(1.75rem, 1.2rem + 2.2vw, 3rem)`, weight `700`, `line-height: 1.12`, `text-wrap: balance`, animasi `SplitText` | Font Body `1rem`, weight `600`, warna `#5C574F` | Font Body `1rem`, weight `400`, `line-height: 1.6`, `max-width: 60ch`, `text-wrap: pretty` | Font Body `0.875rem`, weight `600`, `min-block-size: 2.75rem` |
| **2. Atlas Peta Nusantara** | `<h1>` Font Display `clamp(1.25rem, 1rem + 0.8vw, 1.625rem)`, weight `700`, `text-wrap: balance` | Font Body `0.8125rem`, weight `600` | Font Body `0.875rem`, `line-height: 1.55`, `max-width: 60ch`, `text-wrap: pretty` | Font Body `0.75rem`, weight `600`, `min-block-size: 2.25rem` |
| **3. Meja Studio Editor** | Font Display `0.95rem` (nama studio) + Font Body `0.75rem` (judul proyek) | Font Body `0.75rem`, weight `700` | Font Body `0.75rem`, `line-height: 1.5`, `text-wrap: pretty` | Font Body `0.75rem`; koordinat X/Y/W/H memakai Mono `0.75rem` `tabular-nums` |
| **4. Mode Putar Cerita** | `<h1>` Font Display `clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem)`, weight `700`, `text-wrap: balance` | Font Body `0.8125rem`, asal daerah & sumber lisan | Font Body `0.875rem`, `line-height: 1.6`, `max-width: 60ch`, `text-wrap: pretty` | Font Body `0.8125rem`, weight `600`, `min-block-size: 2.5rem` |
| **5. Kanvas Komik & Ekspor** | Font Display `1.75rem`, weight `800` | Mono `0.75rem`, weight `700` (data geografis) | Font Body `0.8125rem`, weight `600–700` (pesan moral) | Balon dialog: Font Body `0.8125rem`, weight `700`, `line-height: 1.3` |

---

## 3. Rencana Eksekusi Ilustrasi Figma AI & Komponen UI

1. **Komponen `SplitText` (`npx shadcn@latest add @react-bits/SplitText-JS-CSS`)**: Dipasang pada headline Welcome Screen dengan pengecekan `prefers-reduced-motion: reduce`.
2. **Katalog Cerita Langka Nusantara**: Memperluas daftar menjadi 8 cerita langka (*Biwar Sang Penakluk Naga*, *Legenda Pesut Mahakam*, *Sigarlaki dan Limbat*, *Legenda Batu Badaong*, *Suri Ikun dan Dua Ekor Burung*, *Hainuwele*, *Batu Golog*, *Legenda Si Pahit Lidah*) ditambah 5 cerita klasik.
3. **Ilustrasi Gaya *Timun Mas* via Figma AI (`figma_figma:generate_image`)**:
   - **Batch Hemat (8 gambar)**: 1 ilustrasi adegan utama per cerita langka + *Danau Toba* (sehingga setiap cerita memiliki ilustrasi PNG bergaya komik 2D *Timun Mas* yang konsisten).
   - **Batch Lengkap (16 gambar)**: 2 adegan per cerita untuk mengisi panel babak pertama dan babak klimaks secara penuh.

---

## 4. Dua Pilihan Akhir Sebelum Mulai Coding & Generate Aset

1. **Pilihan Google Font Pairing**: Pilih **Opsi A** (*Fraunces + Onest*), **Opsi B** (*Instrument Serif + Instrument Sans / Mohave*), atau **Opsi C** (*Bricolage Grotesque + Spline Sans*)?
2. **Batch Kredit Figma AI**: Mulai dengan **Batch Hemat (8 gambar)** atau **Batch Lengkap (16 gambar)**? *(Saat ini tool MCP Figma masih menunggu koneksi/otorisasi file Figma; beri tahu apakah mau langsung generate sekarang atau merombak UI/flow + `SplitText` terlebih dahulu lalu menyusul aset Figma.)*
