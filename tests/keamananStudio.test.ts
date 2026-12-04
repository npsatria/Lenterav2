import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { bacaToken } from "../src/lib/kartuBaca.ts";
import { sanitizeCssColor, sanitizeImageSrc } from "../src/lib/sanitasiStudio.ts";

test("sanitizeCssColor hanya menerima hex valid atau transparent yang diizinkan", () => {
  assert.equal(sanitizeCssColor("#fff", "#000000"), "#fff");
  assert.equal(sanitizeCssColor("#FAFAFA", "#000000"), "#FAFAFA");
  assert.equal(sanitizeCssColor("#141414cc", "#000000"), "#141414cc");
  assert.equal(sanitizeCssColor("transparent", "#FFFFFF", true), "transparent");
  assert.equal(sanitizeCssColor("transparent", "#FFFFFF", false), "#FFFFFF");

  assert.equal(
    sanitizeCssColor('#000" onload="alert(1)', "#FFFFFF"),
    "#FFFFFF"
  );
  assert.equal(sanitizeCssColor("expression(alert(1))", "#171717"), "#171717");
  assert.equal(sanitizeCssColor("javascript:alert(1)", "#171717"), "#171717");
});

test("sanitizeImageSrc memblokir SVG, javascript:, HTTP tidak aman, dan traversal", () => {
  assert.equal(
    sanitizeImageSrc("/assets/folklore/biwar-1.webp"),
    "/assets/folklore/biwar-1.webp"
  );
  assert.equal(
    sanitizeImageSrc("/assets/folklore/biwar-1.png"),
    "/assets/folklore/biwar-1.webp"
  );
  assert.equal(
    sanitizeImageSrc("https://res.cloudinary.com/demo/image/upload/a.png"),
    "https://res.cloudinary.com/demo/image/upload/a.png"
  );
  assert.equal(
    sanitizeImageSrc("data:image/png;base64,iVBORw0KGgo="),
    "data:image/png;base64,iVBORw0KGgo="
  );

  assert.equal(sanitizeImageSrc("javascript:alert(1)"), "");
  assert.equal(sanitizeImageSrc("data:image/svg+xml;base64,PHN2Zz4="), "");
  assert.equal(sanitizeImageSrc("data:text/html;base64,PGh0bWw+"), "");
  assert.equal(sanitizeImageSrc("/assets/../.env.local"), "");
  assert.equal(sanitizeImageSrc("http://insecure.example/a.png"), "");
});

test("bacaToken mengembalikan null saat payload bertanda tangan bukan JSON valid", () => {
  const secret = "rahasia-pengujian-yang-cukup-panjang-32-karakter";
  const badPayload = Buffer.from("bukan-json", "utf8").toString("base64url");
  const sig = createHmac("sha256", secret).update(badPayload).digest("base64url");
  assert.equal(bacaToken(`${badPayload}.${sig}`, "kartu", secret), null);
  assert.equal(bacaToken("rusak", "kartu", secret), null);
});
