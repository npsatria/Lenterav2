# User Flow LENTERA Studio (Guided & Spacious Experience)

Dokumen ini menjelaskan rancangan ulang alur pengguna di LENTERA Studio agar pengunjung pertama mendapat ruang pandang yang lega dan arahan bertahap seperti di Figma atau Wonder.design, lalu bisa bekerja langsung di kanvas komik tanpa gangguan kontrol teknis yang menumpuk.

---

## 1. Diagram Alur Pengguna

```mermaid
flowchart TD
    A["Pengguna membuka web LENTERA Studio"] --> B{"Cek localStorage browser"}
    B -->|"Kosong (pengguna baru)"| C["Stage 0: Welcome Screen lapang"]
    B -->|"Ada lentera-studio-doc-v1"| D["Stage 0: Welcome Screen + Popup Draft Lama"]

    D -->|"Klik Lanjutkan Karya Terakhir"| M["Stage 1: Meja Studio (muat draft dari localStorage)"]
    D -->|"Klik Mulai Cerita Baru"| C

    C --> E["Story Guide menyapa dengan 3 jalur awal"]
    E --> F["1. Jelajahi Cerita Langka Nusantara"]
    E --> G["2. Angkat Cerita Daerah Sendiri"]
    E --> H["3. Lewati ke Meja Studio"]

    F --> I["Atlas Nusantara: pilih Pulau & Cerita Langka"]
    G --> J["Wizard Cerita Daerah: isi Judul, Wilayah, Sumber Lisan, Fakta"]
    I --> K["Muat template komik multi-halaman ke kanvas"]
    J --> K

    K --> M
    H --> M

    M --> N{"Cek lentera-studio-visited"}
    N -->|"Belum ada"| O["Spotlight Tour 3 Langkah (ada tombol Kembali & Lewati)"]
    N -->|"Sudah pernah / dilewati"| P["Kanvas Fokus: sidebar kiri & inspektur kanan bisa dilipat"]
    O --> P

    P --> Q["Susun panel, ilustrasi, balon dialog, dan fakta numerasi"]
    Q --> R["Pantau ceklis 4 Pilar LENTERA"]
    R --> S["Stage 2: Putar Cerita (Mode Baca, Suara id-ID, Glosarium, Kuis)"]
    S --> T["Ekspor karya: PNG 2x, PDF multi-halaman, atau file JSON"]
```

---

## 2. Penjelasan Detail Setiap Mekanisme Alur

### A. Cara Mendeteksi Pengguna Baru vs Pengguna Lama Tanpa Backend dan Tanpa Login
Aplikasi ini berjalan sepenuhnya di sisi klien, sehingga pengguna **tidak perlu login** sama sekali. Penentuan pengguna baru atau lama dilakukan dengan membaca penyimpanan lokal browser (`localStorage`) saat halaman dibuka:
1. **`lentera-studio-doc-v1`**: Menyimpan JSON dokumen terakhir yang pernah disunting di browser tersebut. Jika kunci ini kosong atau tidak valid, pengguna dianggap belum punya karya.
2. **`lentera-studio-visited`**: Penanda sederhana bahwa pengguna pernah melewati atau menyelesaikan tur singkat di meja editor.

**Keterbatasan teknis yang perlu diketahui:** Karena tidak memakai server dan akun, penyimpanan ini menempel pada browser dan perangkat yang sama. Jika siswa berpindah laptop atau membuka mode incognito, sistem memperlakukannya sebagai pengguna baru. Jalur penyelamatnya sudah tersedia lewat tombol simpan dan muat berkas `.json` agar karya tetap bisa dipindahkan antar perangkat.

### B. Popup Simpel untuk Pengguna Lama (Native `<dialog>`)
Saat pengguna kembali ke web dan `lentera-studio-doc-v1` ditemukan, layar tidak langsung menimpa kanvas atau memaksa masuk editor. Sistem menampilkan **popup sederhana** di atas Welcome Screen memakai elemen native HTML `<dialog>` yang dibuka dengan `showModal()`:
- Menampilkan judul karya terakhir, nama cerita, dan jumlah halaman.
- Dua tombol utama yang jelas: **"Lanjutkan Karya Terakhir"** (diberi `autofocus` sebagai aksi aman utama) dan **"Mulai Cerita Baru"** (masuk ke Welcome Screen).
- Browser otomatis memberi layar latar (`::backdrop`), penahanan fokus, dan tombol `Esc` untuk menutup. Gaya CSS `overscroll-behavior: contain` diterapkan pada `dialog:modal` dan `dialog::backdrop` agar guliran halaman di belakang popup tidak ikut bergerak.

