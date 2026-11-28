# Riset Live Pryzm.design & Rencana Layout LENTERA Studio

Dokumen ini merangkum hasil riset live terhadap `https://pryzm.design/?ref=saaspo.com` (mencakup halaman utama `/`, `/studio`, `/lab`, `/flow`, dan `/gallery`) serta menerjemahkan pola tata letak, hierarki informasi, dan ergonominya ke dalam **LENTERA Studio** (`LayarAwal.tsx`, `page.tsx`/`AplikasiStudio.tsx`, `PanelKiri.tsx`, dan `PanelKanan.tsx`) menggunakan **Jakob's Law**, **Hick's Law**, dan **Fitts's Law**.

> **Batasan Identitas Visual (`identitas_produk.md`)**
> Pryzm.design mengusung estetika *dark-first* (`#000000` / `#141414`), sedangkan LENTERA Studio mengunci persona **Meja Cetak Nusantara** (terang, kertas arsip `#FAF8F4` / `#ECE7DD`, tinta `#171717`, Hijau Indigo `#1B4D3E`, Merah Stempel `#B83B24`, Emas Kunyit `#D49A2A`, font `Fraunces` + `Newsreader` + `Plus Jakarta Sans` + `JetBrains Mono`). Adaptasi ini mengambil **arsitektur layout dan interaksi**, bukan warna gelapnya.

---

## 1. Temuan Riset Live (`https://pryzm.design/?ref=saaspo.com`)

### A. Halaman Utama (`/`)
1. **Sticky Navigation (`64px`)**: Kiri wordmark + 3 tautan utama; kanan 2 aksi (`Open studio` kontras tinggi + `Sign in` sekunder).
2. **Hero Split dengan 2 CTA Jelas**: Latar visual karya bergerak di kanvas, dipasangkan dengan *announcement pill* singkat, H1 tegas, subjudul pendek, dan hanya 2 tombol aksi (primer kontras tinggi + sekunder bertepi).
3. **Studio Preview Frame**: Seksi pratinjau ruang kerja di dalam bingkai jendela rapi (`rounded-2xl`) dengan 1 ajakan langsung masuk ke studio.
4. **Remix Gallery ("Never start from a blank canvas")**: Daftar template siap pakai dengan *filter pill* kategori, *badge* penanda tingkat (`PRO`/`LAB`), deskripsi ringkas, dan tag komponen/efek.
5. **Output / Embed Showcase**: Menunjukkan hasil akhir yang bisa langsung dipakai (komponen kode / hasil ekspor), bukan sekadar fitur mentah.
6. **FAQ 2-Kolom Sticky & Pre-Footer**: Judul besar di kolom kiri yang tertahan (*sticky*), daftar tanya-jawab di kolom kanan dengan pemisah garis tipis, ditutup CTA singkat.

### B. Workspace (`/studio`, `/lab`, `/flow`, `/gallery`)
1. **`/studio`**:
   - **Left Rail dapat diciutkan**: Beralih mulus antara daftar berlabel penuh dan *icon-only rail* tipis.
   - **Effects Visual Drawer**: Pilihan gaya ditampilkan dengan pratinjau visual kotak, bukan teks daftar panjang.
   - **Right Props Accordion**: 14 modul pengaturan ditutup secara default (*collapsed*) agar pengguna pemula tidak kewalahan.
   - **Export Slide-Over Sheet**: Seluruh format ekspor (`PNG`, `MP4/WEBM/AV1`, `Embed Code`) dirapikan ke dalam panel geser kanan, bukan menjejalkan tombol di topbar.
   - **Cacat yang ditemukan & dihindari**: Saat sidebar kiri terbuka di layar desktop sedang, tombol topbar Pryzm (`Animate`, rasio aspek, `Export`) saling menumpuk/terpotong. LENTERA mencegahnya lewat topbar 3-zona ringkas.
2. **`/lab`**: Menggabungkan daftar `Layers` (drag, mata/visibilitas, kunci, hapus) langsung di sisi kanan bersama properti objek.
3. **`/flow`**: Memakai **Floating Bottom-Left Canvas Controls** (`Zoom %`, `Fit`, `Undo/Redo`) + petunjuk interaksi satu baris langsung di tepi kanvas kerja.
4. **`/gallery`**: Bilah *filter pill* di atas grid kartu 2 kolom untuk mempercepat pencarian inspirasi.

---

## 2. Tabel Translasi ke LENTERA Studio (Meja Cetak Nusantara)

