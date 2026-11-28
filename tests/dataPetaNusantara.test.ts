import assert from "node:assert/strict";
import test from "node:test";
import { NUSANTARA_REGIONS, STORY_PINS } from "../src/data/dataPetaNusantara.ts";

// island per story, copied from FOLKLORE_STORIES in src/data/ceritaRakyat.ts
const STORY_ISLAND: Record<string, keyof typeof NUSANTARA_REGIONS> = {
  "biwar-naga": "maluku-papua",
  "pesut-mahakam": "kalimantan",
  "sigarlaki-limbat": "sulawesi",
  "batu-badaong": "maluku-papua",
  "suri-ikun": "nusa-tenggara",
  hainuwele: "maluku-papua",
  "batu-golog": "nusa-tenggara",
  "si-pahit-lidah": "sumatera",
  "timun-mas": "jawa-bali",
  "malin-kundang": "sumatera",
  "roro-jonggrang": "jawa-bali",
  "leak-bali": "jawa-bali",
  "danau-toba": "sumatera",
};

test("every story pin sits inside its region's box", () => {
  for (const [story, island] of Object.entries(STORY_ISLAND)) {
    const pin = STORY_PINS[story];
    assert.ok(pin, `missing pin for ${story}`);
    const [x, y, w, h] = NUSANTARA_REGIONS[island].bbox;
    assert.ok(
      pin[0] >= x && pin[0] <= x + w && pin[1] >= y && pin[1] <= y + h,
      `${story} pin ${pin} outside ${island} box ${[x, y, w, h]}`
    );
  }
});
