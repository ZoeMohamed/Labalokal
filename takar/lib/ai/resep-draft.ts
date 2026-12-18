import { matchReceiptItem } from "@/lib/ai/match";
import { cariBahan, normalisasiNama, type BahanTersedia } from "@/lib/bahan/cari";
import type { SaranUmum } from "@/lib/bahan/katalog-pasar";
import type { Pemakaian } from "@/lib/bahan/takaran";
import type { RefBahan } from "@/lib/bahan/validasi";
import {
  keluargaSatuan,
  keSatuanDasar,
  SATUAN_PER_DASAR,
  type Satuan,
  type SatuanDasar,
} from "@/lib/units";

export const MAX_RECIPE_TEXT_LENGTH = 1500;

export const DEMO_SAMPLE_RECIPE_TEXT =
  "Ayam Geprek Sambal Korek harga jual 18000, sekali masak jadi 8 porsi: daging ayam 2 kg, beras 1 kg, cabai rawit 120 gram, bawang merah 80 gram, minyak goreng 240 ml, kemasan dan gas 1500 per porsi";

export interface RawParsedIngredient {
  nameRaw: string;
  qty: number;
  unit: string;
  note?: string;
}

export interface RawParsedFixedCost {
  label: string;
  amount: number;
}

export interface RawParsedRecipe {
  isRecipe: boolean;
  menuName?: string | null;
  sellPrice?: number | null;
  batchYield?: number | null;
  ingredients?: RawParsedIngredient[];
  fixedCosts?: RawParsedFixedCost[];
}

export interface DraftRecipeIngredient {
  bahan: RefBahan;
  name: string;
  satuanDasar: SatuanDasar;
  pemakaian: Pemakaian;
  harga: number | null;
  sumberHarga: string;
  tanggalHarga: string | null;
  catatan?: string;
}

export interface DraftFixedCost {
  label: string;
  amount: number;
}

export interface RecipeDraftResult {
  success: boolean;
  cached?: boolean;
  modelUsed?: string;
  error?: string;
  warnings: string[];
  draft?: {
    menuName: string | null;
    sellPrice: number | null;
    batchYield: number | null;
    ingredients: DraftRecipeIngredient[];
    fixedCosts: DraftFixedCost[];
  };
}

function parseUnitToken(unitRaw: string): { satuan: Satuan; approximate: boolean } {
  const clean = unitRaw.toLocaleLowerCase("id-ID").trim();
  if (clean === "kg" || clean === "kilo" || clean === "kilogram") return { satuan: "kg", approximate: false };
  if (clean === "g" || clean === "gr" || clean === "gram" || clean === "grm") return { satuan: "gram", approximate: false };
  if (clean === "ons" || clean === "hg") return { satuan: "ons", approximate: false };
  if (clean === "l" || clean === "ltr" || clean === "liter") return { satuan: "liter", approximate: false };
  if (clean === "ml" || clean === "cc" || clean === "mili" || clean === "mililiter") return { satuan: "ml", approximate: false };
  if (clean === "butir" || clean === "btr") return { satuan: "butir", approximate: false };
  if (clean === "ekor" || clean === "ekr") return { satuan: "ekor", approximate: false };
  if (clean === "pcs" || clean === "buah" || clean === "bh" || clean === "biji") return { satuan: "pcs", approximate: false };
  return { satuan: "pcs", approximate: true };
}

function unitKecil(dasar: SatuanDasar): Satuan {
  if (dasar === "kg") return "gram";
  if (dasar === "liter") return "ml";
  return "pcs";
}

function allowedUnitsFor(name: string, dasar: SatuanDasar): Satuan[] {
  const lower = name.toLocaleLowerCase("id-ID");
  return SATUAN_PER_DASAR[dasar].filter((unit) => {
    if (unit === "butir") return lower.includes("telur") || lower.includes("telor");
    if (unit === "ekor") return lower.includes("ayam") || lower.includes("ikan");
    return true;
  });
}

