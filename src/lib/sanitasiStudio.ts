export const MAX_JSON_IMPORT_BYTES = 5 * 1024 * 1024;
export const MAX_STUDIO_PAGES = 20;
export const MAX_LAYERS_PER_PAGE = 100;

const HEX_COLOR_RE =
  /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

const SAFE_DATA_IMAGE_RE =
  /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;

/** Memastikan warna CSS hanya berupa hex valid (atau transparent bila diizinkan). */
export function sanitizeCssColor(
  value: unknown,
  fallback: string,
  allowTransparent = false
): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (allowTransparent && trimmed.toLowerCase() === "transparent") {
    return "transparent";
  }
  return HEX_COLOR_RE.test(trimmed) ? trimmed : fallback;
}

/** Membatasi sumber gambar hanya pada aset lokal aman, data URL raster aman, atau HTTPS. */
export function sanitizeImageSrc(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";

  if (
    trimmed.startsWith("/assets/") &&
    !trimmed.includes("..") &&
    !trimmed.includes("\0") &&
    !trimmed.includes("\\")
  ) {
    return trimmed.startsWith("/assets/folklore/")
      ? trimmed.replace(/\.(png|jpg)$/i, ".webp")
      : trimmed;
  }

  if (SAFE_DATA_IMAGE_RE.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith("https://")) {
    try {
      const url = new URL(trimmed);
      return url.protocol === "https:" ? url.toString() : "";
    } catch {
      return "";
    }
  }

  return "";
}
