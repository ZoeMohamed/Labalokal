import { NextRequest, NextResponse } from "next/server";
import {
  decodeBase64Image,
  MAX_IMAGE_BYTES,
  validateImageBuffer,
} from "@/lib/ai/image-validation";
import { enforceOcrRateLimit, OcrRateLimitError } from "@/lib/ai/rate-limit";
import {
  parseRecipeImageWithAi,
  parseRecipeTextWithAi,
} from "@/lib/ai/resep";
import { MAX_RECIPE_TEXT_LENGTH } from "@/lib/ai/resep-draft";
import { apiError, requireApiBusinessId } from "@/lib/auth/api";
import { ambilBahan } from "@/lib/services/bahan";

function respondDraft(result: Awaited<ReturnType<typeof parseRecipeTextWithAi>>) {
  return NextResponse.json(result, { status: result.success ? 200 : 422 });
}

export async function POST(req: NextRequest) {
  try {
    const businessId = await requireApiBusinessId();
    const contentType = req.headers.get("content-type") || "";
    const contentLength = Number(req.headers.get("content-length"));
    if (Number.isFinite(contentLength) && contentLength > 12 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: "Ukuran unggahan terlalu besar. Maksimal 8 MB.", warnings: [] },
        { status: 413 },
      );
    }

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("image") as File | null;
      const textField = formData.get("text");

      if (file) {
        const imageBuffer = Buffer.from(await file.arrayBuffer());
        const imageError = validateImageBuffer(imageBuffer, file.type);
        if (imageError) {
          return NextResponse.json(
            { success: false, error: imageError, warnings: [] },
            { status: imageBuffer.length > MAX_IMAGE_BYTES ? 413 : 415 },
          );
        }
        await enforceOcrRateLimit(businessId);
        const { bahan, saranUmum } = await ambilBahan();
        return respondDraft(
          await parseRecipeImageWithAi(imageBuffer.toString("base64"), file.type, bahan, saranUmum),
        );
      }

      if (typeof textField === "string" && textField.trim()) {
        if (textField.trim().length > MAX_RECIPE_TEXT_LENGTH) {
          return NextResponse.json(
            {
              success: false,
              error: `Catatan resep maksimal ${MAX_RECIPE_TEXT_LENGTH} karakter.`,
              warnings: [],
            },
            { status: 400 },
          );
        }
        await enforceOcrRateLimit(businessId);
        const { bahan, saranUmum } = await ambilBahan();
        return respondDraft(await parseRecipeTextWithAi(textField, bahan, saranUmum));
      }

      return NextResponse.json(
        { success: false, error: "Sertakan foto atau catatan resep terlebih dahulu.", warnings: [] },
        { status: 400 },
      );
    }

    const body = await req.json().catch(() => null);
    const { text, imageBase64, mimeType } = body || {};

    if (imageBase64 !== undefined) {
      const imageBuffer = decodeBase64Image(imageBase64);
      if (!imageBuffer) {
        return NextResponse.json(
          { success: false, error: "Isi gambar tidak valid atau terlalu besar.", warnings: [] },
          { status: 400 },
        );
      }
      const imageType = typeof mimeType === "string" ? mimeType : "";
      const imageError = validateImageBuffer(imageBuffer, imageType);
      if (imageError) {
        return NextResponse.json(
          { success: false, error: imageError, warnings: [] },
          { status: imageBuffer.length > MAX_IMAGE_BYTES ? 413 : 415 },
        );
      }
      await enforceOcrRateLimit(businessId);
      const { bahan, saranUmum } = await ambilBahan();
      return respondDraft(
        await parseRecipeImageWithAi(imageBuffer.toString("base64"), imageType, bahan, saranUmum),
      );
    }

    const rawText = typeof text === "string" ? text : "";
    if (!rawText.trim()) {
      return NextResponse.json(
        { success: false, error: "Tulis catatan atau unggah foto resep terlebih dahulu.", warnings: [] },
        { status: 400 },
      );
    }
    if (rawText.trim().length > MAX_RECIPE_TEXT_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          error: `Catatan resep maksimal ${MAX_RECIPE_TEXT_LENGTH} karakter.`,
          warnings: [],
        },
        { status: 400 },
      );
    }

    await enforceOcrRateLimit(businessId);
    const { bahan, saranUmum } = await ambilBahan();
    return respondDraft(await parseRecipeTextWithAi(rawText, bahan, saranUmum));
  } catch (err: unknown) {
    if (err instanceof OcrRateLimitError) {
      return NextResponse.json(
        { success: false, error: err.message, warnings: [] },
        { status: 429, headers: { "Retry-After": String(err.retryAfterSeconds) } },
      );
    }
    console.error("API /api/ai/parse-resep error:", err);
    return apiError(err, "Gagal membaca catatan resep.");
  }
}
