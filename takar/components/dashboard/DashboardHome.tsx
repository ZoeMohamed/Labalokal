import { ArrowUpRight, Plus, ReceiptText, Store } from "lucide-react";
import { tahapPanduan } from "@/lib/onboarding";
import { RingkasanKas } from "@/components/kas/RingkasanKas";
import Link from "next/link";
import type { Menu } from "@/types/menu";
import { formatRupiah } from "@/lib/formatRupiah";
import { MenuCard } from "@/components/ui/MenuCard";
import { AlertInbox } from "@/components/dashboard/AlertInbox";
import type { AlertTampil } from "@/lib/services/alerts";
import { tanggalIndonesia } from "@/lib/tanggal";

interface DashboardHomeProps {
  guideStep: number | null;
  businessName: string;
  regionName: string;
  menus: Menu[];
  latestDate: string;
  alerts: AlertTampil[];
}

export function DashboardHome({
  guideStep,
  businessName,
  regionName,
  menus,
  latestDate,
  alerts,
}: DashboardHomeProps) {
  const activeMenus = menus.filter((menu) => menu.status !== "diistirahatkan");
  const activeCount = activeMenus.length;
  const criticalMenus = activeMenus.filter(
    (menu) => menu.status === "tipis" || menu.status === "rugi",
  );
  const avgProfit = Math.round(
    activeMenus.reduce((total, menu) => total + menu.profit, 0) /
      (activeMenus.length || 1),
  );
  const formattedDate = tanggalIndonesia(latestDate);

  return (
    <div className="space-y-8">
      <header className="page-intro">
        <div className="min-w-0">
          <p className="eyebrow">RINGKASAN WARUNG</p>
          <h1>Selamat datang, {businessName}.</h1>
          <p>{regionName} · Pantau perubahan modal dan keuntungan menu harianmu.</p>
          <p className="mt-2 flex items-center gap-2 text-xs">
            <span className="inline-block h-2 w-2 rounded-full bg-accent-green" aria-hidden="true" />
            {latestDate
              ? "Harga pasar " + formattedDate
              : "Harga pasar belum tersedia"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/etalase" className="action-secondary">
            <Store size={16} aria-hidden="true" />
            Etalase
          </Link>
          <Link href="/dashboard/kas#catat-transaksi" className="action-primary">
            <ReceiptText size={16} aria-hidden="true" />
            Catat transaksi
          </Link>
        </div>
      </header>

      {guideStep && (
        <section aria-labelledby="lanjut-panduan" className="guide-panel">
          <div>
            <p className="eyebrow">LANGKAH AWAL · {guideStep} DARI {tahapPanduan.length}</p>
            <h2 id="lanjut-panduan" className="mt-1 text-lg font-semibold tracking-tight">
              {tahapPanduan[guideStep - 1].judul}
            </h2>
          </div>
          <Link href="/dashboard/panduan" className="action-secondary">
            {guideStep === 1 ? "Mulai panduan" : "Lanjutkan panduan"}
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </section>
      )}

      <section
        data-tour="dashboard-summary"
        className={
          "dashboard-focus " +
          (criticalMenus.length > 0 ? "dashboard-focus--warning" : "dashboard-focus--calm")
        }
      >
        <div>
          <p className="eyebrow">
            {criticalMenus.length > 0 ? "PERLU KAMU PERIKSA" : "KONDISI WARUNG"}
          </p>
          <h2>
            {criticalMenus.length > 0
              ? criticalMenus.length + " menu perlu diperhatikan."
              : activeCount > 0
                ? "Belum ada menu yang perlu diperiksa."
                : "Mulai dengan menambahkan menu pertamamu."}
          </h2>
          <p>
            {criticalMenus.length > 0
              ? "Lihat menu dengan untung paling tipis lebih dulu. Periksa bahan yang paling besar pengaruhnya."
              : activeCount > 0
                ? "Kami akan menampilkan peringatan di sini saat perubahan harga mulai memengaruhi keuntungan."
                : "Masukkan resep dan harga jual untuk mulai menghitung modal per porsi."}
          </p>
        </div>
        <Link href={activeCount > 0 ? "/dashboard/menu" : "/dashboard/menu/tambah"} className="action-secondary shrink-0">
          {activeCount > 0 ? "Lihat daftar menu" : "Tambah menu"}
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </section>

      <section aria-label="Ringkasan kondisi usaha" className="grid gap-4 sm:grid-cols-3 sm:gap-6">
        <Metric label="Menu aktif" value={String(activeCount)} detail="Menu yang sedang dijual" />
        <Metric label="Untung rata-rata" value={formatRupiah(avgProfit)} detail="Per porsi, sebelum biaya bulanan" />
        <Metric label="Menu perlu dicek" value={String(criticalMenus.length)} detail="Untung tipis atau sedang rugi" />
      </section>

      <section data-tour="dashboard-alerts">
        <SectionTitle
          title="Peringatan warung"
          note={alerts.length > 0 ? "Yang paling mendesak ditampilkan lebih dulu." : "Kabar penting tentang perubahan bahan dan keuntungan."}
        />
        <AlertInbox alerts={alerts} />
      </section>

      <section data-tour="dashboard-menus">
        <SectionTitle
          title="Menu yang dipantau"
          note="Diurutkan sesuai dampak perubahan harga terhadap keuntungan."
          action={
            <Link href="/dashboard/menu/tambah" className="action-secondary">
              <Plus size={16} aria-hidden="true" />
              Tambah menu
            </Link>
          }
        />
        <div className="grid grid-cols-1 gap-3">
          {activeMenus.length > 0 ? (
            activeMenus.map((menu) => <MenuCard key={menu.id} menu={menu} />)
          ) : (
            <div className="rounded-xl border border-dashed border-ink/20 bg-white/60 px-6 py-10 text-center">
              <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-brand-tint text-brand-green">
                <Store size={20} aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-lg font-semibold tracking-tight">
                Belum ada menu yang dihitung
              </h3>
              <p className="mx-auto mt-1 max-w-lg text-sm leading-relaxed text-ink/70">
                Isi resep dan harga jual untuk melihat modal serta keuntungan per porsi.
              </p>
              <Link href="/dashboard/menu/tambah" className="action-primary mt-4">
                <Plus size={16} aria-hidden="true" />
                Tambah menu pertama
              </Link>
            </div>
          )}
        </div>
        {activeMenus.length > 0 && (
          <p className="mt-3 text-xs leading-relaxed text-ink/65">
            Angka untung belum dikurangi sewa tempat, listrik bulanan, dan gaji pemilik.
          </p>
        )}
      </section>

      <section aria-label="Ringkasan kas warung">
        <RingkasanKas showLink />
      </section>
    </div>
  );
}

function Metric({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <dl className="metric-tile">
      <dt>{label}</dt>
      <dd>{value}</dd>
      <dd className="mt-1 text-xs font-normal tracking-normal text-ink/60">{detail}</dd>
    </dl>
  );
}

function SectionTitle({
  title,
  note,
  action,
}: {
  title: string;
  note: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        {note && <p>{note}</p>}
      </div>
      {action}
    </div>
  );
}
