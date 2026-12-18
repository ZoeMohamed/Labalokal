import assert from "node:assert/strict";
import { SARAN_UMUM } from "../lib/bahan/katalog-pasar";
import type { BahanTersedia } from "../lib/bahan/cari";
import {
  decodeBase64Image,
  validateImageBuffer,
} from "../lib/ai/image-validation";
import {
  isValidRawRecipe,
  mapParsedRecipeToDraft,
  type RawParsedRecipe,
} from "../lib/ai/resep-draft";

const available: BahanTersedia[] = [
  {
    id: "Daging Ayam Ras Segar",
    jenis: "pasar",
    namaTampil: "Ayam",
    alias: ["ayam", "daging ayam"],
    satuanDasar: "kg",
    harga: 40000,
    sumberHarga: "DATA PASAR",
    tanggalHarga: "2026-12-17",
  },
  {
    id: "Beras Kualitas Medium I",
    jenis: "pasar",
    namaTampil: "Beras",
    alias: ["beras"],
    satuanDasar: "kg",
    harga: 14000,
    sumberHarga: "DATA PASAR",
    tanggalHarga: "2026-12-17",
  },
  {
    id: "Cabai Rawit Hijau",
    jenis: "pasar",
    namaTampil: "Cabai rawit",
    alias: ["cabai rawit", "cabe rawit"],
    satuanDasar: "kg",
    harga: 60000,
    sumberHarga: "DATA PASAR",
    tanggalHarga: "2026-12-17",
  },
  {
    id: "Bawang Merah Ukuran Sedang",
    jenis: "pasar",
    namaTampil: "Bawang merah",
    alias: ["bawang merah", "brambang"],
    satuanDasar: "kg",
    harga: 38000,
    sumberHarga: "DATA PASAR",
    tanggalHarga: "2026-12-17",
  },
  {
    id: "Minyak Goreng Curah",
    jenis: "pasar",
    namaTampil: "Minyak goreng",
    alias: ["minyak", "minyak goreng"],
    satuanDasar: "kg",
    harga: 17500,
    sumberHarga: "DATA PASAR",
    tanggalHarga: "2026-12-17",
  },
];

// 1. Validasi payload mentah menolak input bukan resep
assert.equal(isValidRawRecipe({ isRecipe: false, ingredients: [] }), true);
assert.equal(isValidRawRecipe({ isRecipe: true, ingredients: [{ nameRaw: "ayam", qty: 0, unit: "kg" }] }), false);

const nonRecipe = mapParsedRecipeToDraft({ isRecipe: false, ingredients: [] }, available, SARAN_UMUM);
assert.equal(nonRecipe.success, false);

// 2. Pemetaan resep geprek lengkap: alias, gram, konversi ml minyak -> gram, biaya tetap
const raw: RawParsedRecipe = {
  isRecipe: true,
  menuName: "Ayam Geprek Sambal Korek",
  sellPrice: 18000,
  batchYield: 8,
  ingredients: [
    { nameRaw: "daging ayam", qty: 2, unit: "kg" },
    { nameRaw: "cabe rawit", qty: 120, unit: "gr" },
    { nameRaw: "brambang", qty: 80, unit: "gram" },
    { nameRaw: "minyak goreng", qty: 240, unit: "ml" },
    { nameRaw: "daun jeruk", qty: 10, unit: "lembar" },
  ],
  fixedCosts: [
    { label: "Kemasan", amount: 1500 },
    { label: "kemasan", amount: 1500 }, // duplikat harus tersaring
  ],
};

const mapped = mapParsedRecipeToDraft(raw, available, SARAN_UMUM);
assert.equal(mapped.success, true);
assert.ok(mapped.draft);
assert.equal(mapped.draft.menuName, "Ayam Geprek Sambal Korek");
assert.equal(mapped.draft.sellPrice, 18000);
assert.equal(mapped.draft.batchYield, 8);
assert.equal(mapped.draft.ingredients.length, 5);
assert.deepEqual(mapped.draft.ingredients[0].bahan, { jenis: "pasar", id: "Daging Ayam Ras Segar" });
assert.deepEqual(mapped.draft.ingredients[1].pemakaian, { cara: "per_masak", jumlah: 120, satuan: "gram" });
assert.deepEqual(mapped.draft.ingredients[3].pemakaian, { cara: "per_masak", jumlah: 216, satuan: "gram" });
assert.deepEqual(mapped.draft.ingredients[4].bahan, { jenis: "baru", nama: "daun jeruk", satuanDasar: "pcs" });
assert.equal(mapped.draft.fixedCosts.length, 1);
assert.ok(mapped.warnings.length >= 2);

// 3. Deduplikasi bahan yang muncul dua kali dalam catatan resep
const duplicateRaw: RawParsedRecipe = {
  isRecipe: true,
  ingredients: [
    { nameRaw: "ayam", qty: 1, unit: "kg" },
    { nameRaw: "daging ayam", qty: 500, unit: "gram" },
  ],
};
const deduped = mapParsedRecipeToDraft(duplicateRaw, available, SARAN_UMUM);
assert.equal(deduped.success, true);
assert.equal(deduped.draft?.ingredients.length, 1);
assert.deepEqual(deduped.draft?.ingredients[0].pemakaian, { cara: "per_masak", jumlah: 1.5, satuan: "kg" });

// 4. Validasi gambar bersama (signature PNG valid vs berkas rusak)
const pngHeader = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
assert.equal(validateImageBuffer(pngHeader, "image/png"), null);
assert.ok(validateImageBuffer(Buffer.from("bukan gambar"), "image/png"));
assert.ok(validateImageBuffer(pngHeader, "image/gif"));
assert.ok(decodeBase64Image(pngHeader.toString("base64")));
assert.equal(decodeBase64Image("bukan-base64!"), null);

console.log("Resep AI: pemetaan bahan, konversi satuan, deduplikasi, dan validasi foto lulus.");
