# Katalog Komponen LENTERA Studio

Katalog ini memetakan seluruh halaman, section, komponen UI, dan file kode pada project **LENTERA Studio** (berlaku untuk commit `78c02bf`). Klik tautan file untuk langsung menuju baris kode terkait.

## Daftar Rute Halaman

| Rute | Halaman | File Entri |
|---|---|---|
| `/` | Halaman Awal & Studio Komik | [`src/app/page.tsx`](../../src/app/page.tsx) → [`AplikasiStudio.tsx:63`](../../src/components/AplikasiStudio.tsx#L63) |
| `/baca` | Rak Ruang Baca | [`src/app/baca/page.tsx:10`](../../src/app/baca/page.tsx#L10) |
| `/baca/[id]` | Detail Bacaan, Kuis & Kartu Baca | [`src/app/baca/[id]/page.tsx:23`](../../src/app/baca/%5Bid%5D/page.tsx#L23) |
| `/verifikasi` | Verifikasi Kartu Baca | [`src/app/verifikasi/page.tsx`](../../src/app/verifikasi/page.tsx) |

---

## A. Halaman Awal (`/`)

Dirender oleh [`WelcomeScreen`](../../src/components/LayarAwal.tsx#L2225) di [`LayarAwal.tsx`](../../src/components/LayarAwal.tsx).

### 1. Header & navigasi
- **File kode:** [`LayarAwal.tsx:2631`](../../src/components/LayarAwal.tsx#L2631)
- **Komponen & fungsi:**
  - Logo **LENTERA** (tombol gulir ke atas).
  - Navigasi desktop terpusat (*pill slider* animasi `Pratinjau`, `Template`, `Tanya Jawab`) dan tombol **Buka studio**.
  - Di mobile (`< md`): tombol hamburger pojok kanan membuka `<aside>` *slide-over* kanan berisi navigasi vertikal dan tombol **Buka studio**.

![Header & navigasi](img/01-awal-header.png)

### 2. Hero
- **File kode:** [`LayarAwal.tsx:2784`](../../src/components/LayarAwal.tsx#L2784)
- **Komponen & fungsi:**
  - `LightRays` ([`LayarAwal.tsx:714`](../../src/components/LayarAwal.tsx#L714)): latar sinar WebGL monokrom halus.
  - `DomeGallery` ([`LayarAwal.tsx:770`](../../src/components/LayarAwal.tsx#L770)): galeri gambar kubah 3D interaktif yang bisa diputar/digeser dan diklik untuk memilih template cerita.
  - `ShinyText` ([`LayarAwal.tsx:264`](../../src/components/LayarAwal.tsx#L264)) & `BlurText` ([`LayarAwal.tsx:236`](../../src/components/LayarAwal.tsx#L236)): badge dan judul utama hero.
  - Tombol CTA **Baca Cerita** (ke `/baca`), **Buka atlas cerita**, **Tulis cerita daerah**, dan centang izin simpan lokal otomatis.

![Hero](img/02-awal-hero.png)

### 3. Alur Studio
- **File kode:** [`LayarAwal.tsx:2902`](../../src/components/LayarAwal.tsx#L2902) (`id="pratinjau"`) → [`StudioWorkflowShowcase`](../../src/components/LayarAwal.tsx#L1664)
- **Komponen & fungsi:**
  - *Stepper* / slider otomatis 3 langkah (`01 kisah`, `02 kanvas`, `03 ekspor` di mobile) dengan `CountUp` ([`LayarAwal.tsx:1427`](../../src/components/LayarAwal.tsx#L1427)) dan `ClickSpark` ([`LayarAwal.tsx:1303`](../../src/components/LayarAwal.tsx#L1303)).
  - `CardSwap` ([`LayarAwal.tsx:1535`](../../src/components/LayarAwal.tsx#L1535)): tumpukan kartu pratinjau cerita bergantian di panggung mini-studio.

![Alur Studio](img/03-awal-alur-studio.png)

### 4. Galeri template
- **File kode:** [`LayarAwal.tsx:2936`](../../src/components/LayarAwal.tsx#L2936) (`id="template"`)
- **Komponen & fungsi:**
  - Filter pulau dan kartu cerita dengan `AnimatedContent` ([`LayarAwal.tsx:357`](../../src/components/LayarAwal.tsx#L357)), `SpotlightCard` ([`LayarAwal.tsx:316`](../../src/components/LayarAwal.tsx#L316)), dan `StoryCardImage` ([`LayarAwal.tsx:1372`](../../src/components/LayarAwal.tsx#L1372)).
  - Tombol **Pakai template** memuat cerita langsung ke kanvas Studio.

![Galeri template](img/04-awal-galeri-template.png)

### 5. FAQ (Tanya Jawab)
- **File kode:** [`LayarAwal.tsx:3094`](../../src/components/LayarAwal.tsx#L3094) (`id="tanya-jawab"`)
- **Komponen & fungsi:** Daftar akordeon pertanyaan umum yang bisa dibuka-tutup per item.

![FAQ](img/05-awal-faq.png)

### 6. Footer & CTA penutup
- **File kode:** [`LayarAwal.tsx:3198`](../../src/components/LayarAwal.tsx#L3198)
- **Komponen & fungsi:**
  - `Threads` ([`LayarAwal.tsx:730`](../../src/components/LayarAwal.tsx#L730)): latar animasi gelombang benang merah-putih.
  - Ajakan terakhir beserta tombol **Buka atlas** dan **Buka studio** (`Magnet`, [`LayarAwal.tsx:274`](../../src/components/LayarAwal.tsx#L274)).

![Footer & CTA penutup](img/06-awal-footer.png)

### 7. Dialog lanjutkan draf
- **File kode:** [`LayarAwal.tsx:3278`](../../src/components/LayarAwal.tsx#L3278)
- **Fungsi:** Modal konfirmasi saat membuka `/` jika masih ada draf tersimpan di `localStorage` dan pengguna sudah memberi izin simpan.

![Dialog lanjutkan draf](img/07-awal-dialog-draf.png)

---

## B. Studio Komik (`/`)

Dirender oleh [`StudioApp`](../../src/components/AplikasiStudio.tsx#L63) di [`AplikasiStudio.tsx`](../../src/components/AplikasiStudio.tsx) saat state `view === "studio"`.

### 1. Studio utuh
- **File kode:** [`AplikasiStudio.tsx:63`](../../src/components/AplikasiStudio.tsx#L63)
- **Fungsi:** Rangka utama studio, pengelola `history` (undo/redo), autosave, auto-fit zoom, serta tata letak responsif (*overlay* panel kiri/kanan pada layar `< lg`).

![Studio utuh](img/08-studio-utuh.png)

### 2. Topbar
- **File kode:** [`AplikasiStudio.tsx:501`](../../src/components/AplikasiStudio.tsx#L501)
- **Komponen & fungsi:** Bar atas dengan `overflow-x-auto` di mobile agar seluruh teks tombol tetap terbaca: **Awal**, pemilih cerita aktif, **Grid**, **Margin**, **Putar Cerita**, **Properti**, **Panduan**, dan **Ekspor**.

![Topbar](img/09-studio-topbar.png)

### 3. Panel kiri (`LeftSidebar`)
Dirender oleh [`LeftSidebar`](../../src/components/PanelKiri.tsx#L135) di [`PanelKiri.tsx`](../../src/components/PanelKiri.tsx).

- **Tab Cerita** ([`PanelKiri.tsx:570`](../../src/components/PanelKiri.tsx#L570)): Info cerita aktif, fakta numerasi, dan pustaka template Nusantara.
- **Tab Panel** ([`PanelKiri.tsx:650`](../../src/components/PanelKiri.tsx#L650)): Pilihan ukuran halaman (A4, Square, dll.), `PanelLayoutThumbnail` ([`PanelKiri.tsx:74`](../../src/components/PanelKiri.tsx#L74)) untuk grid panel, dan *swatch* warna kertas (`grid-cols-2`).
- **Tab Aset** ([`PanelKiri.tsx:838`](../../src/components/PanelKiri.tsx#L838)): Galeri gambar adegan per cerita, stiker adat Nusantara, dan unggah gambar lokal.
- **Tab Dialog / Teks** ([`PanelKiri.tsx:1051`](../../src/components/PanelKiri.tsx#L1051)): Tombol tambah balon percakapan, narasi, teriak, dan teks bebas.

![Panel kiri: Cerita](img/10-1-panel-kiri-cerita.png)
![Panel kiri: Panel](img/10-2-panel-kiri-panel.png)
![Panel kiri: Aset](img/10-3-panel-kiri-aset.png)
![Panel kiri: Dialog](img/10-4-panel-kiri-dialog.png)

### 4. Kanvas editor
- **File kode:** [`KanvasEditor.tsx:28`](../../src/components/KanvasEditor.tsx#L28) (`CanvasStage`) & [`BalonDialogSvg.tsx:99`](../../src/components/BalonDialogSvg.tsx#L99) (`SpeechBubbleSvg`)
- **Fungsi:** Menampilkan halaman komik, geser/ubah ukuran layer, edit teks inline, serta zoom interaktif via cubit 2 jari (*pinch*) dan `Ctrl/Cmd + Scroll` ([`AplikasiStudio.tsx:122`](../../src/components/AplikasiStudio.tsx#L122)).
- **Catatan:** Render ekspor PNG/PDF digambar ulang di `src/lib/eksporKanvas.ts`, sehingga perubahan bentuk balon atau layer perlu disinkronkan di kedua tempat.

![Kanvas](img/11-studio-kanvas.png)

### 5. Dock bawah (Undo/Zoom & Halaman/Misi)
- **File kode:** [`AplikasiStudio.tsx:688`](../../src/components/AplikasiStudio.tsx#L688)
- **Komponen & fungsi:**
  - **Dock Undo & Zoom** ([`AplikasiStudio.tsx:694`](../../src/components/AplikasiStudio.tsx#L694)): tombol Urungkan, Ulangi, Perkecil, Persentase Reset (`62%`), dan Perbesar; tampil ringkas di mobile maupun desktop.
  - **Dock Halaman & Misi** ([`AplikasiStudio.tsx:755`](../../src/components/AplikasiStudio.tsx#L755)): tab pindah halaman (`Hal 1`, `Hal 2`), hapus halaman, `+ Hal`, dan status `Misi X/4`.

![Dock undo & zoom](img/12-studio-dock-undo-zoom.png)
![Dock halaman & misi](img/13-studio-dock-halaman.png)

### 6. Panel kanan (`RightInspector`)
Dirender oleh [`RightInspector`](../../src/components/PanelKanan.tsx#L43) di [`PanelKanan.tsx`](../../src/components/PanelKanan.tsx).

- **Tab Properti** ([`PanelKanan.tsx:121`](../../src/components/PanelKanan.tsx#L121)): Pengaturan layer terpilih (posisi, ukuran, teks, bentuk balon, *input color* dengan bingkai kontras untuk warna gelap).
- **Tab Layer** ([`PanelKanan.tsx:587`](../../src/components/PanelKanan.tsx#L587)): Daftar urutan lapisan, pindah depan/belakang, duplikat, dan hapus.
- **Tab Misi** ([`PanelKanan.tsx:686`](../../src/components/PanelKanan.tsx#L686)): Metrik kanvas, checklist 4 pilar LENTERA, dan nama pembuat.

![Panel kanan: Properti](img/14-panel-kanan-properti.png)
![Panel kanan: Layer](img/15-panel-kanan-layer.png)
![Panel kanan: Misi](img/16-panel-kanan-misi.png)

### 7. Panel ekspor & proyek
- **File kode:** [`AplikasiStudio.tsx:1032`](../../src/components/AplikasiStudio.tsx#L1032)
- **Fungsi:** *Slide-over* kanan untuk unduh PDF A4, unduh PNG 2×, simpan/muat berkas JSON, reset kanvas, dan buka modal Catatan Teknis.

![Panel ekspor & proyek](img/17-studio-panel-ekspor.png)

### 8. Panduan & Agen AI LENTERA
- **File kode:** Pill pemicu di [`PanduanStudio.tsx:67`](../../src/components/PanduanStudio.tsx#L67) (`StudioGuideAssistant`), panel **Agen AI LENTERA** aktif di [`AplikasiStudio.tsx:894`](../../src/components/AplikasiStudio.tsx#L894)
- **Fungsi:** Asisten interaktif berbasis aturan lokal (`buildAiGuideReply`, [`AplikasiStudio.tsx:156`](../../src/components/AplikasiStudio.tsx#L156)) yang membaca misi, cerita aktif, dan kondisi kanvas, dilengkapi tanya-jawab cepat serta tombol aksi langsung (`Dialog`, `Stiker`, `Misi`).

![Panduan studio](img/18-studio-panduan.png)

---

## C. Modal (Pop-up di Studio & Halaman Awal)

### 1. Atlas Nusantara & Tulis cerita daerah
- **File kode:** [`ModalAtlasNusantara.tsx:235`](../../src/components/ModalAtlasNusantara.tsx#L235) (`NusantaraAtlasModal`) & [`PetaNusantara.tsx:78`](../../src/components/PetaNusantara.tsx#L78) (`NusantaraMap`)
- **Komponen & fungsi:**
  - **Mode Peta cerita:** Peta SVG Nusantara interaktif (13 cerita terpetakan), chip filter pulau berhitung, tombol perbesar peta, detail cerita dengan `renderFormattedNumbers`, dan kartu latihan hitungan cerita.
  - **Mode Tulis cerita daerah:** Form naskah buatan sendiri dengan pratinjau langsung kerangka komik 2 halaman A4.

![Atlas Nusantara](img/20-modal-atlas.png)
![Tulis cerita daerah](img/21-modal-cerita-daerah.png)

### 2. Baca cerita
- **File kode:** [`ModalBacaCerita.tsx:43`](../../src/components/ModalBacaCerita.tsx#L43) (`StoryReaderModal`)
- **Fungsi:** Pratinjau seluruh halaman komik, tampilan naskah, dan pembacaan suara (TTS Indonesia).

![Baca cerita](img/22-modal-baca-cerita.png)

### 3. Catatan teknis
- **File kode:** [`ModalCatatanTeknis.tsx:15`](../../src/components/ModalCatatanTeknis.tsx#L15) (`RplShowcaseModal`)
- **Fungsi:** Informasi arsitektur aplikasi dan inspeksi struktur JSON dokumen aktif.

![Catatan teknis](img/23-modal-catatan-teknis.png)

---

## D. Halaman Ruang Baca & Verifikasi

### 1. Rak Ruang Baca (`/baca`)
- **File kode:** [`src/app/baca/page.tsx:10`](../../src/app/baca/page.tsx#L10) (`RakBacaPage`)
- **Data terkait:** [`src/data/bacaan.ts`](../../src/data/bacaan.ts) (`BACAAN`, `hitungKata`) & [`src/data/ceritaRakyat.ts`](../../src/data/ceritaRakyat.ts) (`FOLKLORE_STORIES`, `FOLKLORE_IMAGES`)
- **Komponen & fungsi:**
  - Header sticky ([`src/app/baca/page.tsx:24`](../../src/app/baca/page.tsx#L24)): logo **BONBORI**, tautan **Halaman awal** (`/`), dan tombol **Buka studio** (`/`).
  - `SpotlightCard` ([`RuangBaca.tsx:6`](../../src/components/RuangBaca.tsx#L6)): kartu interaktif dengan efek sorotan cahaya untuk *featured banner* (`Pilihan Utama`, [`src/app/baca/page.tsx:76`](../../src/app/baca/page.tsx#L76)) dan grid seluruh cerita rakyat ([`src/app/baca/page.tsx:117`](../../src/app/baca/page.tsx#L117)) lengkap dengan sampul, daerah asal, dan estimasi jumlah kata.

### 2. Detail Bacaan, Kuis & Kartu Baca (`/baca/[id]`)
- **File kode:** [`src/app/baca/[id]/page.tsx:23`](../../src/app/baca/%5Bid%5D/page.tsx#L23) (`BacaCeritaPage`)
- **Data & API terkait:** [`src/data/bacaan.ts`](../../src/data/bacaan.ts), [`src/data/ceritaRakyat.ts`](../../src/data/ceritaRakyat.ts), [`src/app/api/kuis/mulai/route.ts`](../../src/app/api/kuis/mulai/route.ts), [`src/app/api/kuis/kirim/route.ts`](../../src/app/api/kuis/kirim/route.ts), dan [`src/lib/kartuBaca.ts`](../../src/lib/kartuBaca.ts)
- **Komponen & fungsi:**
  - `TombolDengarkan` ([`RuangBaca.tsx:48`](../../src/components/RuangBaca.tsx#L48)): pemutar suara naskah cerita per paragraf (Web Speech API `id-ID`).
  - Galeri hingga 3 gambar adegan, teks lengkap paragraf bacaan, glosarium istilah daerah, daftar sumber cerita, dan tautan **Jadikan komik di Studio** (`/?cerita=<id>`).
  - `KuisBaca` ([`KuisBaca.tsx:30`](../../src/components/KuisBaca.tsx#L30)): kuis 3 soal pemahaman + 2 soal numerasi yang terhubung ke `/api/kuis/mulai` dan `/api/kuis/kirim`.
  - `KartuBaca` ([`KartuBaca.tsx:32`](../../src/components/KartuBaca.tsx#L32)): sertifikat/kartu digital dengan QR & token verifikasi setelah lulus kuis.

### 3. Verifikasi Kartu Baca (`/verifikasi`)
- **File kode:** [`src/app/verifikasi/page.tsx`](../../src/app/verifikasi/page.tsx)
- **Komponen & fungsi:** Form input/tempel tautan atau token `#k=...` yang memanggil `POST /api/kuis/verifikasi` dan menampilkan status keaslian kartu (`Kartu ASLI` beserta nama, kelas, judul cerita, skor, dan tanggal, atau `Kartu TIDAK SAH`).

---

## E. Komponen Kecil & Efek Visual (`LayarAwal.tsx`)

| Komponen | Lokasi | Fungsi |
|---|---|---|
| `BlurText` | [`LayarAwal.tsx:236`](../../src/components/LayarAwal.tsx#L236) | Judul muncul bertahap dari buram |
| `ShinyText` | [`LayarAwal.tsx:264`](../../src/components/LayarAwal.tsx#L264) | Efek kilau cahaya pada teks badge |
| `Magnet` | [`LayarAwal.tsx:274`](../../src/components/LayarAwal.tsx#L274) | Tombol tertarik halus ke arah kursor |
| `SpotlightCard` | [`LayarAwal.tsx:316`](../../src/components/LayarAwal.tsx#L316) | Kartu dengan sorotan cahaya mengikuti kursor |
| `AnimatedContent` | [`LayarAwal.tsx:357`](../../src/components/LayarAwal.tsx#L357) | Animasi masuk elemen saat digulir |
| `StarBorder` | [`LayarAwal.tsx:403`](../../src/components/LayarAwal.tsx#L403) | Bingkai tombol dengan kilauan tepi |
| `LightRays` | [`LayarAwal.tsx:714`](../../src/components/LayarAwal.tsx#L714) | Latar sinar WebGL di Hero |
| `Threads` | [`LayarAwal.tsx:730`](../../src/components/LayarAwal.tsx#L730) | Latar gelombang benang di Footer |
| `DomeGallery` | [`LayarAwal.tsx:770`](../../src/components/LayarAwal.tsx#L770) | Galeri kubah gambar 3D di Hero |
| `DecryptedText` | [`LayarAwal.tsx:1209`](../../src/components/LayarAwal.tsx#L1209) | Efek teks acak sebelum terbaca penuh |
| `ClickSpark` | [`LayarAwal.tsx:1303`](../../src/components/LayarAwal.tsx#L1303) | Percikan partikel saat klik |
| `StoryCardImage` | [`LayarAwal.tsx:1372`](../../src/components/LayarAwal.tsx#L1372) | Gambar kartu cerita di galeri template |
| `CountUp` | [`LayarAwal.tsx:1427`](../../src/components/LayarAwal.tsx#L1427) | Angka berhitung naik otomatis |
| `TiltedCard` | [`LayarAwal.tsx:1470`](../../src/components/LayarAwal.tsx#L1470) | Efek kartu miring 3D saat hover |
| `CardSwap` | [`LayarAwal.tsx:1535`](../../src/components/LayarAwal.tsx#L1535) | Slider tumpukan kartu bergantian |
| `StudioWorkflowShowcase` | [`LayarAwal.tsx:1664`](../../src/components/LayarAwal.tsx#L1664) | Demo interaktif 3 langkah Alur Studio |
