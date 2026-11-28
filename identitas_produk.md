# Identitas Produk & Arah Desain — LENTERA Studio

Dokumen ini menjadi acuan tunggal bagi arah visual, sistem logo, palet warna, tipografi, dan standar aset grafis **LENTERA Studio** (*Literasi, Numerasi, Terampil Berkarya*) untuk program **Digitalisasi Cerita Rakyat Nusantara**.

---

## 1. Ringkasan Identitas & Posisi Produk

LENTERA Studio adalah ruang berkarya berbasis web yang mengajak siswa mengubah cerita rakyat Nusantara—terutama kisah daerah yang jarang muncul di buku pelajaran—menjadi komik cetak dan cerita bersuara yang memuat fakta numerasi serta glosarium budaya.

### Persona Visual: Meja Cetak Nusantara
LENTERA Studio mengambil watak **meja gambar dan bengkel cetak buku cerita**, bukan antarmuka aplikasi gelap bergaya SaaS.
- **Terang dan hangat**: Permukaan kerja meniru kertas gambar dan kertas arsip agar mata nyaman saat menyusun panel, membaca naskah, dan mengecek komposisi warna ilustrasi.
- **Presisi dan taktil**: Pemisahan ruang mengandalkan garis batas tipis (`1px`), radius sudut kecil (`4px–6px`), serta penanda ukuran dan margin cetak yang jujur.
- **Fokus pada karya**: Kontrol studio selalu memberi panggung utama pada halaman komik, bukan bersaing dengan dekorasi antarmuka.

### Kepribadian Merek & Nada Bahasa (*Brand Voice*)
- **Hangat dan edukatif**: Menyapa siswa dan guru seperti pendamping bengkel kreatif, bukan sistem kaku.
- **Menghargai istilah lokal**: Menggunakan penulisan istilah daerah sesuai pelafalan aslinya, diikuti penjelasan singkat di glosarium.
- **Ringkas dan langsung**: Memakai kalimat aktif dalam huruf kalimat normal (*sentence case*). Hindari huruf kapital penuh (*all-caps*) sebagai hiasan UI, hindari kalimat pembuka klise, dan hindari tanda hubung panjang berulang.

---

## 2. Sistem Logo: Lentera Gunungan & Halaman Terbuka

Logo utama menggabungkan tiga unsur yang merangkum misi produk:
1. **Kubah Gunungan**: Siluet meruncing khas wayang Nusantara sebagai penanda akar budaya dan pembuka kisah.
2. **Nyala Lentera**: Titik cahaya berwarna Emas Kunyit di pusat kubah sebagai lambang literasi dan pencerahan pengetahuan.
3. **Halaman Terbuka**: Dua lembar halaman buku atau panel komik di bagian dasar yang menopang kubah, melambangkan ruang berkarya dan penerbitan digital.

### Varian Logo & Penggunaannya

| Varian | Komposisi | Penggunaan Utama |
| :--- | :--- | :--- |
| **Primary Lockup (Horizontal)** | Logomark (`36×36px`) + wordmark *LENTERA Studio* (`Fraunces` Bold) | Halaman pembuka (*Welcome Screen*), dokumentasi, presentasi lomba, dan kop materi publikasi. |
| **Compact Mark** | Logomark berdiri sendiri | Topbar editor studio, favicon peramban, dan ikon aplikasi (`24×24px` sampai `40×40px`). |
| **Stempel Cetak LENTERA** | Logomark di dalam segel lingkaran berbingkai putus-putus dengan label melingkar | Pengganti stiker `lencana-lentera` di katalog studio dan penanda keaslian pada hasil ekspor PNG/PDF. |
| **Monokrom Tinta** | Satu warna penuh `#171717` di kertas terang, atau `#FAF8F4` di latar gelap | Keperluan cetak hitam-putih, fotokopi lembar kerja siswa, dan stempel pratinjau. |

