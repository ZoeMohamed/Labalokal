import { Suspense } from "react";
import { getDbBusinessProfile, getDbMenus } from "@/lib/services/menu-engine";
import { hargaPasarPerluDiperbarui, labelWaktuRelatif, keIsoTanggal, tanggalIndonesia } from "@/lib/tanggal";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { MobileHeader } from "@/components/layout/MobileHeader";
import { MobileNav } from "@/components/layout/MobileNav";
import { TurInteraktif } from "@/components/onboarding/TurInteraktif";

export const dynamic = "force-dynamic";

async function DashboardNavigation() {
  const [profile, { menus }] = await Promise.all([
    getDbBusinessProfile(),
    getDbMenus(),
  ]);

  const activeMenus = menus.filter((menu) => menu.status !== "diistirahatkan");
  const criticalCount = activeMenus.filter((menu) => menu.status === "tipis" || menu.status === "rugi").length;
  const menuCount = activeMenus.length;
  const sinkron = labelWaktuRelatif(profile.last_ingest_time);

  const hargaIso = keIsoTanggal(profile.latest_price_date);
  const hargaBasi = hargaPasarPerluDiperbarui(hargaIso, profile.last_ingest_time);

  return (
    <>
      <DashboardSidebar
        businessName={profile.name}
        regionName={profile.region_name}
        criticalCount={criticalCount}
        menuCount={menuCount}
        lastSyncText={sinkron.teks}
        priceDateText={hargaIso ? tanggalIndonesia(hargaIso) : null}
        priceStale={hargaBasi}
      />
      <MobileHeader
        regionName={profile.region_name}
        hargaTanggal={hargaIso ? tanggalIndonesia(hargaIso) : null}
        hargaBasi={hargaBasi}
      />
    </>
  );
}

function DashboardNavigationFallback() {
  return (
    <>
      <DashboardSidebar
        businessName="Warungmu"
        regionName="Menyiapkan lokasi"
        criticalCount={0}
        menuCount={0}
        lastSyncText="Menyiapkan data"
        priceDateText={null}
        priceStale={false}
      />
      <MobileHeader regionName="Warungmu" hargaTanggal={null} hargaBasi={false} />
    </>
  );
}

export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-cream pb-[calc(4rem+env(safe-area-inset-bottom))] md:flex-row md:pb-0">
      <a href="#konten-warung" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-60 focus:rounded-lg focus:bg-white focus:p-3">
        Langsung ke konten
      </a>
      <Suspense fallback={<DashboardNavigationFallback />}>
        <DashboardNavigation />
      </Suspense>
      <main id="konten-warung" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-9">
        <Suspense fallback={null}><TurInteraktif /></Suspense>
        {children}
      </main>
      <MobileNav />
    </div>
  );
}