function normalizePemakaian(
  qty: number,
  unitRaw: string,
  name: string,
  dasar: SatuanDasar,
): { pemakaian: Pemakaian; warning?: string } {
  const safeQty = Number.isFinite(qty) && qty > 0 ? Math.round(qty * 1000) / 1000 : 1;
  const parsed = parseUnitToken(unitRaw);
  const allowed = allowedUnitsFor(name, dasar);

  if (allowed.includes(parsed.satuan)) {
    return {
      pemakaian: { cara: "per_masak", jumlah: safeQty, satuan: parsed.satuan },
      warning: parsed.approximate && unitRaw.trim()
        ? `Satuan "${unitRaw.trim()}" untuk ${name} dimasukkan sebagai pcs. Periksa kembali.`
        : undefined,
    };
  }

  // Konversi cair -> berat untuk bahan pasar bersatuan kg (mis. minyak goreng dalam ml/liter)
  if (dasar === "kg" && (parsed.satuan === "liter" || parsed.satuan === "ml")) {
    const liters = parsed.satuan === "ml" ? safeQty * 0.001 : safeQty;
    const approxGrams = Math.max(1, Math.round(liters * 900));
    if (approxGrams >= 1000) {
      return {
        pemakaian: { cara: "per_masak", jumlah: Math.round((approxGrams / 1000) * 1000) / 1000, satuan: "kg" },
        warning: `Takaran ${safeQty} ${parsed.satuan} untuk ${name} dikonversi perkiraan (1 liter ≈ 0,9 kg). Periksa kembali.`,
      };
    }
    return {
      pemakaian: { cara: "per_masak", jumlah: approxGrams, satuan: "gram" },
      warning: `Takaran ${safeQty} ${parsed.satuan} untuk ${name} dikonversi perkiraan (1 liter ≈ 0,9 kg). Periksa kembali.`,
    };
  }

  // Fallback aman: satuan tidak kompatibel (mis. "ikat" atau "siung" pada bahan kg)
  return {
    pemakaian: { cara: "per_masak", jumlah: 1, satuan: dasar },
    warning: `Satuan "${unitRaw.trim() || parsed.satuan}" pada ${name} perlu disesuaikan ke ${allowed.join("/")} secara manual.`,
  };
}

function findBestIngredient(
  nameRaw: string,
  available: BahanTersedia[],
  saranUmum: SaranUmum[],
) {
  const hasil = cariBahan(available, saranUmum, nameRaw, new Set());
  const nonBaru = hasil.find((item) => item.tipe !== "baru");
  if (nonBaru) return nonBaru;

  // Cadangan deterministik untuk singkatan/merek yang dikenal oleh matchReceiptItem (mis. bimoli, brambang)
  const matched = matchReceiptItem(nameRaw, 1, "pcs", null);
  const byAvailable = available.find(
    (item) => normalisasiNama(item.id) === normalisasiNama(matched.matchedName) ||
      normalisasiNama(item.namaTampil) === normalisasiNama(matched.matchedName),
  );
  if (byAvailable) return { tipe: "tersedia" as const, bahan: byAvailable };

  const bySaran = saranUmum.find(
    (item) => normalisasiNama(item.nama) === normalisasiNama(matched.matchedName),
  );
  if (bySaran) return { tipe: "saran" as const, saran: bySaran };

  return null;
}

function addPemakaian(
  existing: Pemakaian,
  incoming: Pemakaian,
  dasar: SatuanDasar,
): Pemakaian | null {
  if (existing.cara !== "per_masak" || incoming.cara !== "per_masak") return null;
  if (existing.satuan === incoming.satuan) {
    return {
      cara: "per_masak",
      jumlah: Math.round((existing.jumlah + incoming.jumlah) * 1000) / 1000,
      satuan: existing.satuan,
    };
  }
  const baseA = keSatuanDasar(existing.jumlah, existing.satuan, dasar);
  const baseB = keSatuanDasar(incoming.jumlah, incoming.satuan, dasar);
  if ("galat" in baseA || "galat" in baseB) return null;
  return {
    cara: "per_masak",
    jumlah: Math.round((baseA.nilai + baseB.nilai) * 1000) / 1000,
    satuan: dasar,
  };
}

export function isValidRawRecipe(data: unknown): data is RawParsedRecipe {
  if (!data || typeof data !== "object") return false;
  const obj = data as Record<string, unknown>;
  if (typeof obj.isRecipe !== "boolean") return false;
  if (!Array.isArray(obj.ingredients)) return false;
  return obj.ingredients.every((item) => {
    if (!item || typeof item !== "object") return false;
    const ing = item as Record<string, unknown>;
    return (
      typeof ing.nameRaw === "string" &&
      ing.nameRaw.trim().length > 0 &&
      typeof ing.qty === "number" &&
      Number.isFinite(ing.qty) &&
      ing.qty > 0 &&
      typeof ing.unit === "string"
    );
  });
}