### Draf Konstruksi SVG Logomark (`viewBox="0 0 40 40"`, Konsep Cukil Gunungan & Cahaya)

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none">
  <!-- Siluet gunungan wayang + potongan negative-space cahaya 4-titik -->
  <path
    d="M 20 2.5 C 26 7.5 32.5 13.5 32.5 20.5 C 32.5 24 31.2 26.8 29.8 29 Q 25 27.6 20 29.8 Q 15 27.6 10.2 29 C 8.8 26.8 7.5 24 7.5 20.5 C 7.5 13.5 14 7.5 20 2.5 Z M 20 8.5 Q 22.8 15.4 28 18.2 Q 22.8 21 20 27.2 Q 17.2 21 12 18.2 Q 17.2 15.4 20 8.5 Z"
    fill="#1B4D3E"
    fill-rule="evenodd"
  />
  <!-- Nyala api lentera Emas Kunyit -->
  <path
    d="M 20 14.2 C 21.6 16.5 22.2 18 22.2 19.3 A 2.2 2.2 0 1 1 17.8 19.3 C 17.8 18 18.4 16.5 20 14.2 Z"
    fill="#D49A2A"
  />
  <!-- Pangkal halaman buku terbuka kiri & kanan -->
  <path
    d="M 6 30.8 Q 12.6 29.2 18.8 31.8 L 18.8 36.2 Q 12.6 33.8 6 35.4 Z"
    fill="#1B4D3E"
  />
  <path
    d="M 34 30.8 Q 27.4 29.2 21.2 31.8 L 21.2 36.2 Q 27.4 33.8 34 35.4 Z"
    fill="#1B4D3E"
  />
</svg>
```

### Aturan Ruang Aman, Ukuran Minimum & Larangan
- **Ruang aman (*clear space*)**: Sisakan ruang kosong minimal sebesar **25% lebar logomark** di keempat sisi logo (contoh: minimal `8px` untuk ikon `32px`).
- **Ukuran minimum**: `24×24px` untuk *Compact Mark* dan lebar `112px` untuk *Primary Lockup* agar bentuk nyala lentera dan garis halaman tetap terbaca jelas.
- **Larangan penggunaan**:
  - Jangan meregangkan atau mengubah rasio aspek logo.
  - Jangan menambahkan efek *drop-shadow* kabur, cahaya neon (*glow*), atau gradien pelangi/ungu.
  - Jangan menaruh versi penuh di atas foto atau ilustrasi ramai tanpa alas warna `#FAF8F4` atau `#FFFFFF`.

---

## 3. Sistem Warna (*Single Source of Truth*)

Bagian ini menyelaraskan perbedaan nilai warna yang sebelumnya tersebar di `src/app/globals.css`, `system_Design.md`, `src/lib/geometry.ts`, dan `src/data/stickers.ts`. Semua token di bawah menjadi acuan resmi berikutnya.

### A. Permukaan & Tinta Meja Cetak

| Token CSS | Hex | RGB | Peran & Pemakaian |
| :--- | :--- | :--- | :--- |
| `--desk` | `#ECE7DD` | `236, 231, 221` | Latar meja gambar (*artboard desk*) di belakang kanvas dengan titik grid `#D0C7B8`. |
| `--surface` | `#FAF8F4` | `250, 248, 244` | Permukaan panel kiri/kanan, topbar studio, dan latar halaman pembuka. |
| `--surface-card` | `#FFFFFF` | `255, 255, 255` | Kartu informasi, kolom input, kontrol putih bersih, dan isi balon dialog standar. |
| `--surface-alt` | `#F1ECE2` | `241, 236, 226` | Status hover ringan, tab tidak aktif, dan alas kontrol sekunder. |
| `--border` | `#E5E0D8` | `229, 224, 216` | Garis pemisah struktural `1px` pada panel, kartu, dan header. |
| `--border-strong` | `#D4CCC0` | `212, 204, 192` | Garis pemisah penekanan (seperti pembatas bagian atau garis fokus sekunder). |
| `--ink` | `#171717` | `23, 23, 23` | Tinta utama untuk teks, ikon, garis panel komik, balon dialog, dan kontur stiker. *(Menyeragamkan `#161614` dan `#1C1917` yang sebelumnya berbeda di kode.)* |
| `--muted` | `#5C574F` | `92, 87, 79` | Teks sekunder, subjudul keterangan, dan label ukuran/koordinat. *(Menggantikan `#635E55` di dokumen lama.)* |

### B. Warna Merek Utama

| Token CSS | Hex | RGB | Peran & Pemakaian |
| :--- | :--- | :--- | :--- |
| `--primary` | `#1B4D3E` | `27, 77, 62` | **Hijau Indigo Nusantara**: Tombol aksi utama, status aktif, tautan penting, dan sorotan ikon studio. Hover: `#153D31`. Tint halus latar: `rgba(27, 77, 62, 0.08)`. |
| `--seal` | `#B83B24` | `184, 59, 36` | **Merah Stempel**: Lencana cerita langka, peringatan pelanggaran *safe margin*, batas garis aman kanvas, dan aksen stempel cetak. Hover: `#982E1B`. |

