# Bonbori Studio — Editor Komik & Poster Cerita Rakyat Nusantara

Web editor interaktif untuk **Digitalisasi Cerita Rakyat Nusantara** dalam program **LENTERA** (*Literasi, Numerasi, Terampil Berkarya*).

- **Live Demo:** https://lentera-studio-pi.vercel.app
- **User Flowchart (Figma):** [flowchart-bonbori studio](https://www.figma.com/board/TJZJRaBXNTQNOgP0Ip099E)

## Pilar LENTERA & Nilai RPL
- **Literasi**: 13 naskah cerita rakyat terkurasi dari berbagai wilayah Nusantara beserta fakta sejarah dan tantangan menulis ulang dialog.
- **Numerasi**: Kalkulasi koordinat snap-to-grid, rasio halaman (A4 Portrait/Landscape, 16:9, 1:1), persentase cakupan panel vs whitespace, margin aman cetak, dan resolusi ekspor ~192 DPI (2×).
- **Terampil Berkarya**: Manajemen state layer (drag, resize, z-index, lock, visibility, undo/redo), stiker SVG Nusantara, balon dialog/narasi, upload gambar lokal, serta ekspor **PNG 2×**, **PDF siap cetak**, dan **JSON proyek** di sisi klien.

## Menjalankan Proyek
Butuh Node.js 22 atau lebih baru.

```bash
npm ci
npm run dev
```

Upload gambar ke cloud bersifat opsional. Salin `.env.example` ke `.env.local` lalu isi. Nilai `NEXT_PUBLIC_*` terlihat di browser, jadi batasi upload preset Anda (format, ukuran, folder).

## Ruang Baca dan Kartu Baca
Alur: baca (`/baca`), kuis literasi dan numerasi (lulus 4 dari 5), lalu unduh Kartu Baca ber-QR. Guru memeriksa keasliannya di `/verifikasi`. Kuis memerlukan env `KARTU_SECRET`. Naskah ada di `src/data/bacaan.ts`; soal dan kunci ada di `src/server/soalKuis.ts`.

Batasnya: kartu asli hanya membuktikan kartu diterbitkan server, **bukan** bahwa siswa membaca sendiri. Tanpa database, percobaan tidak bisa dibatasi dan jeda percobaan ulang bisa diakali. Kunci jawaban bisa dibaca siapa pun jika repo ini public. Guru perlu mencocokkan hasil pindaian dengan kartu dan memeriksa alamat situs.

## Privasi
Saat mengirim kuis, nama dan kelas dikirim ke server untuk ditandatangani. Keduanya tidak disimpan di server maupun di browser, tetapi tertanam di kode QR kartu.

Draf disimpan di `localStorage` browser setelah pengguna setuju. Jika upload cloud diaktifkan, gambar yang diunggah dikirim ke penyedia yang dikonfigurasi (misalnya Cloudinary).

## Pengujian & Build
```bash
npm test
npm run build
```

## Kontribusi dan keamanan
Lihat [CONTRIBUTING.md](CONTRIBUTING.md) dan [SECURITY.md](SECURITY.md).

## Lisensi
Kode: [Apache 2.0](LICENSE). Komponen React Bits, ilustrasi, dan naskah cerita **tidak** tercakup; lihat [NOTICE](NOTICE).
