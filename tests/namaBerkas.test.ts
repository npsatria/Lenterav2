import test from "node:test";
import assert from "node:assert/strict";
import { namaBerkasKartu } from "../src/lib/namaBerkas.ts";

test("nama berkas kartu memuat nama siswa yang aman untuk berkas", () => {
  assert.equal(namaBerkasKartu("Ayu Léstari", "danau-toba"), "kartu-baca-danau-toba-ayu-léstari.png");
  assert.equal(namaBerkasKartu("../a\\b:c*?", "danau-toba"), "kartu-baca-danau-toba-a-b-c.png");
  assert.equal(namaBerkasKartu("???", "danau-toba"), "kartu-baca-danau-toba.png");
});