export function mapParsedRecipeToDraft(
  raw: RawParsedRecipe,
  available: BahanTersedia[],
  saranUmum: SaranUmum[],
): RecipeDraftResult {
  if (!raw.isRecipe || !raw.ingredients?.length) {
    return {
      success: false,
      warnings: [],
      error: "Catatan belum terbaca sebagai resep masakan. Tulis nama menu, porsi sekali masak, dan daftar bahannya.",
    };
  }

  const warnings: string[] = [];
  const ingredients: DraftRecipeIngredient[] = [];
  const indexByKey = new Map<string, number>();

  for (const item of raw.ingredients) {
    const cleanName = item.nameRaw.trim().slice(0, 80);
    if (!cleanName) continue;

    const match = findBestIngredient(cleanName, available, saranUmum);
    let bahan: RefBahan;
    let displayName: string;
    let satuanDasar: SatuanDasar;
    let harga: number | null = null;
    let sumberHarga = "belum ada harga";
    let tanggalHarga: string | null = null;

    if (match?.tipe === "tersedia") {
      bahan = { jenis: match.bahan.jenis, id: match.bahan.id };
      displayName = match.bahan.namaTampil;
      satuanDasar = match.bahan.satuanDasar;
      harga = match.bahan.harga;
      sumberHarga = match.bahan.sumberHarga;
      tanggalHarga = match.bahan.tanggalHarga;
    } else if (match?.tipe === "saran") {
      bahan = { jenis: "baru", nama: match.saran.nama, satuanDasar: match.saran.satuanDasar };
      displayName = match.saran.nama;
      satuanDasar = match.saran.satuanDasar;
    } else {
      const parsedUnit = parseUnitToken(item.unit);
      satuanDasar = keluargaSatuan(parsedUnit.satuan);
      bahan = { jenis: "baru", nama: cleanName, satuanDasar };
      displayName = cleanName;
    }

    const normalized = normalizePemakaian(item.qty, item.unit, displayName, satuanDasar);
    if (normalized.warning) warnings.push(normalized.warning);
    if (item.note?.trim()) {
      warnings.push(`${displayName}: ${item.note.trim()}.`);
    }

    const dedupeKey = bahan.jenis === "baru"
      ? `baru:${normalisasiNama(displayName)}`
      : `${bahan.jenis}:${bahan.id}`;

    const existingIdx = indexByKey.get(dedupeKey);
    if (existingIdx !== undefined) {
      const existing = ingredients[existingIdx];
      const merged = addPemakaian(existing.pemakaian, normalized.pemakaian, existing.satuanDasar);
      if (merged) {
        existing.pemakaian = merged;
        warnings.push(`Bahan ${displayName} muncul lebih dari sekali dan sudah digabungkan.`);
      }
      continue;
    }

    indexByKey.set(dedupeKey, ingredients.length);
    ingredients.push({
      bahan,
      name: displayName,
      satuanDasar,
      pemakaian: normalized.pemakaian,
      harga,
      sumberHarga,
      tanggalHarga,
      catatan: item.note?.trim() || undefined,
    });
  }

  if (ingredients.length === 0) {
    return {
      success: false,
      warnings: [],
      error: "Belum ada bahan yang dapat diekstrak dari catatan tersebut.",
    };
  }

  const seenCosts = new Set<string>();
  const fixedCosts: DraftFixedCost[] = [];
  for (const fc of raw.fixedCosts ?? []) {
    const label = fc.label?.trim().slice(0, 80);
    const amount = Math.round(Number(fc.amount));
    if (!label || !Number.isFinite(amount) || amount <= 0 || amount > 10_000_000) continue;
    const key = normalisasiNama(label);
    if (seenCosts.has(key)) continue;
    seenCosts.add(key);
    fixedCosts.push({ label, amount });
  }

  const menuName = typeof raw.menuName === "string" && raw.menuName.trim()
    ? raw.menuName.trim().slice(0, 120)
    : null;
  const sellPrice =
    typeof raw.sellPrice === "number" &&
    Number.isFinite(raw.sellPrice) &&
    raw.sellPrice >= 500 &&
    raw.sellPrice <= 10_000_000
      ? Math.round(raw.sellPrice)
      : null;
  const batchYield =
    typeof raw.batchYield === "number" &&
    Number.isFinite(raw.batchYield) &&
    raw.batchYield >= 1 &&
    raw.batchYield <= 1000
      ? Math.round(raw.batchYield)
      : null;

  return {
    success: true,
    warnings,
    draft: {
      menuName,
      sellPrice,
      batchYield,
      ingredients,
      fixedCosts,
    },
  };
}

export function defaultHargaBelanjaForDraft(satuanDasar: SatuanDasar, pemakaian: Pemakaian) {
  const satuan = pemakaian.cara === "per_kemasan" ? unitKecil(satuanDasar) : satuanDasar;
  return { hargaKemasan: 0, isi: 1, satuan };
}
