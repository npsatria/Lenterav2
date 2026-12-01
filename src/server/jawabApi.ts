/* Pembantu bersama tiga route kuis. */

export const galat = (pesan: string, status: number) =>
  Response.json({ galat: pesan }, { status });

export function rahasiaKartu(): string | null {
  const nilai = process.env.KARTU_SECRET ?? "";
  return nilai.length >= 32 ? nilai : null;
}

export async function bacaBadan(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const isi: unknown = await req.json();
    return isi && typeof isi === "object" ? (isi as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
