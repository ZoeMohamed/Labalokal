export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/heic",
  "image/heif",
]);

export function hasValidImageSignature(buffer: Buffer, mimeType: string): boolean {
  if (mimeType === "image/png") {
    return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }
  if (mimeType === "image/jpeg") {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/webp") {
    return (
      buffer.length >= 12 &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP"
    );
  }
  if (mimeType === "image/heic" || mimeType === "image/heif") {
    const brand = buffer.length >= 12 ? buffer.toString("ascii", 4, 12) : "";
    return brand.startsWith("ftyp") && /hei[cf]|mif1|msf1/.test(buffer.toString("ascii", 8, 16));
  }
  return false;
}

export function validateImageBuffer(buffer: Buffer, mimeType: string): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(mimeType)) return "Gunakan foto PNG, JPG, WEBP, HEIC, atau HEIF.";
  if (buffer.length === 0) return "Berkas foto kosong.";
  if (buffer.length > MAX_IMAGE_BYTES) return "Ukuran foto maksimal 8 MB.";
  if (!hasValidImageSignature(buffer, mimeType)) return "Berkas ini bukan gambar yang valid.";
  return null;
}

export function decodeBase64Image(value: unknown): Buffer | null {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.length > Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 8
  ) {
    return null;
  }
  const clean = value.replace(/\s/g, "");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean) || clean.length % 4 !== 0) return null;
  return Buffer.from(clean, "base64");
}
