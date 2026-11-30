# LENTERA Studio — Editor Komik & Poster Cerita Rakyat Nusantara

Web editor interaktif untuk **Digitalisasi Cerita Rakyat Nusantara** dalam program **LENTERA** (*Literasi, Numerasi, Terampil Berkarya*).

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

## Privasi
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