### C. Palet Aksen Budaya Sekunder (Khusus Aset Kanvas & Wilayah)

Warna berikut dikhususkan untuk ilustrasi cerita, stiker SVG, penanda pulau di Atlas Nusantara, serta kotak fakta/teriakan pada komik. **Jangan dipakai sebagai warna tombol utama UI** agar hierarki aksi tetap tenang.

| Token CSS | Hex | RGB | Makna Visual & Contoh Penggunaan |
| :--- | :--- | :--- | :--- |
| `--accent-gold` | `#D49A2A` | `212, 154, 42` | **Emas Kunyit**: Nyala api logo lentera, mahkota tokoh, gunungan wayang, dan ornamen candi. |
| `--accent-sea` | `#0284C7` | `2, 132, 199` | **Biru Pesisir**: Ombak laut Maluku/Papua, aliran sungai, dan aksen kapal phinisi. |
| `--accent-teal` | `#0F766E` | `15, 118, 110` | **Toska Danau**: Cerita wilayah Kalimantan & Danau Toba, Pesut Mahakam, dan perairan pedalaman. |
| `--accent-wood` | `#9A3412` | `154, 52, 18` | **Soga Kayu**: Perahu tradisional, kayu ukir, latar Minahasa/Pasemah, dan warna tanah hangat. |
| `--accent-forest` | `#2D6A4F` | `45, 106, 79` | **Hijau Rimba**: Vegetasi tropis, daun sagu/kelapa, dan tokoh Buto Ijo. |

### D. Aturan Proporsi & Aksesibilitas
- **Proporsi 60-30-10 di layar editor**: 60% permukaan kertas hangat (`#ECE7DD` dan `#FAF8F4`), 30% permukaan kartu bersih dan garis tinta (`#FFFFFF`, `#E5E0D8`, `#171717`), dan maksimal 10% warna merek (`#1B4D3E` serta `#B83B24`).
- **Kontras WCAG AA**: Semua teks normal di atas `--surface` (`#FAF8F4`) dan `--surface-card` (`#FFFFFF`) harus memakai `--ink` (`#171717`), `--muted` (`#5C574F`), `--primary` (`#1B4D3E`), atau `--seal` (`#B83B24`) yang memenuhi rasio kontras minimal **4.5:1**.
- **Anti-AI-Slop**: Dilarang memakai warna ungu/violet, gradasi neon, atau latar gelap pekat di ruang kerja utama.

---

## 4. Sistem Tipografi

### A. Kombinasi Bawaan Resmi (*Editorial Cetak*)
Mengunci preset utama yang sudah aktif di `src/lib/typography.ts` dan `src/app/globals.css`:

| Peran | Nama Font | Weight | Pemakaian |
| :--- | :--- | :--- | :--- |
| **Display / Judul** | `Fraunces` *(Variable Serif)* | `600–800` | Judul utama Welcome Screen, nama studio, judul modal, dan judul sampul komik. |
| **Subjudul Editorial** | `Newsreader` *(Serif)* | `400–600` | Kalimat pengantar, subjudul halaman pembuka, kutipan moral, dan teks baca cerita. |
| **UI & Dialog Komik** | `Plus Jakarta Sans` | `400–700` | Tombol, tab, label kontrol, deskripsi fitur, serta isi balon dialog komik. |
| **Numerasi & Koordinat** | `JetBrains Mono` | `400–700` | Angka koordinat `X/Y/W/H`, rasio halaman, persentase whitespace, dan DPI (`tabular-nums`). |

Studio juga mempertahankan dua preset alternatif di pemilih font bagi siswa atau guru yang menginginkan karakter berbeda untuk komik mereka: **Broadside Ringkas** (`Libre Caslon Condensed + Literata + Figtree + IBM Plex Mono`) dan **Antologi Arsip** (`Brygada 1918 + Instrument Sans + Plus Jakarta Sans + JetBrains Mono`).

### B. Skala & Aturan Keterbacaan
- **Satuan fleksibel**: Antarmuka memakai `rem` dan `clamp()` (contoh judul utama: `clamp(1.75rem, 1.2rem + 2.2vw, 3rem)` dengan `line-height: 1.12`) agar tetap terbaca saat browser di-zoom hingga 200%.
- **Pembungkusan baris**: Heading (`h1`–`h3`) menggunakan `text-wrap: balance`; paragraf dan daftar menggunakan `text-wrap: pretty` dengan lebar maksimum bacaan `60ch`.
- **Tinggi tombol aman**: Kontrol UI memakai `min-block-size` (minimal `2.25rem`–`2.75rem`), bukan `height` kaku.
- **Sinkronisasi ekspor**: Proses ekspor Canvas 2× wajib memanggil `waitForCanvasFonts()` (`document.fonts.ready`) dan `resolveCanvasFontFamily()` sebelum merender teks agar posisi baris di PNG/PDF sama persis dengan pratinjau kanvas.

