import assert from "node:assert/strict";
import test from "node:test";
import {
  CONSENT_STORAGE_KEY,
  GUIDE_SESSION_KEY,
  GUIDE_STORAGE_KEY,
  LEGACY_VISITED_KEY,
  cleanupStaleOnboardingState,
  getConsentCookieName,
  persistConsentStatus,
  readConsentStatus,
  recordGuideComplete,
  recordGuideSkip,
  resetStudioGuide,
  shouldAutoShowStudioGuide,
  type OnboardingEnv,
  type StorageLike,
} from "../src/lib/onboarding.ts";

function createMockStorage(initial: Record<string, string> = {}): StorageLike & {
  data: Map<string, string>;
} {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    data,
    getItem(key: string) {
      return data.has(key) ? data.get(key)! : null;
    },
    setItem(key: string, value: string) {
      data.set(key, value);
    },
    removeItem(key: string) {
      data.delete(key);
    },
  };
}

test("new user without consent always sees studio guide after reload or restart", () => {
  const ls = createMockStorage();
  const ss = createMockStorage();
  const env: OnboardingEnv = {
    localStorage: ls,
    sessionStorage: ss,
    cookie: "",
    hostname: "localhost",
    port: "3002",
  };

  assert.equal(
    shouldAutoShowStudioGuide({ hasConsented: false, dismissedInMemory: false, env }),
    true
  );

  // Clicking Lewati or Selesai without consent must NOT write to localStorage/sessionStorage
  recordGuideSkip(false, env);
  recordGuideComplete(false, env);
  assert.equal(ls.data.size, 0);
  assert.equal(ss.data.size, 0);

  // Dismissed only in React memory for the current SPA session
  assert.equal(
    shouldAutoShowStudioGuide({ hasConsented: false, dismissedInMemory: true, env }),
    false
  );

  // Simulated browser reload / server restart resets React memory -> shows again
  assert.equal(
    shouldAutoShowStudioGuide({ hasConsented: false, dismissedInMemory: false, env }),
    true
  );
});

test("cleanupStaleOnboardingState clears legacy lentera-studio-visited when unconsented without draft", () => {
  const ls = createMockStorage({ [LEGACY_VISITED_KEY]: "1" });
  const env: OnboardingEnv = { localStorage: ls, sessionStorage: createMockStorage() };

  cleanupStaleOnboardingState(false, false, env);
  assert.equal(ls.getItem(LEGACY_VISITED_KEY), null);
  assert.equal(
    shouldAutoShowStudioGuide({ hasConsented: false, dismissedInMemory: false, env }),
    true
  );

  // Supports ?reset-guide=1 even if consented
  const lsConsented = createMockStorage({
    [CONSENT_STORAGE_KEY]: "1",
    [GUIDE_STORAGE_KEY]: "completed",
    [LEGACY_VISITED_KEY]: "1",
  });
  const ssConsented = createMockStorage({ [GUIDE_SESSION_KEY]: "1" });
  cleanupStaleOnboardingState(true, true, {
    localStorage: lsConsented,
    sessionStorage: ssConsented,
    search: "?reset-guide=1",
  });
  assert.equal(lsConsented.getItem(GUIDE_STORAGE_KEY), null);
  assert.equal(lsConsented.getItem(LEGACY_VISITED_KEY), null);
  assert.equal(ssConsented.getItem(GUIDE_SESSION_KEY), null);
});

test("consent cookies are isolated per port on localhost", () => {
  assert.equal(getConsentCookieName("localhost", "3000"), "lentera_consent_3000");
  assert.equal(getConsentCookieName("localhost", "3002"), "lentera_consent_3002");
  assert.equal(getConsentCookieName("lentera.example.com", ""), "lentera_consent");

  const ls3002 = createMockStorage();
  // Cookie from port 3000 or legacy non-port cookie must NOT leak into port 3002
  assert.equal(
    readConsentStatus({
      localStorage: ls3002,
      cookie: "lentera_consent=1; lentera_consent_3000=1",
      hostname: "localhost",
      port: "3002",
    }),
    false
  );

  let writtenCookie = "";
  persistConsentStatus(true, {
    localStorage: ls3002,
    hostname: "localhost",
    port: "3002",
    setCookie(c) {
      writtenCookie = c;
    },
  });
  assert.match(writtenCookie, /^lentera_consent_3002=1;/);
  assert.equal(
    readConsentStatus({
      localStorage: ls3002,
      cookie: "lentera_consent_3002=1",
      hostname: "localhost",
      port: "3002",
    }),
    true
  );
});

test("consented user persists completion only on complete, while skip is session-only", () => {
  const ls = createMockStorage({ [CONSENT_STORAGE_KEY]: "1" });
  const ss = createMockStorage();
  const env: OnboardingEnv = { localStorage: ls, sessionStorage: ss };

  recordGuideSkip(true, env);
  assert.equal(ss.getItem(GUIDE_SESSION_KEY), "1");
  assert.equal(ls.getItem(GUIDE_STORAGE_KEY), null);
  assert.equal(
    shouldAutoShowStudioGuide({ hasConsented: true, dismissedInMemory: false, env }),
    false
  );

  // Fresh browser session (empty sessionStorage) still shows until completed
  const freshSessionEnv: OnboardingEnv = {
    localStorage: ls,
    sessionStorage: createMockStorage(),
  };
  assert.equal(
    shouldAutoShowStudioGuide({
      hasConsented: true,
      dismissedInMemory: false,
      env: freshSessionEnv,
    }),
    true
  );

  recordGuideComplete(true, freshSessionEnv);
  assert.equal(ls.getItem(GUIDE_STORAGE_KEY), "completed");
  assert.equal(
    shouldAutoShowStudioGuide({
      hasConsented: true,
      dismissedInMemory: false,
      env: freshSessionEnv,
    }),
    false
  );

  resetStudioGuide(freshSessionEnv);
  assert.equal(ls.getItem(GUIDE_STORAGE_KEY), null);
  assert.equal(
    shouldAutoShowStudioGuide({
      hasConsented: true,
      dismissedInMemory: false,
      env: freshSessionEnv,
    }),
    true
  );
});
