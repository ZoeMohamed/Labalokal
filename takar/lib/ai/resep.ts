import { callGeminiVisionWithFallback } from "@/lib/ai/client";
import {
  isValidRawRecipe,
  mapParsedRecipeToDraft,
  MAX_RECIPE_TEXT_LENGTH,
  type RawParsedRecipe,
  type RecipeDraftResult,
} from "@/lib/ai/resep-draft";
import type { BahanTersedia } from "@/lib/bahan/cari";
import type { SaranUmum } from "@/lib/bahan/katalog-pasar";

const RECIPE_RESPONSE_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    isRecipe: { type: "boolean" },
    menuName: { type: "string", nullable: true },
    sellPrice: { type: "number", nullable: true },
    batchYield: { type: "number", nullable: true },
    ingredients: {
      type: "array",
      items: {
        type: "object",
        properties: {
          nameRaw: { type: "string" },
          qty: { type: "number" },
          unit: { type: "string" },
          note: { type: "string", nullable: true },
        },
        required: ["nameRaw", "qty", "unit"],
      },
    },
    fixedCosts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          amount: { type: "number" },
        },
        required: ["label", "amount"],
      },
    },
  },
  required: ["isRecipe", "ingredients"],
};

const RECIPE_PARSE_RULES = `Aturan ketat:
1. Jika input bukan resep masakan/minuman atau tidak menyebutkan bahan masakan sama sekali (misal foto pemandangan, struk/nota belanja biasa, tangkapan layar, atau teks acak), keluarkan {"isRecipe": false, "ingredients": []}.
2. menuName: nama menu jika disebutkan, atau null jika tidak disebutkan.
3. sellPrice: harga jual per porsi dalam rupiah (angka bulat, misal "18rb" -> 18000), atau null jika tidak disebutkan.
4. batchYield: jumlah porsi yang dihasilkan sekali masak (angka bulat >= 1), atau null jika tidak disebutkan.
5. ingredients: daftar bahan makanan/minuman beserta takaran sekali masak.
   - qty harus angka positif (> 0). Ubah pecahan ("setengah" -> 0.5, "seperempat" -> 0.25). Jika takaran atau tulisan tidak jelas/tidak disebut ("secukupnya"), pakai 1 dan isi note="periksa ulang takaran di catatan".
   - unit pilih dari: "kg", "gram", "ons", "liter", "ml", "pcs", "butir", "ekor", atau satuan asli singkat seperti "bungkus", "botol", "ikat", "siung".
6. fixedCosts: biaya kemasan/gas/bungkus per porsi jika disebutkan (misal "kemasan 1500/porsi" -> label "Kemasan", amount 1500). Jangan masukkan bahan makanan ke fixedCosts.
Keluarkan JSON valid saja sesuai schema.`;

const RECIPE_TEXT_PROMPT = `Kamu mengekstrak catatan resep warung kuliner Indonesia menjadi draf resep sekali masak.\n${RECIPE_PARSE_RULES}`;

const RECIPE_IMAGE_PROMPT = `Kamu membaca foto catatan resep masakan (tulisan tangan atau cetakan) milik pemilik warung kuliner Indonesia menjadi draf resep sekali masak.
Jangan mengarang angka yang buram atau terpotong; bila angka takaran kurang jelas, pakai 1 dan beri note="tulisan kurang jelas, periksa ulang".\n${RECIPE_PARSE_RULES}`;

async function runRecipeGeminiCall(
  params: { prompt: string; cacheKind: string; imageBase64?: string; mimeType?: string },
  available: BahanTersedia[],
  saranUmum: SaranUmum[],
  notRecipeMessage: string,
): Promise<RecipeDraftResult> {
  const aiRes = await callGeminiVisionWithFallback({
    ...params,
    responseSchema: RECIPE_RESPONSE_SCHEMA,
    validateResponse: isValidRawRecipe,
  });

  if (!aiRes.success || !aiRes.data) {
    console.error("[parse-resep] Gagal memanggil Gemini:", aiRes.error);
    return {
      success: false,
      warnings: [],
      error: aiRes.error?.includes("GEMINI_API_KEY")
        ? "AI belum aktif di lingkungan ini. Isi bahan resep secara manual di bawah."
        : "Catatan resep belum dapat dibaca AI. Kamu tetap bisa mengisi bahan secara manual di bawah.",
    };
  }

  const mapped = mapParsedRecipeToDraft(aiRes.data as RawParsedRecipe, available, saranUmum);
  if (!mapped.success) {
    return { ...mapped, error: mapped.error || notRecipeMessage };
  }
  return {
    ...mapped,
    cached: aiRes.cached,
    modelUsed: aiRes.modelUsed,
  };
}

export async function parseRecipeTextWithAi(
  text: string,
  available: BahanTersedia[],
  saranUmum: SaranUmum[],
): Promise<RecipeDraftResult> {
  const cleanText = text.trim();
  if (!cleanText) {
    return { success: false, warnings: [], error: "Tulis catatan resep terlebih dahulu." };
  }
  if (cleanText.length > MAX_RECIPE_TEXT_LENGTH) {
    return {
      success: false,
      warnings: [],
      error: `Catatan resep maksimal ${MAX_RECIPE_TEXT_LENGTH} karakter.`,
    };
  }

  return runRecipeGeminiCall(
    {
      prompt: `${RECIPE_TEXT_PROMPT}\n\nCatatan resep:\n${cleanText}`,
      cacheKind: "resep_parse",
    },
    available,
    saranUmum,
    "Catatan belum terbaca sebagai resep masakan. Tulis nama menu, porsi sekali masak, dan daftar bahannya.",
  );
}

export async function parseRecipeImageWithAi(
  imageBase64: string,
  mimeType: string,
  available: BahanTersedia[],
  saranUmum: SaranUmum[],
): Promise<RecipeDraftResult> {
  if (!imageBase64.trim()) {
    return { success: false, warnings: [], error: "Pilih foto catatan resep terlebih dahulu." };
  }

  return runRecipeGeminiCall(
    {
      prompt: RECIPE_IMAGE_PROMPT,
      cacheKind: "resep_image_parse",
      imageBase64,
      mimeType,
    },
    available,
    saranUmum,
    "Foto ini belum terbaca sebagai catatan resep masakan. Pastikan tulisan daftar bahan dan takaran terlihat jelas.",
  );
}
