# Katalog Komponen LENTERA Studio

App hanya punya satu rute (`/`). `src/app/page.tsx` merender `AplikasiStudio.tsx`, yang berpindah antara **Halaman Awal** dan **Studio**.
Klik nama file untuk membuka baris yang perlu diedit. Nomor baris berlaku untuk commit `e7637a7`.

## A. Halaman Awal

### Header & navigasi
- **Edit di:** [`LayarAwal.tsx:2595`](../../src/components/LayarAwal.tsx#L2595)
- **Fungsi:** Logo, menu Pratinjau / Template / Tanya Jawab, tombol Buka studio.

![Header & navigasi](img/01-awal-header.png)

### Hero
- **Edit di:** [`LayarAwal.tsx:2672`](../../src/components/LayarAwal.tsx#L2672)
- **Fungsi:** Latar galeri kubah, judul, tombol atlas dan cerita daerah, centang simpan otomatis.

![Hero](img/02-awal-hero.png)

### Alur Studio
- **Edit di:** [`LayarAwal.tsx:2787`](../../src/components/LayarAwal.tsx#L2787)
- **Fungsi:** Demo tiga langkah. Isinya komponen `StudioWorkflowShowcase` (baris 1629).

![Alur Studio](img/03-awal-alur-studio.png)

### Galeri template
- **Edit di:** [`LayarAwal.tsx:2819`](../../src/components/LayarAwal.tsx#L2819)
- **Fungsi:** Filter dan kartu cerita. Tombol Pakai template membuka studio.

![Galeri template](img/04-awal-galeri-template.png)

### FAQ
- **Edit di:** [`LayarAwal.tsx:2962`](../../src/components/LayarAwal.tsx#L2962)
- **Fungsi:** Daftar tanya jawab yang bisa dibuka-tutup.

![FAQ](img/05-awal-faq.png)

### Footer & CTA penutup
- **Edit di:** [`LayarAwal.tsx:3067`](../../src/components/LayarAwal.tsx#L3067)
- **Fungsi:** Ajakan terakhir, tombol atlas dan studio.

![Footer & CTA penutup](img/06-awal-footer.png)

### Dialog lanjutkan draf
- **Edit di:** [`LayarAwal.tsx:3111`](../../src/components/LayarAwal.tsx#L3111)
- **Fungsi:** Muncul jika ada draf tersimpan dan pengguna sudah memberi izin simpan.

![Dialog lanjutkan draf](img/07-awal-dialog-draf.png)

## B. Studio

### Studio utuh
- **Edit di:** [`AplikasiStudio.tsx:57`](../../src/components/AplikasiStudio.tsx#L57)
- **Fungsi:** Rangka studio. Menyusun semua panel dan menyimpan state tampilan.

![Studio utuh](img/08-studio-utuh.png)

### Topbar
- **Edit di:** [`AplikasiStudio.tsx:358`](../../src/components/AplikasiStudio.tsx#L358)
- **Fungsi:** Kembali ke awal, ganti cerita, Grid, Margin, Putar Cerita, Properti, Panduan, Ekspor.

![Topbar](img/09-studio-topbar.png)

### Panel kiri: Cerita
- **Edit di:** [`PanelKiri.tsx:570`](../../src/components/PanelKiri.tsx#L570)
- **Fungsi:** Info cerita aktif dan pustaka template.

![Panel kiri: Cerita](img/10-1-panel-kiri-cerita.png)

### Panel kiri: Panel
- **Edit di:** [`PanelKiri.tsx:650`](../../src/components/PanelKiri.tsx#L650)
- **Fungsi:** Ukuran halaman, susunan panel, warna kertas.

![Panel kiri: Panel](img/10-2-panel-kiri-panel.png)

### Panel kiri: Aset
- **Edit di:** [`PanelKiri.tsx:838`](../../src/components/PanelKiri.tsx#L838)
- **Fungsi:** Ilustrasi, stiker, dan unggah gambar.

![Panel kiri: Aset](img/10-3-panel-kiri-aset.png)

### Panel kiri: Dialog
- **Edit di:** [`PanelKiri.tsx:1051`](../../src/components/PanelKiri.tsx#L1051)
- **Fungsi:** Tambah balon dialog dan teks.

![Panel kiri: Dialog](img/10-4-panel-kiri-dialog.png)

### Kanvas
- **Edit di:** [`KanvasEditor.tsx:28`](../../src/components/KanvasEditor.tsx#L28)
- **Fungsi:** Menampilkan halaman komik; geser dan ubah ukuran elemen.

![Kanvas](img/11-studio-kanvas.png)

### Dock undo & zoom
- **Edit di:** [`AplikasiStudio.tsx:529`](../../src/components/AplikasiStudio.tsx#L529)
- **Fungsi:** Urungkan, ulangi, perbesar dan perkecil.

![Dock undo & zoom](img/12-studio-dock-undo-zoom.png)

### Dock halaman & misi
- **Edit di:** [`AplikasiStudio.tsx:588`](../../src/components/AplikasiStudio.tsx#L588)
- **Fungsi:** Pindah, tambah, hapus halaman; buka status misi.

![Dock halaman & misi](img/13-studio-dock-halaman.png)

### Panel kanan: Properti
- **Edit di:** [`PanelKanan.tsx:121`](../../src/components/PanelKanan.tsx#L121)
- **Fungsi:** Atur elemen terpilih. Screenshot menampilkan keadaan tanpa elemen terpilih.

![Panel kanan: Properti](img/14-panel-kanan-properti.png)

### Panel kanan: Layer
- **Edit di:** [`PanelKanan.tsx:587`](../../src/components/PanelKanan.tsx#L587)
- **Fungsi:** Daftar dan urutan lapisan.

![Panel kanan: Layer](img/15-panel-kanan-layer.png)

### Panel kanan: Misi
- **Edit di:** [`PanelKanan.tsx:686`](../../src/components/PanelKanan.tsx#L686)
- **Fungsi:** Metrik halaman, 4 misi LENTERA, nama pembuat.

![Panel kanan: Misi](img/16-panel-kanan-misi.png)

### Panel ekspor & proyek
- **Edit di:** [`AplikasiStudio.tsx:728`](../../src/components/AplikasiStudio.tsx#L728)
- **Fungsi:** Unduh PDF/PNG, simpan/muat JSON, reset, info teknis.

![Panel ekspor & proyek](img/17-studio-panel-ekspor.png)

### Panduan studio
- **Edit di:** [`PanduanStudio.tsx:66`](../../src/components/PanduanStudio.tsx#L66)
- **Fungsi:** Tab Saran dan Tur singkat.

![Panduan studio](img/18-studio-panduan.png)

## C. Modal (pop-up)

### Atlas Nusantara
- **Edit di:** [`ModalAtlasNusantara.tsx:52`](../../src/components/ModalAtlasNusantara.tsx#L52)
- **Fungsi:** Pilih cerita lewat peta atau daftar. Peta ada di `PetaNusantara.tsx:78`.

![Atlas Nusantara](img/20-modal-atlas.png)

### Tulis cerita daerah
- **Edit di:** [`ModalAtlasNusantara.tsx:52`](../../src/components/ModalAtlasNusantara.tsx#L52)
- **Fungsi:** Mode kedua di modal yang sama: form cerita buatan sendiri.

![Tulis cerita daerah](img/21-modal-cerita-daerah.png)

### Baca cerita
- **Edit di:** [`ModalBacaCerita.tsx:43`](../../src/components/ModalBacaCerita.tsx#L43)
- **Fungsi:** Pratinjau halaman, naskah, dan suara.

![Baca cerita](img/22-modal-baca-cerita.png)

### Catatan teknis
- **Edit di:** [`ModalCatatanTeknis.tsx:15`](../../src/components/ModalCatatanTeknis.tsx#L15)
- **Fungsi:** Penjelasan cara kerja dan struktur JSON. Dibuka dari panel ekspor.

![Catatan teknis](img/23-modal-catatan-teknis.png)

## D. Komponen kecil tanpa screenshot sendiri

Semua ada di `LayarAwal.tsx`, kecuali yang disebut lain. Hasilnya terlihat di dalam screenshot bagian A.

| Komponen | Baris | Fungsi |
|---|---|---|
| `BlurText` | [`206`](../../src/components/LayarAwal.tsx#L206) | Judul muncul dari buram |
| `ShinyText` | [`234`](../../src/components/LayarAwal.tsx#L234) | Teks berkilau |
| `Magnet` | [`244`](../../src/components/LayarAwal.tsx#L244) | Tombol tertarik ke kursor |
| `SpotlightCard` | [`286`](../../src/components/LayarAwal.tsx#L286) | Kartu dengan sorot cahaya |
| `AnimatedContent` | [`327`](../../src/components/LayarAwal.tsx#L327) | Animasi masuk saat digulir |
| `StarBorder` | [`368`](../../src/components/LayarAwal.tsx#L368) | Bingkai tombol bercahaya |
| `LightRays` | [`680`](../../src/components/LayarAwal.tsx#L680) | Latar sinar di hero |
| `Threads` | [`697`](../../src/components/LayarAwal.tsx#L697) | Latar benang di footer |
| `DomeGallery` | [`736`](../../src/components/LayarAwal.tsx#L736) | Galeri kubah 3D di hero |
| `DecryptedText` | [`1171`](../../src/components/LayarAwal.tsx#L1171) | Efek teks acak lalu terbaca |
| `ClickSpark` | [`1265`](../../src/components/LayarAwal.tsx#L1265) | Percikan saat klik |
| `StoryCardImage` | [`1334`](../../src/components/LayarAwal.tsx#L1334) | Gambar kartu cerita |
| `CountUp` | [`1392`](../../src/components/LayarAwal.tsx#L1392) | Angka berhitung naik |
| `TiltedCard` | [`1435`](../../src/components/LayarAwal.tsx#L1435) | Kartu miring |
| `CardSwap` | [`1500`](../../src/components/LayarAwal.tsx#L1500) | Tumpukan kartu bergantian |
| `StudioWorkflowShowcase` | [`1629`](../../src/components/LayarAwal.tsx#L1629) | Demo Alur Studio |

- [`BalonDialogSvg.tsx:99`](../../src/components/BalonDialogSvg.tsx#L99) (`SpeechBubbleSvg`): gambar balon dialog di kanvas.
- [`PanelKiri.tsx:74`](../../src/components/PanelKiri.tsx#L74) (`PanelLayoutThumbnail`): ikon pilihan susunan panel.
- [`FlexCarousel.tsx`](../../src/components/FlexCarousel.tsx): tidak diimpor file lain di `src/`, jadi mengeditnya tidak mengubah tampilan.

Tampilan kanvas juga digambar ulang untuk ekspor di `src/lib/`. Perubahan tampilan balon atau layer perlu diterapkan di keduanya.