---

## 5. Standar Aset & Elemen Visual Studio

Standar aset disatukan mengacu pada gaya **Komik 2D Garis Tinta Konsisten** seperti pada `public/assets/folklore/timun-3.webp`.

### A. Ilustrasi Cerita (`public/assets/folklore/`)

**Audit kondisi saat ini:**
- Cerita *Timun Mas* (`timun-1.png` s.d. `timun-6.png`) memakai komik 2D *cel-shaded* garis tinta hitam tegas dan warna tropis cerah.
- *Malin Kundang* (`malin-1.png` s.d. `malin-4.png`) bergaya *storybook gouache* tanpa outline hitam, *Roro Jonggrang* (`roro-candi.png`) bergaya sketsa di atas perkamen tua, sedangkan 8 cerita langka dan *Danau Toba* belum memiliki ilustrasi PNG penuh.

**Spesifikasi produksi ilustrasi baru (untuk menyamakan seluruh 13 cerita):**
- **Gaya gambar**: Ilustrasi komik 2D *hand-drawn digital* bergaya `timun-3.png` dengan garis tinta `#171717` yang bersih dan konsisten, pewarnaan *cel-shaded* dua tingkat (warna dasar + satu lapis bayangan), latar tropis Nusantara yang cerah, ekspresi tokoh hidup, dan detail busana/arsitektur adat akurat sesuai daerah asal cerita.
- **Format & resolusi**: PNG atau WebP, sisi terpanjang minimal `1200px` (rasio `16:9` untuk adegan lanskap atau `4:3` untuk panel potret) agar tetap tajam saat diekspor ke PDF A4 2× (~192 DPI).
- **Kerangka prompt produksi ilustrasi**:
  > *"2D hand-drawn Indonesian comic book illustration matching clean black ink outlines and vibrant cel-shaded tropical colors, [deskripsi adegan & tokoh dengan busana adat daerah], [latar alam/arsitektur Nusantara spesifik], expressive character acting, no text, no speech bubbles, clean framing."*

### B. Stiker SVG Studio (`src/data/stickers.ts`)

**Masalah saat ini**: Dari 17 stiker SVG yang ada, 11 stiker terkurung bingkai lingkaran atau kotak (`ksatria`, `putri`, `buto-ijo`, `topeng-bali`, `naga-sungai`, `pesut-mahakam`, `kepiting-danau`, `perahu-papua`, `batu-maluku`, `gua-burung`, `umbi-kelapa`), sedangkan 5 lainnya *freeform* dan 1 berbentuk stempel.

**Aturan baru (*Freeform Ink Comic*):**
1. **Tanpa bingkai penutup acak**: Stiker karakter, latar, dan efek aksi harus berbentuk siluet bebas (*freeform* dengan latar transparan) agar menyatu alami di atas ilustrasi panel. Bingkai lingkaran hanya boleh dipakai pada stiker jenis stempel/lencana (`lencana-lentera`).
2. **Grid & ketebalan garis seragam**: `viewBox="0 0 120 120"`, garis kontur luar `stroke="#171717"` dengan `stroke-width="3"`, garis detail dalam `stroke-width="2"` atau `"2.5"`, disertai `stroke-linecap="round"` dan `stroke-linejoin="round"`.
3. **Pewarnaan dua kanal**: Setiap stiker menerima `primaryColor` dan `accentColor` yang nilai bawaannya mengambil warna dari Palet Resmi Bagian 3.
4. **Klasifikasi kategori aset**:
   - `karakter`: Tokoh rakyat, satwa mitologis, dan figur adat.
   - `latar`: Artefak budaya, rumah adat, kapal, candi, dan lanskap Nusantara.
   - `efek`: Efek suara/aksi komik dan stempel resmi `lencana-lentera`.
   - `ornamen` *(rencana pengembangan)*: Sudut bingkai ukiran Nusantara, pita judul babak, dan pembatas panel dekoratif tipis berwarna `--ink` dan `--accent-gold`.

### C. Balon Dialog & Kotak Narasi (`src/components/SpeechBubbleSvg.tsx`)

