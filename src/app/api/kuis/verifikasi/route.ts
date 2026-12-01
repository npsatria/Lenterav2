import { FOLKLORE_STORIES } from "../../../../data/ceritaRakyat";
import { bacaToken } from "../../../../lib/kartuBaca";
import { bacaBadan, galat, rahasiaKartu } from "../../../../server/jawabApi";

export async function POST(req: Request) {
  const rahasia = rahasiaKartu();
  if (!rahasia) return galat("Layanan kuis belum dikonfigurasi.", 500);
  const badan = await bacaBadan(req);
  if (!badan || typeof badan.kartu !== "string") return galat("Permintaan tidak sah.", 400);
  const data = bacaToken(badan.kartu, "kartu", rahasia);
  if (!data) return Response.json({ asli: false });
  // Judul dicari di server agar halaman guru tidak memuat seluruh katalog.
  const judul = FOLKLORE_STORIES.find((s) => s.id === data.ceritaId)?.title ?? data.ceritaId;
  return Response.json({ asli: true, data, judul });
}
