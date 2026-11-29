export const CONSENT_STORAGE_KEY = "lentera-studio-consent";
export const GUIDE_STORAGE_KEY = "lentera-studio-guide-v2";
export const LEGACY_VISITED_KEY = "lentera-studio-visited";
export const GUIDE_SESSION_KEY = "lentera-studio-guide-dismissed-session";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface OnboardingEnv {
  localStorage?: StorageLike | null;
  sessionStorage?: StorageLike | null;
  cookie?: string;
  setCookie?: (cookieString: string) => void;
  hostname?: string;
  port?: string;
  search?: string;
}

interface ResolvedEnv {
  localStorage: StorageLike | null;
  sessionStorage: StorageLike | null;
  cookie: string;
  setCookie: (cookieString: string) => void;
  hostname: string;
  port: string;
  search: string;
}

function resolveEnv(env?: OnboardingEnv): ResolvedEnv {
  const isBrowser = typeof window !== "undefined";

  let ls: StorageLike | null = env?.localStorage ?? null;
  if (env?.localStorage === undefined && isBrowser) {
    try {
      ls = window.localStorage;
    } catch {
      ls = null;
    }
  }

  let ss: StorageLike | null = env?.sessionStorage ?? null;
  if (env?.sessionStorage === undefined && isBrowser) {
    try {
      ss = window.sessionStorage;
    } catch {
      ss = null;
    }
  }

  let cookie = env?.cookie ?? "";
  if (env?.cookie === undefined && typeof document !== "undefined") {
    try {
      cookie = document.cookie;
    } catch {
      cookie = "";
    }
  }

  const setCookie =
    env?.setCookie ??
    ((cookieString: string) => {
      if (typeof document !== "undefined") {
        document.cookie = cookieString;
      }
    });

  let hostname = env?.hostname ?? "";
  let port = env?.port ?? "";
  let search = env?.search ?? "";
  if (isBrowser && window.location) {
    hostname = env?.hostname ?? window.location.hostname ?? "";
    port = env?.port ?? window.location.port ?? "";
    search = env?.search ?? window.location.search ?? "";
  }

  return {
    localStorage: ls,
    sessionStorage: ss,
    cookie,
    setCookie,
    hostname,
    port,
    search,
  };
}

export function getConsentCookieName(hostname?: string, port?: string): string {
  if ((hostname === "localhost" || hostname === "127.0.0.1") && port) {
    return `lentera_consent_${port}`;
  }
  return "lentera_consent";
}

export function readConsentStatus(env?: OnboardingEnv): boolean {
  const r = resolveEnv(env);
  try {
    if (r.localStorage?.getItem(CONSENT_STORAGE_KEY) === "1") {
      return true;
    }
  } catch {
    // ignore storage errors
  }

  const cookieName = getConsentCookieName(r.hostname, r.port);
  return r.cookie
    .split(";")
    .some((part) => part.trim() === `${cookieName}=1`);
}

export function persistConsentStatus(
  checked: boolean,
  env?: OnboardingEnv
): void {
  if (!checked) return;
  const r = resolveEnv(env);
  const cookieName = getConsentCookieName(r.hostname, r.port);
  try {
    r.setCookie(`${cookieName}=1; max-age=31536000; path=/; SameSite=Lax`);
  } catch {
    // ignore cookie errors
  }
  try {
    r.localStorage?.setItem(CONSENT_STORAGE_KEY, "1");
  } catch {
    // ignore storage errors
  }
}

