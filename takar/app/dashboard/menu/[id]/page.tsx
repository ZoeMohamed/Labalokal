import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HargaLokasi } from "@/components/menu/HargaLokasi";
import { getDbBusinessProfile, getDbMenuDetail } from "@/lib/services/menu-engine";
import { statusClass } from "@/lib/utils";
import { formatRupiah } from "@/lib/formatRupiah";
import { MenuPriceActions } from "@/components/menu/MenuPriceActions";
import { MenuAvailabilityAction } from "@/components/menu/MenuAvailabilityAction";
import { MenuDeleteAction } from "@/components/menu/MenuDeleteAction";

export const dynamic = "force-dynamic";

export default async function MenuDetailPage({
  params, searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ wilayah?: string | string[]; komisi?:string }>;
}) {
  const { id } = await params;
  const [menu, profile, query] = await Promise.all([getDbMenuDetail(id), getDbBusinessProfile(), searchParams]);

  if (!menu) {
    notFound();
  }

  const sellPrice = menu.sellPrice;
  const modal = menu.modal;
  const profit = menu.profit;
  const profitRate = menu.profitRate;
  const status = menu.status;

  const suggestedProfit = menu.suggestedPrice - modal;
  const suggestedMargin = Math.round((suggestedProfit / menu.suggestedPrice) * 100 * 10) / 10;
  const priceAdjustment = menu.suggestedPrice - sellPrice;

  const driver = menu.driverNote;

  return (
    <div className="space-y-7">
      {/* Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="action-secondary"
          >
            Kembali ke Beranda
          </Link>
          <Link
            href={`/dashboard/menu/${id}/edit`}
            className="action-secondary"
          >
            Ubah Resep dan Porsi
          </Link>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <MenuAvailabilityAction menuId={id} active={status !== "diistirahatkan"} />
          <MenuDeleteAction menuId={id} menuName={menu.name} />
        </div>
      </div>

      {/* Main Header Card */}
      <section className="bg-white p-6 sm:p-8 brutal-card">
        <div className="grid min-w-0 items-start gap-5 xl:grid-cols-2">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span
                className={`px-2.5 py-0.5 text-xs font-heading font-bold brutal-border-2 ${statusClass(status)}`}
              >
                {status} ({profitRate.toLocaleString("id-ID")}%)
              </span>
              <span className="font-mono text-xs font-bold text-ink/70">
                {menu.category} · Sekali masak menghasilkan {menu.batchYield} porsi
              </span>
            </div>
            <h1 className="font-heading text-4xl font-bold tracking-tight sm:text-5xl">
              {menu.name}
            </h1>
          </div>
          <div className="money-panel min-w-0 rounded-xl bg-brand-tint p-5">
            <span className="block font-mono text-xs font-bold uppercase text-ink/70">
              Sisa setelah modal per porsi
            </span>
            <strong
              className={`money-result font-mono ${
                status === "rugi"
                  ? "text-critical-red"
                  : status === "tipis"
                    ? "text-warning-ink"
                    : "text-accent-green"
              }`}
            >
              {formatRupiah(profit)}
            </strong>
            <div className="flex flex-wrap justify-between gap-2 border-t border-ink/20 pt-2 font-mono text-xs font-bold">
              <span>Harga Jual: {formatRupiah(sellPrice)}</span>
              <span>Modal: {formatRupiah(modal)}</span>
            </div>
          </div>
        </div>
        <p className="mt-4 text-sm text-ink/70">Sisa per porsi belum memperhitungkan sewa dan listrik bulanan.</p>
      </section>

      <Suspense fallback={<p role="status">Mengambil harga bahan per kota…</p>}>
        <HargaLokasi komisi={query.komisi && /^([0-9]|[12][0-9]|3[0-5])$/.test(query.komisi) ? Number(query.komisi) : 20} menu={menu} regionId={profile.region_id} pilihan={typeof query.wilayah === "string" ? query.wilayah : undefined} />
      </Suspense>

      <section className="insight-card p-6 sm:p-8">
        <p className="eyebrow">ANALISIS PENYEBAB</p>
        <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight">Bahan mana yang paling menekan untung?</h2>
        {driver ? (
          <div className="mt-5 grid gap-3 md:grid-cols-[1.3fr_1fr]">
            <div className="insight-primary">
              <p className="eyebrow">PENGARUH TERBESAR</p>
              <h3 className="mt-2 text-xl font-semibold tracking-tight">{driver.driverName}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink/70">
                Harga bahan naik {driver.driverPct}% dan menambah modal sekitar {formatRupiah(driver.driverRp)} per porsi.
              </p>
              <strong className="mt-3 block text-xl font-semibold tabular-nums">
                +{formatRupiah(driver.driverRp)} <span className="text-xs font-normal text-ink/60">per porsi</span>
              </strong>
            </div>
            {driver.altRp > 0 && (
              <div className="rounded-xl border border-ink/10 bg-white/65 p-4">
                <p className="eyebrow">DAMPAK BAHAN LAIN</p>
                <h3 className="mt-2 text-lg font-semibold tracking-tight">{driver.altName}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink/70">
                  Harga bahan naik {driver.altPct}% dengan tambahan modal {formatRupiah(driver.altRp)} per porsi.
                </p>
              </div>
            )}
          </div>
        ) : (
          <p className="mt-3 text-sm leading-relaxed text-ink/70">
            Belum ada kenaikan yang terukur pada bahan resep ini.
          </p>
        )}
        <Link href={\`/dashboard/simulator?menuId=\${id}&price=\${sellPrice}\`} className="action-secondary mt-5">
          Coba perubahan harga
        </Link>
      </section>

      {/* Ingredient Breakdown & Recommendation */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Ingredients Table */}
        <section className="bg-white p-6 brutal-card lg:col-span-7">
          <div className="mb-4 flex items-center justify-between border-b border-ink/10 pb-4">
            <div>
              <h2 className="font-heading text-2xl font-extrabold">
                Rincian modal per porsi
              </h2>
            </div>
            <span className="rounded-full bg-cream px-3 py-1.5 font-mono text-xs font-semibold text-ink/70">
              Total: {formatRupiah(modal)}
            </span>
          </div>

          {/* FR-28 / BR-10 — peringatan cakupan data.
              Kalau sebagian besar modal berasal dari perkiraan, angka di atas
              harus dibaca sebagai perkiraan juga. Diam soal ini = menyesatkan. */}
          {typeof menu.cakupan === "number" && menu.cakupan < 70 && (
            <div className="mb-4 bg-warning-yellow p-3 brutal-border-2">
              <p className="font-heading text-sm font-bold">
                Perbarui harga belanja saat ada perubahan
              </p>
              <p className="mt-1 text-xs">
                Baru {menu.cakupan}% modal yang mengikuti perubahan harga pasar setiap hari
                {menu.bahanTanpaHarga && menu.bahanTanpaHarga > 0
                  ? `, dan ${menu.bahanTanpaHarga} bahan belum ada harganya`
                  : ""}
                . Harga belanjamu tetap dipakai sesuai catatan terakhir. Catat nota baru saat harganya berubah.
              </p>
            </div>
          )}

          <div className="space-y-3">
            {menu.ingredients.map((item, index) => {
              const pct = modal > 0 ? ((item.cost / modal) * 100).toFixed(1) : "0";
              return (
                <div
                  key={item.name}
                  className="flex flex-col justify-between gap-2 border-b border-ink/10 py-3 last:border-b-0 sm:flex-row"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="font-heading text-base">
                        {item.name}
                      </strong>
                      <span
                        className={`px-1.5 text-[10px] font-mono font-bold border border-ink ${
                          item.source === "DATA PASAR"
                            ? "bg-accent-green text-white"
                            : "bg-cream text-ink"
                        }`}
                      >
                        {item.source}
                      </span>
                    </div>
                    <div className="font-mono text-xs text-ink/70">
                      {item.quantity}
                    </div>
                  </div>
                  <div className="text-right">
                    <strong className="font-mono">
                      {formatRupiah(item.cost)}
                    </strong>
                    <span className="block text-[11px] font-bold text-ink/80">
                      {pct}% dari total modal
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-ink/15 pt-4 font-mono font-bold">
            <span>TOTAL MODAL SEKARANG:</span>
            <span className="text-brand-green text-lg">
              {formatRupiah(modal)}
            </span>
          </div>
        </section>

        {/* Aside: Smart Recommendation & Price Action */}
        <aside aria-label="Harga jual menu" className="space-y-6 lg:col-span-5">
          <div className="cash-sheet">
            <h3 className="font-heading text-xl font-bold">
              {priceAdjustment > 0 ? "Saran harga jual" : "Harga jual saat ini"}
            </h3>
            <strong className="my-3 block font-heading text-4xl">{formatRupiah(menu.suggestedPrice)}</strong>
            {priceAdjustment > 0 && <p className="mb-2 text-sm">Naik {formatRupiah(priceAdjustment)} dari harga saat ini.</p>}
            <p className="mb-4 text-sm">Sisa setelah modal {formatRupiah(suggestedProfit)} per porsi ({suggestedMargin}%).</p>
            {priceAdjustment > 0 && (
              <MenuPriceActions
                menuId={id}
                menuName={menu.name}
                currentPrice={sellPrice}
                suggestedPrice={menu.suggestedPrice}
              />
            )}
          </div>
        </aside>
      </div>

      {/* Dynamic Profit History Chart */}
      <DynamicProfitHistory
        menuName={menu.name}
        history={menu.history}
      />
    </div>
  );
}

function DynamicProfitHistory({
  menuName,
  history,
}: {
  menuName: string;
  history: Array<{ date: string; label: string; hpp: number; profit: number }>;
}) {
  if (!history || history.length === 0) {
    return null;
  }

  const profits = history.map((h) => h.profit);
  const minProfit = Math.min(...profits, 0);
  const maxProfit = Math.max(...profits, 0);
  const range = maxProfit - minProfit || 1;

  // Build SVG points: X from 30 to 570, Y from 170 (min) to 30 (max)
  const width = 600;
  const height = 200;
  const paddingX = 40;
  const paddingY = 30;

  const points = history.map((h, i) => {
    const x = paddingX + (i / (history.length - 1 || 1)) * (width - 2 * paddingX);
    const normalizedY = (h.profit - minProfit) / range;
    const y = height - paddingY - normalizedY * (height - 2 * paddingY);
    return { x: Math.round(x), y: Math.round(y), profit: h.profit, label: h.label };
  });

  const polylineStr = points.map((p) => `${p.x},${p.y}`).join(" ");

  const peak = Math.max(...profits);
  const firstLabel = history[0]?.label || "";
  const last = history[history.length - 1];

  return (
    <section className="bg-white p-6 sm:p-8 brutal-card">
      <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row">
        <div>
          <h2 className="font-heading text-2xl font-extrabold">
            Riwayat Untung 30 Hari Terakhir
          </h2>
          <p className="text-xs font-medium text-ink/70">
            Perubahan untung per porsi {menuName} dari catatan harga bahan harian.
          </p>
        </div>
        <span className="w-fit bg-cream p-1.5 font-mono text-xs border border-ink">
          Tertinggi {formatRupiah(peak)} · Terakhir {formatRupiah(last.profit)}
        </span>
      </div>

      <div className="overflow-x-auto">
        <div className="relative h-48 rounded-xl border border-ink/10 bg-cream p-4 sm:h-64">
          <svg
            className="relative h-full w-full"
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={`Grafik untung 30 hari ${menuName}`}
          >
            {/* Connecting Polyline */}
            <polyline
              fill="none"
              stroke="var(--brand-green)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polylineStr}
            />

            {/* Individual Data Points */}
            {points.map((p, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === points.length - 1;
              const isKeyPoint = isFirst || isLast || idx % 7 === 0;

              if (!isKeyPoint) return null;

              return (
                <circle
                  key={idx}
                  cx={p.x}
                  cy={p.y}
                  r={isLast ? 7 : 5}
                  fill="var(--accent-green)"
                  stroke="var(--brand-green)"
                  strokeWidth={isLast ? 3 : 2}
                />
              );
            })}
          </svg>

        </div>

        <div className="flex justify-between px-4 pt-2 font-mono text-[11px] text-ink/70">
          <span>{firstLabel}</span>
          <span>{history[Math.floor(history.length / 2)]?.label}</span>
          <span>{last.label}</span>
        </div>
      </div>
    </section>
  );
}
