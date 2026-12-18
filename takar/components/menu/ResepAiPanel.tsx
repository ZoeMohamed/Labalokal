"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Camera, Sparkles } from "lucide-react";
import {
  DEMO_SAMPLE_RECIPE_TEXT,
  MAX_RECIPE_TEXT_LENGTH,
  type RecipeDraftResult,
} from "@/lib/ai/resep-draft";

const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/heic",
  "image/heif",
]);
const MAX_BYTES = 8 * 1024 * 1024;

export function ResepAiPanel({
  onApply,
}: {
  onApply: (draft: NonNullable<RecipeDraftResult["draft"]>, warnings: string[]) => void;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState("Membaca catatan…");
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  async function submitDraftRequest(
    requestInit: RequestInit,
    loadingText: string,
    fallbackError: string,
  ) {
    setBusy(true);
    setBusyLabel(loadingText);
    setError(null);
    setInfo(null);
    setWarnings([]);

    try {
      const response = await fetch("/api/ai/parse-resep", {
        method: "POST",
        ...requestInit,
      });
      const rawBody = await response.text();
      let result: RecipeDraftResult | null = null;
      try {
        result = JSON.parse(rawBody) as RecipeDraftResult;
      } catch {
        result = null;
      }
      if (!result) {
        setError(
          `Server belum mengembalikan hasil bacaan (HTTP ${response.status}). Muat ulang halaman atau isi bahan manual di bawah.`,
        );
        return;
      }
      if (!response.ok || !result.success || !result.draft) {
        setError(result.error || fallbackError);
        return;
      }

      onApply(result.draft, result.warnings);
      const total = result.draft.ingredients.length;
      const butuhHarga = result.draft.ingredients.filter(
        (item) => item.bahan.jenis === "baru" || item.harga === null,
      ).length;
      setInfo(
        `Draf diisi: ${total} bahan ditambahkan (${total - butuhHarga} sudah punya data harga${
          butuhHarga > 0 ? `, ${butuhHarga} perlu diisi harga belanjanya` : ""
        }). Periksa takaran di bawah sebelum menyimpan.`,
      );
      setWarnings(result.warnings);
    } catch {
      setError("Koneksi bermasalah saat membaca catatan. Isi bahan secara manual di bawah.");
    } finally {
      setBusy(false);
    }
  }

  async function handleParseText() {
    if (!text.trim() || busy) return;
    await submitDraftRequest(
      {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      },
      "Membaca catatan…",
      "Catatan resep belum terbaca. Isi manual di form di bawah.",
    );
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || busy) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Gunakan foto PNG, JPG, WEBP, HEIC, atau HEIF.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Ukuran foto maksimal 8 MB.");
      return;
    }

    setPhotoName(file.name);
    const formData = new FormData();
    formData.append("image", file);
    await submitDraftRequest(
      { body: formData },
      "Membaca foto catatan…",
      "Foto catatan resep belum terbaca. Coba foto yang lebih jelas atau ketik manual.",
    );
  }

  return (
    <details className="brutal-card bg-white p-5 sm:p-6">
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 font-heading text-lg font-extrabold">
        <span className="inline-flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-accent-green" aria-hidden="true" />
          Isi cepat dari catatan resep (AI)
        </span>
        <span className="text-xs font-semibold text-ink/70">Teks bebas atau foto catatan</span>
      </summary>

      <div className="mt-4 space-y-3 border-t border-ink/15 pt-4">
        <p className="text-sm text-ink/80">
          Ketik bahan sekali masak atau unggah foto catatan resep. AI menyiapkan draf form agar tidak perlu memilih bahan satu per satu.
        </p>

        <label className="block font-heading text-sm font-bold">
          Catatan resep sekali masak
          <textarea
            rows={3}
            maxLength={MAX_RECIPE_TEXT_LENGTH}
            disabled={busy}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Contoh: Soto ayam jual 15rb, sekali masak 10 porsi: ayam 1,5 kg, beras 1 kg, bawang merah 100 gr, minyak 200 ml, kemasan 1000/porsi"
            className="mt-1 w-full bg-cream p-3 font-mono text-sm brutal-border-2 focus:bg-white"
          />
        </label>

        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/heic,image/heif"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Unggah foto catatan resep"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy || !text.trim()}
            onClick={handleParseText}
            className="action-primary disabled:opacity-50"
          >
            {busy ? busyLabel : "Buat draf resep"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
            className="action-secondary inline-flex items-center gap-2 text-sm disabled:opacity-50"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            {busy && photoName ? "Memproses foto…" : "Foto catatan resep"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setText(DEMO_SAMPLE_RECIPE_TEXT);
              setError(null);
            }}
            className="text-sm font-bold underline underline-offset-4 disabled:opacity-50"
          >
            Pakai contoh catatan
          </button>
        </div>

        {photoName && !error && (
          <p className="font-mono text-xs text-ink/70">Foto dipilih: {photoName}</p>
        )}

        {error && (
          <p role="alert" className="bg-critical-red/10 p-3 text-sm font-bold text-critical-red brutal-border-2">
            {error}
          </p>
        )}

        {info && (
          <div role="status" className="space-y-2 bg-brand-tint p-3 text-sm brutal-border-2">
            <p className="font-bold text-accent-green">{info}</p>
            {warnings.length > 0 && (
              <ul className="list-disc space-y-1 pl-5 text-xs text-ink/80">
                {warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </details>
  );
}
