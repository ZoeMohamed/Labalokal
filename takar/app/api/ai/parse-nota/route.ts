// app/api/ai/parse-nota/route.ts
// Kontrak API Cincin 1 sesuai docs/02-ARCHITECTURE.md:
// POST /api/ai/parse-nota -> menerima foto nota, mengembalikan daftar item + harga.

import { NextRequest, NextResponse } from "next/server";
import {
  decodeBase64Image,
  MAX_IMAGE_BYTES,
  validateImageBuffer,
} from "@/lib/ai/image-validation";
import { DEMO_SAMPLE_RECEIPTS, parseReceipt } from "@/lib/ai/ocr";
import { apiError, requireApiBusinessId } from "@/lib/auth/api";
import { enforceOcrRateLimit, OcrRateLimitError } from "@/lib/ai/rate-limit";

function resultResponse(result: Awaited<ReturnType<typeof parseReceipt>>) {
  return NextResponse.json(result, { status: result.success ? 200 : 422 });
}

export async function POST(req: NextRequest) {
  try {
    const businessId = await requireApiBusinessId();
    const contentType = req.headers.get("content-type") || "";
    const contentLength = Number(req.headers.get("content-length"));
    if (Number.isFinite(contentLength) && contentLength > 12 * 1024 * 1024) {
      return NextResponse.json({ error: "Ukuran unggahan terlalu besar. Maksimal 8 MB." }, { status: 413 });
    }

    // 1. Format Multipart Form Data (Upload File Gambar)
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("image") as File | null;
      const sampleId = formData.get("sampleId") as string | null;

      if (sampleId) {
        if (!(sampleId in DEMO_SAMPLE_RECEIPTS)) return NextResponse.json({ error: "Contoh nota tidak ditemukan." }, { status: 400 });
        const result = await parseReceipt({ sampleId });
        return resultResponse(result);
      }

      if (!file) {
        return NextResponse.json(
          { error: "File gambar nota (field 'image') wajib disertakan." },
          { status: 400 },
        );
      }

      const buffer = await file.arrayBuffer();
      const imageBuffer = Buffer.from(buffer);
      const mimeType = file.type;
      const imageError = validateImageBuffer(imageBuffer, mimeType);
      if (imageError) return NextResponse.json({ error: imageError }, { status: imageBuffer.length > MAX_IMAGE_BYTES ? 413 : 415 });
      await enforceOcrRateLimit(businessId);
      const imageBase64 = imageBuffer.toString("base64");

      const result = await parseReceipt({ imageBase64, mimeType });
      return resultResponse(result);
    }

    // 2. Format JSON (Base64 atau Sample ID)
    const body = await req.json();
    const { imageBase64, mimeType, sampleId } = body || {};

    if (!imageBase64 && !sampleId) {
      return NextResponse.json(
        { error: "Parameter 'imageBase64' atau 'sampleId' wajib disertakan." },
        { status: 400 },
      );
    }

    if (sampleId) {
      if (typeof sampleId !== "string" || !(sampleId in DEMO_SAMPLE_RECEIPTS)) return NextResponse.json({ error: "Contoh nota tidak ditemukan." }, { status: 400 });
      return resultResponse(await parseReceipt({ sampleId }));
    }
    const imageBuffer = decodeBase64Image(imageBase64);
    if (!imageBuffer) return NextResponse.json({ error: "Isi gambar tidak valid atau terlalu besar." }, { status: 400 });
    const imageType = typeof mimeType === "string" ? mimeType : "";
    const imageError = validateImageBuffer(imageBuffer, imageType);
    if (imageError) return NextResponse.json({ error: imageError }, { status: imageBuffer.length > MAX_IMAGE_BYTES ? 413 : 415 });
    await enforceOcrRateLimit(businessId);
    return resultResponse(await parseReceipt({ imageBase64: imageBuffer.toString("base64"), mimeType: imageType }));
  } catch (err: unknown) {
    if (err instanceof OcrRateLimitError) {
      return NextResponse.json(
        { error: err.message },
        { status: 429, headers: { "Retry-After": String(err.retryAfterSeconds) } },
      );
    }
    console.error("API /api/ai/parse-nota error:", err);
    return apiError(err, "Gagal memproses pembacaan nota belanja.");
  }
}