| Varian | Bentuk & Garis | Isi & Warna Bawaan | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Dialog (`speech`)** | Persegi sudut membulat (`rx <= 18`) + ekor lancip (`bl`, `br`, `tl`, `tr`, `none`) | Fill `#FFFFFF`, stroke `#171717` (`3px`) | Ucapan langsung tokoh di dalam panel. |
| **Pikiran (`thought`)** | Kapsul berpola garis putus-putus (`stroke-dasharray="7 4"`) + gelembung kecil | Fill `#FAF8F4`, stroke `#171717` (`3px`) | Monolog batin, doa, atau ingatan tokoh. |
| **Teriakan (`shout`)** | Poligon bergerigi 16 titik (*starburst*) | Fill `#FEF3C7`, stroke `#171717` (`3px`) | Adegan klimaks, seruan terkejut, atau efek dramatis. |
| **Narasi (`narration`)** | Kotak persegi sudut kecil (`rx="4"`), tanpa ekor | Fill `#FFFDF8` atau `#F1ECE2`, stroke `#171717` (`2.5px–3px`) | Keterangan waktu/tempat, pesan moral, dan fakta numerasi cerita. |

Aturan tipografi balon: teks rata tengah (`Plus Jakarta Sans` weight `700`), warna `#171717`, dengan jarak aman vertikal `14px` dari sisi yang memiliki ekor balon.

### D. Elemen Antarmuka, Panel Komik & Imprint Cetak
- **Ikon UI**: Gunakan `lucide-react` secara konsisten di seluruh tombol dan navigasi (ketebalan garis `1.75`–`2`). Jangan mencampur ikon emoji atau set ikon pihak ketiga lain di toolbar.
- **Bingkai panel komik**: Latar panel `#FFFDF8`, garis tepi `#171717` ketebalan `3px`, radius sudut `6px`, jarak antarpanel (*gutter*) standar `14px`, dan *safe margin* halaman `40px`.
- **Elevasi & sudut komponen UI**:
  - Komponen sidebar, kartu, dan tombol menggunakan permukaan datar dengan garis tepi `1px` (`#E5E0D8`) dan radius `4px` (`rounded-sm`) atau `6px` (`rounded-md`).
  - Modal dialog utama memakai garis tepi `#171717` dengan bayangan cetak tegas `8px 8px 0 #171717` tanpa blur berlebih.
- **Imprint cetak ekspor**: Footer hasil ekspor PNG dan PDF menampilkan nomor halaman (jika multi-halaman), nama pembuat, preset/ukuran piksel dalam font `JetBrains Mono` `10px` warna `#5C574F`, serta label identitas `LENTERA Studio`.

---

## 6. Rencana Sinkronisasi ke Kode (Tindak Lanjut)

Setelah dokumen ini disetujui, penyelarasan ke basis kode dilakukan secara bertahap pada berkas berikut:

| Berkas Target | Penyesuaian yang Diperlukan |
| :--- | :--- |
| [src/app/globals.css](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/app/globals.css) | Tambahkan token `--border-strong` dan palet aksen budaya sekunder (`--accent-gold`, `--accent-sea`, `--accent-teal`, `--accent-wood`, `--accent-forest`) agar tercatat resmi di CSS. |
| [system_Design.md](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/system_Design.md) | Sinkronkan tabel warna lama (`#161614`, `#635E55`, `#D4CCC0`) dan catatan font agar merujuk ke `identitas_produk.md`. |
| `src/components/LenteraLogo.tsx` *(baru)* | Implementasikan komponen logo SVG resmi (*Compact Mark* & *Primary Lockup*) beserta varian monokrom. |
| [src/components/WelcomeScreen.tsx](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/WelcomeScreen.tsx) & [src/components/StudioApp.tsx](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/components/StudioApp.tsx) | Ganti placeholder kotak huruf `L` di header Welcome Screen dan tambahkan *Compact Mark* di topbar studio. |
| [src/lib/geometry.ts](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/lib/geometry.ts) | Samakan `borderColor` panel bawaan dari `#1C1917` ke `#171717`. |
| [src/data/stickers.ts](file:///Users/aasp/Documents/01-Project/Personal/Web-App/lentera-studio/src/data/stickers.ts) | Ubah 11 stiker berbingkai menjadi siluet *freeform* bergaris `#171717`, perbarui `lencana-lentera` memakai mark Lentera Gunungan, dan tambahkan kategori `ornamen`. |
| `public/assets/folklore/` | Produksi batch ilustrasi komik 2D gaya `timun-3.png` untuk 8 cerita langka dan *Danau Toba*, lalu seragamkan gaya visual cerita klasik yang belum seragam. |
