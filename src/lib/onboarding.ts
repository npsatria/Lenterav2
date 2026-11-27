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