| Pola Pryzm | Adaptasi di LENTERA Studio | Berkas Target |
| :--- | :--- | :--- |
| Sticky header `64px` + 2 CTA Hero | Sticky header (`Pratinjau`, `Template Cerita`, `Tanya Jawab`, Font, `Buka studio`) + Hero Komik Timun Mas dengan pill `13 cerita rakyat · 8 kisah langka Nusantara` dan 2 CTA (`48px`). | [LayarAwal.tsx](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/LayarAwal.tsx) |
| Studio Preview Window | Bingkai jendela *Meja Cetak A4* berisi 3 langkah alur berkarya + CTA `Masuk ke meja kerja`. | [LayarAwal.tsx](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/LayarAwal.tsx) |
| Remix Gallery + Filter Pill | Galeri *Mulai dari Template Cerita* dengan filter (`Semua`, `Kisah Langka`, `Cerita Klasik`), badge `Langka` (`#B83B24`), dan tombol 1-klik `Pakai template`. | [LayarAwal.tsx](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/LayarAwal.tsx), [AplikasiStudio.tsx](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/AplikasiStudio.tsx) |
| FAQ 2-Kolom + Pre-Footer | Tanya jawab 2 kolom (tanpa login/privasi lokal, ekspor 2×, 4 pilar LENTERA, penggunaan kelas) + penutup ringkas. | [LayarAwal.tsx](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/LayarAwal.tsx) |
| Topbar Anti-Clipping + Export Slide-Over Sheet | Topbar dipangkas dari 16+ kontrol menjadi **3 Zona** (`Awal & Atlas` \| `Grid · Margin · Putar Cerita` \| `Properti · Panduan · Ekspor`). Semua opsi PNG, PDF, JSON, Font, Reset, dan Info RPL masuk ke *Slide-Over Sheet*. | [AplikasiStudio.tsx](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/AplikasiStudio.tsx) |
| Floating Canvas Dock (`/flow`) | `Undo`, `Redo`, `Zoom -`, `62%` (klik untuk reset pas layar), dan `Zoom +` dipindah ke dock melayang di kiri-bawah kanvas agar dekat dengan area edit. | [AplikasiStudio.tsx](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/AplikasiStudio.tsx) |
| Collapsible Left Rail + Visual Presets | `PanelKiri` selalu menampilkan *Icon Rail* `56px` (`Cerita`, `Panel`, `Aset`, `Dialog`) yang membuka *Drawer* `288px`. Tab `Panel` punya skema grid mini + accordion `Pengaturan presisi`; tab `Aset` dipecah menjadi sub-tab `Ilustrasi \| Stiker \| Unggah`. | [PanelKiri.tsx](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/PanelKiri.tsx) |
| Top Tabs + Collapsed Technical Props | `PanelKanan` memakai 3 tab di atas (`Properti \| Layer \| Misi`). Di tab `Properti`, `Konten & Gaya` terbuka default sementara `Geometri & Numerasi` terlipat dalam accordion. | [PanelKanan.tsx](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/PanelKanan.tsx) |

---

## 3. Matriks Penerapan Hukum UX (Jakob's, Hick's, Fitts's Law)

### 1. Jakob's Law (Kebiasaan Mental Pengguna)
- Pengguna alat kreatif dan web modern terbiasa dengan:
  - Header sticky `64px` dengan brand di kiri dan CTA utama di kanan (`LayarAwal.tsx`).
  - *Left Icon Rail* permanen yang memperluas drawer saat diklik (`PanelKiri.tsx`), meniru Figma/Canva/Pryzm.
  - Inspektur kanan dengan tab di puncak (`Properti`, `Layer`, `Misi`) dan bukan pembagian paksa vertikal 60/40 (`PanelKanan.tsx`).
  - *Slide-over Export Sheet* dari sisi kanan untuk aksi simpan dan ekspor (`AplikasiStudio.tsx`).

### 2. Hick's Law (Memangkas Waktu Pengambilan Keputusan)
- **Hero (`LayarAwal.tsx`)**: Hanya 2 tombol aksi (primer `#1B4D3E` dan sekunder bertepi `#171717`).
- **Galeri Template**: Filter 3 opsi (`Semua`, `Kisah Langka`, `Cerita Klasik`) membatasi tampilan menjadi maksimal 6 kartu pilihan cepat daripada langsung melempar pengguna ke kanvas kosong.
- **Topbar (`AplikasiStudio.tsx`)**: Diringkas dari 16+ kontrol sejajar menjadi 3 zona (7 tombol inti) sehingga tidak ada kebingungan visual maupun tabrakan tata letak.
- **Progressive Disclosure (`PanelKiri.tsx` & `PanelKanan.tsx`)**:
  - Slider teknis (`Skala grid`, `Jarak panel`, `Margin aman`, `Snap`) disembunyikan dalam accordion `Pengaturan presisi`.
  - Tab `Aset` dipecah menjadi 3 sub-tab (`Ilustrasi`, `Stiker`, `Unggah`) sehingga daftar stiker dan ilustrasi tidak menumpuk panjang.
  - Koordinat numerik (`X/Y/W/H`, rotasi, opasitas) ditempatkan di accordion terlipat di bawah kontrol dialog/gaya.

### 3. Fitts's Law (Ukuran Target, Kedekatan, dan Pencegahan Salah Klik)
- **Ukuran Target Minimum**:
  - CTA Hero `min-block-size: 48px` (`3rem`).
  - Tombol Icon Rail kiri `48px` tinggi × `56px` lebar.
  - Tombol header, dock kanvas, `P1`–`Pn`, baris layer, dan aksi properti minimal `36px–44px` (`min-h-[36px]` s.d. `min-h-[44px]`).
- **Kedekatan Kontrol (*Proximity*)**:
  - `Undo`, `Redo`, dan `Zoom` ditempatkan di dock melayang kiri-bawah kanvas agar jarak tempuh kursor dari tengah kanvas sangat pendek.
  - Tombol `P1`–`Pn` (`Paskan ke panel`) diletakkan langsung di tab `Properti` agar elemen bisa masuk ke panel dalam 1 klik.
- **Pemisahan Aksi Berbahaya**:
  - Tombol `Duplikat` dan `Hapus` (`#B83B24`) diberi jarak pemisah yang jelas di header `Properti` untuk mencegah penghapusan tidak sengaja.