export function cleanupStaleOnboardingState(
  hasConsented: boolean,
  hasSavedDraft: boolean,
  env?: OnboardingEnv
): void {
  const r = resolveEnv(env);
  let forceReset = false;
  if (r.search) {
    try {
      forceReset = new URLSearchParams(r.search).get("reset-guide") === "1";
    } catch {
      forceReset = false;
    }
  }

  if (forceReset || (!hasConsented && !hasSavedDraft)) {
    try {
      r.localStorage?.removeItem(LEGACY_VISITED_KEY);
      r.localStorage?.removeItem(GUIDE_STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  if (forceReset) {
    try {
      r.sessionStorage?.removeItem(GUIDE_SESSION_KEY);
    } catch {
      // ignore
    }
  }
}

export function shouldAutoShowStudioGuide(opts: {
  hasConsented: boolean;
  dismissedInMemory: boolean;
  env?: OnboardingEnv;
}): boolean {
  if (opts.dismissedInMemory) return false;
  if (!opts.hasConsented) return true;

  const r = resolveEnv(opts.env);
  try {
    if (r.localStorage?.getItem(GUIDE_STORAGE_KEY) === "completed") {
      return false;
    }
  } catch {
    // ignore
  }
  try {
    if (r.sessionStorage?.getItem(GUIDE_SESSION_KEY) === "1") {
      return false;
    }
  } catch {
    // ignore
  }
  return true;
}

export function recordGuideSkip(
  hasConsented: boolean,
  env?: OnboardingEnv
): void {
  if (!hasConsented) return;
  const r = resolveEnv(env);
  try {
    r.sessionStorage?.setItem(GUIDE_SESSION_KEY, "1");
  } catch {
    // ignore
  }
}

export function recordGuideComplete(
  hasConsented: boolean,
  env?: OnboardingEnv
): void {
  if (!hasConsented) return;
  const r = resolveEnv(env);
  try {
    r.localStorage?.setItem(GUIDE_STORAGE_KEY, "completed");
  } catch {
    // ignore
  }
  try {
    r.sessionStorage?.removeItem(GUIDE_SESSION_KEY);
  } catch {
    // ignore
  }
}

export function resetStudioGuide(env?: OnboardingEnv): void {
  const r = resolveEnv(env);
  try {
    r.localStorage?.removeItem(GUIDE_STORAGE_KEY);
    r.localStorage?.removeItem(LEGACY_VISITED_KEY);
  } catch {
    // ignore
  }
  try {
    r.sessionStorage?.removeItem(GUIDE_SESSION_KEY);
  } catch {
    // ignore
  }
}

export const CLOUD_UPLOADS_STORAGE_KEY = "lentera-studio-cloud-uploads-v1";
export const MAX_UPLOAD_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export interface UploadedCloudAsset {
  key: string;
  publicUrl: string;
  name: string;
  contentType: string;
  size: number;
  uploadedAt: string;
}

export function validateUploadImageFile(file: {
  type: string;
  size: number;
}): string | null {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return "Format gambar harus PNG, JPG, atau WebP.";
  }
  if (file.size > MAX_UPLOAD_IMAGE_BYTES) {
    return "Ukuran gambar maksimal 5 MB.";
  }
  return null;
}

export function readUploadedAssets(env?: OnboardingEnv): UploadedCloudAsset[] {
  const r = resolveEnv(env);
  try {
    const raw = r.localStorage?.getItem(CLOUD_UPLOADS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is UploadedCloudAsset =>
        Boolean(item) &&
        typeof item.key === "string" &&
        typeof item.publicUrl === "string" &&
        typeof item.name === "string"
    );
  } catch {
    return [];
  }
}

export function recordUploadedAsset(
  asset: UploadedCloudAsset,
  hasConsented: boolean,
  env?: OnboardingEnv
): UploadedCloudAsset[] {
  const existing = readUploadedAssets(env).filter(
    (item) => item.publicUrl !== asset.publicUrl
  );
  const next = [asset, ...existing].slice(0, 20);
  if (hasConsented) {
    const r = resolveEnv(env);
    try {
      r.localStorage?.setItem(CLOUD_UPLOADS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

export function clearUploadedAssets(env?: OnboardingEnv): void {
  const r = resolveEnv(env);
  try {
    r.localStorage?.removeItem(CLOUD_UPLOADS_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export async function uploadImageToCloudflareR2(
  file: File,
  presignEndpoint: string
): Promise<UploadedCloudAsset> {
  const presignRes = await fetch(presignEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type,
      size: file.size,
    }),
  });

  if (!presignRes.ok) {
    throw new Error("Gagal meminta izin unggah ke server R2.");
  }

  const data = (await presignRes.json()) as Partial<{
    uploadUrl: string;
    publicUrl: string;
    key: string;
  }>;

  if (!data.uploadUrl || !data.publicUrl || !data.key) {
    throw new Error("Respons endpoint R2 tidak lengkap.");
  }

  const putRes = await fetch(data.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });

  if (!putRes.ok) {
    throw new Error("Gagal mengunggah file gambar ke Cloudflare R2.");
  }

  return {
    key: data.key,
    publicUrl: data.publicUrl,
    name: file.name.replace(/\.[^.]+$/, ""),
    contentType: file.type,
    size: file.size,
    uploadedAt: new Date().toISOString(),
  };
}

export async function uploadImageToCloudinary(
  file: File,
  cloudName: string,
  uploadPreset: string
): Promise<UploadedCloudAsset> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!res.ok) {
    throw new Error("Gagal mengunggah gambar ke Cloudinary.");
  }

  const data = (await res.json()) as Partial<{
    secure_url: string;
    public_id: string;
    bytes: number;
  }>;

  if (!data.secure_url || !data.public_id) {
    throw new Error("Respons Cloudinary tidak lengkap.");
  }

  return {
    key: data.public_id,
    publicUrl: data.secure_url,
    name: file.name.replace(/\.[^.]+$/, ""),
    contentType: file.type,
    size: typeof data.bytes === "number" ? data.bytes : file.size,
    uploadedAt: new Date().toISOString(),
  };
}
