# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Aturan kerja

### Membaca file
- Jangan baca seluruh file jika tidak perlu. Cari dulu dengan Grep/Glob, lalu baca hanya bagian yang relevan (pakai offset dan limit).
- Jangan baca file yang lebih dari 300 baris secara penuh. Baca di sekitar baris yang relevan saja.
- Jangan baca: node_modules, .next, dist, build, .git, lockfile (package-lock.json, pnpm-lock.yaml), file minified, file generated, dan gambar/aset besar.
- Jangan baca ulang file yang sudah dibaca di sesi ini, kecuali file itu berubah.

### Menjelajah project
- Jangan menelusuri seluruh repo. Mulai dari file yang saya sebut. Kalau tidak jelas, tanya dulu atau cari dengan Grep.
- Jangan membuka lebih dari 3 file sebelum memberi tahu saya apa yang kamu temukan.
- Jika `graphify-out/graph.json` ada, jalankan `graphify query "<pertanyaan>"` sebelum Grep/Read, dan `graphify update .` setelah mengubah kode.

### Mengedit
- Edit hanya bagian yang perlu diubah. Jangan tulis ulang seluruh file.
- Satu perubahan per langkah. Jangan refactor hal lain yang tidak diminta.

### Menjawab
- Jawab singkat. Tanpa ringkasan panjang, tanpa mengulang kode yang tidak berubah.
- Untuk output panjang (log, hasil test), tampilkan bagian yang error saja.
- Jangan ambil screenshot kecuali saya minta.

### Saat ragu
- Tanya satu pertanyaan singkat daripada membaca banyak file untuk menebak.

## Perintah

```bash
npm run dev
npm run build
npm run lint
npm test
npx tsc --noEmit   # tidak mencakup tests/ (dikecualikan di tsconfig)

# satu file test, atau satu test berdasarkan nama
node --experimental-strip-types --test tests/geometry.test.ts
node --experimental-strip-types --test --test-name-pattern="<nama>" tests/geometry.test.ts
```

Test berjalan langsung di Node tanpa bundler. Test mengimpor dengan ekstensi `.ts`, sedangkan `src/` mengimpor tanpa ekstensi. Karena itu, modul yang diuji hanya boleh memakai `import type`. Logika yang perlu diuji ditaruh di modul `src/lib/` yang seperti itu (contoh: `bubbleShape.ts`).

## Arsitektur

Editor komik cerita rakyat, Next.js App Router, seluruhnya di sisi klien tanpa backend. `app/page.tsx` hanya merender `StudioApp`, yang memegang state UI, berpindah antara tampilan `welcome` dan `studio`, dan meneruskan callback ke panel serta modal. Teks UI berbahasa Indonesia.

**State dokumen** ada di `lib/studioReducer.ts` (`useReducer` dengan undo/redo 50 langkah).
- `StudioDocument` multi-halaman. `layoutId`, `background`, `panels`, dan `layers` di root adalah **cermin halaman aktif** dari `pages[]`. Ubah isi halaman lewat `withActivePage` supaya keduanya tetap sinkron.
- Dokumen lama (autosave atau impor JSON) tidak punya `pages[]`. `normalizeDocument` dan `getDocPages` menanganinya, jadi field baru juga perlu nilai cadangan.
- `record: false` pada `SET_DOC` dan `UPDATE_LAYER` mengubah dokumen tanpa menambah riwayat undo.
- Autosave ke `localStorage` (`lentera-studio-doc-v1`) hanya jalan setelah pengguna memberi consent. Logika consent dan tur panduan ada di `lib/onboarding.ts`.

**Layer dirender dua kali**, dan perubahan tampilan harus masuk ke keduanya:
- Editor (DOM): `components/CanvasStage.tsx`.
- Canvas 2D: `lib/exportCanvas.ts`, dipakai untuk ekspor PNG/PDF dan `StoryReaderModal`.

Bentuk dan padding balon dipakai bersama lewat `lib/bubbleShape.ts` dan `buildBubbleSvgMarkup` di `components/SpeechBubbleSvg.tsx`. Stiker berupa string SVG di `data/stickers.ts`.

**Geometri, metrik numerasi, dan 4 misi LENTERA** ada di `lib/geometry.ts`.

**Font:** preset di `lib/typography.ts` mengisi variabel CSS `--font-*`, dan ekspor canvas membaca variabel yang sama. Font baru juga harus ditambahkan ke tautan Google Fonts di `app/layout.tsx`.

**Cerita rakyat:** `data/folklore.ts` (sekitar 2.900 baris, cari dengan Grep) berisi metadata dan `buildStarterDoc()` tiap cerita. Cerita baru menyentuh:
1. `FOLKLORE_STORIES`, serta `FOLKLORE_IMAGES` dengan gambar di `public/assets/folklore/`.
2. `STORY_COORDS` di `scripts/build-nusantara-map.mjs`, lalu `node scripts/build-nusantara-map.mjs`. Hasilnya `data/nusantaraMap.ts` (generated, jangan diedit manual).
3. `STORY_ISLAND` di `tests/nusantaraMap.test.ts` (salinan manual `island` tiap cerita).

## Dokumen rujukan

- `identitas_produk.md`: baca sebelum mengubah visual, warna, logo, tipografi, atau ilustrasi.
- `system_Design.md`: rancangan model data dan fitur.
- `ux_audit_dan_rencana.md` dan `flowchart.md`: rencana UX dan alur pengguna. Sebagian menggambarkan kondisi sebelum diperbaiki, jadi cocokkan dengan kode.
