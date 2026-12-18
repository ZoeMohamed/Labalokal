"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { createClient } from "@/lib/supabase/client";

export function ErrorFallback({
  error,
  reset,
  contained = false,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  contained?: boolean;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const msg = error?.message ?? "";
  const isConfigIssue =
    msg.includes("DATABASE_URL") ||
    msg.includes("POOLER_HOST") ||
    msg.includes("ENOTFOUND");

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Abaikan bila konfigurasi Supabase belum tersedia; tetap arahkan ke /login.
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <main className={`flex items-center justify-center bg-cream p-5 ${contained ? "min-h-[60vh]" : "min-h-screen"}`}>
      <section className="w-full max-w-xl bg-white p-6 text-center brutal-card sm:p-8">
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        <h1 className="mt-4 font-heading text-3xl font-extrabold sm:text-4xl">
          Koneksi data belum siap
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink/75">
          {isConfigIssue
            ? "Database belum dapat dihubungi. Pastikan DATABASE_URL di lingkungan aplikasi sudah diisi dengan connection string Supabase yang valid (bukan template contoh)."
            : "Terjadi kendala saat memuat data warung. Coba muat ulang atau gunakan demo tanpa akun terlebih dahulu."}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="action-primary">
            Coba lagi
          </button>
          <Link href="/demo" className="action-secondary">
            Buka demo tanpa akun
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="action-secondary disabled:opacity-60"
          >
            {signingOut ? "Keluar…" : "Keluar akun"}
          </button>
        </div>
      </section>
    </main>
  );
}
