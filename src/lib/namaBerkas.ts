/** Nama berkas unduhan memuat nama siswa, agar di HP bersama tidak salah kirim. */
export function namaBerkasKartu(nama: string, ceritaId: string): string {
  const siswa = nama
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return `kartu-baca-${ceritaId}${siswa ? `-${siswa}` : ""}.png`;
}
