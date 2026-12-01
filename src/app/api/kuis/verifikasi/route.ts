import { bacaToken } from "../../../../lib/kartuBaca";
import { bacaBadan, galat, rahasiaKartu } from "../../../../server/jawabApi";

export async function POST(req: Request) {
  const rahasia = rahasiaKartu();
  if (!rahasia) return galat("Layanan kuis belum dikonfigurasi.", 500);
  const badan = await bacaBadan(req);
  if (!badan || typeof badan.kartu !== "string") return galat("Permintaan tidak sah.", 400);
  const data = bacaToken(badan.kartu, "kartu", rahasia);
  return Response.json(data ? { asli: true, data } : { asli: false });
}