### C. Kelemahan Pola Welcome Screen (seperti Figma / Wonder.design) dan Mitigasinya
Layar pembuka bergaya Figma atau Wonder.design membantu pengguna baru agar tidak bingung, tetapi punya empat kelemahan nyata jika tidak dikendalikan:
1. **Menambah satu klik ekstra bagi pengguna lama.** Mitigasinya: langsung tampilkan popup "Lanjutkan Karya Terakhir" di atas layar pembuka agar pengguna lama bisa kembali bekerja dalam satu klik.
2. **Kebingungan sesaat setelah masuk kanvas.** Pengguna yang memilih "Mulai Cepat" tetap bisa bingung saat melihat halaman kanvas pertama kali. Mitigasinya: sediakan *spotlight tour* 3 langkah ringan yang menyorot lokasi tambah panel, edit teks/balon, dan tombol Putar Cerita, dengan tombol **Kembali** dan **Lewati**.
3. **Terlalu banyak pilihan dan teks pemasaran.** Jika Welcome Screen dipenuhi 6 kartu fitur, layar kembali terasa sesak. Mitigasinya: batasi maksimal 3 jalur aksi utama dengan ruang kosong minimal 45% area layar dan kalimat pendek hasil penyuntingan `humanizer`.
4. **Animasi pembuka memperlambat tampilan awal.** Efek teks berat bisa mengganggu waktu muat (*LCP*). Mitigasinya: jalankan animasi `SplitText` ringan hanya pada judul utama, hormati `prefers-reduced-motion`, dan pastikan seluruh teks tetap terbaca penuh tanpa menunggu animasi selesai.

### D. Arsitektur Story Guide: Tidak Perlu Model LLM Berat
Sapaan awal **Story Guide** tidak memerlukan model AI eksternal atau biaya API berbayar. Untuk tugas sekolah yang harus stabil saat demo luring maupun daring di lab komputer, pemandu ini lebih tepat dibangun sebagai **asisten interaktif berbasis aturan (*rule-based guided flow*)**:
- Mengajukan 1 pertanyaan singkat tentang tujuan siswa (eksplorasi cerita daerah Indonesia yang jarang dikenal, menulis cerita lisan daerah sendiri, atau langsung merancang poster/komik).
- Memetakan pilihan wilayah atau minat tema langsung ke daftar cerita langka terkurasi beserta fakta numerasi dan glosariumnya, lalu menyusun halaman pembuka di kanvas.
- Seluruh teks sapaan dan pengantar cerita disunting dengan prinsip `humanizer` agar terdengar alami seperti guru atau editor manusia, bukan kalimat kaku khas AI.

---

## 3. Rincian 3 Tahap Alur Pengguna

### Stage 0: Guided Welcome Screen
- Area bersih dengan *negative space* luas, judul beranimasi `SplitText`, dan 3 jalur masuk terarah:
  1. **Jelajahi Cerita Langka Nusantara**: Membuka Atlas Nusantara berisi cerita rakyat dari luar arus utama.
  2. **Angkat Cerita Daerahmu Sendiri**: Membuka formulir wizard ringkas (Judul, Provinsi, Sumber Lisan, Ringkasan, Fakta Numerasi, Pesan Moral) yang langsung menghasilkan komik 2 halaman.
  3. **Lewati ke Meja Studio**: Masuk langsung ke kanvas editor tanpa hambatan.

### Tambahan Katalog Cerita Langka Nusantara (Hasil Riset Wikipedia & Quora)
Selain 4 cerita langka yang sudah disiapkan sebelumnya (*Biwar Sang Penakluk Naga* dari Papua Tengah, *Legenda Pesut Mahakam* dari Kalimantan Timur, *Sigarlaki dan Limbat* dari Sulawesi Utara, dan *Legenda Batu Badaong* dari Maluku), katalog akan ditambah cerita langka autentik dari riset Wikipedia dan Quora agar sebaran pulaunya lengkap sampai Nusa Tenggara:
- **Suri Ikun dan Dua Ekor Burung (Pulau Timor, NTT)** — kisah anak yatim yang dibantu dua ekor burung hingga menemukan jalan keluar dari kesulitan hidup (sumber direktori folklor Wikipedia).
- **Hainuwele (Pulau Seram, Maluku)** — mitos asal-usul tanaman pangan umbi-umbian yang sangat penting dalam antropologi budaya Maluku (sumber Wikipedia).
- **Batu Golog (Lombok, NTB)** — kisah keluarga miskin Amaq dan Inaq Lembain dengan batu ajaib di Lombok (sumber Wikipedia).
- **Legenda Si Pahit Lidah / Pangeran Serunting (Sumatera Selatan & Bengkulu)** — kisah kesaktian ucapan yang menjadi kenyataan dan membawa penyesalan jika diucapkan dalam amarah (banyak diangkat dalam diskusi cerita rakyat Nusantara di Quora).

### Stage 1: Focused Comic Studio (Canvas-First)
- Toolbar atas hanya berisi aksi inti (*Atlas Nusantara*, *Undo/Redo*, *Halaman*, *Putar Cerita*, *Ekspor*).
- Panel alat kiri dan inspektur kanan dapat ditutup atau dilipat sehingga kertas komik memiliki ruang kosong yang luas di tengah meja kerja, dan tetap berfungsi baik di layar tablet maupun laptop kecil.

### Stage 2: Mode Putar Cerita dan Ekspor
- Mode baca layar penuh menampilkan halaman komik satu per satu tanpa menu editor, dilengkapi pembaca suara bahasa Indonesia (`window.speechSynthesis` `id-ID`), daftar naskah dan glosarium budaya, serta kuis singkat literasi-numerasi cerita.
- Karya siap disimpan dalam format PNG 2x (halaman aktif), PDF multi-halaman (seluruh babak), atau berkas proyek JSON.
