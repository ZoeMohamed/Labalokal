import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { getLedger } from "@/lib/kas/data";
import { entryAmounts } from "@/lib/kas/ledger";
import { formatRupiah } from "@/lib/formatRupiah";
import { tanggalIndonesia } from "@/lib/tanggal";

export async function RingkasanKas({
  showLink = false,
}: {
  showLink?: boolean;
}) {
  const { rows, since, today } = await getLedger();
  const totals = { gross: 0, fees: 0, margin: 0, expense: 0, cash: 0 };
  const daily = new Map<string, number>();
  for (let offset = 6; offset >= 0; offset--) {
    const day = new Date(today + "T12:00:00Z");
    day.setUTCDate(day.getUTCDate() - offset);
    daily.set(day.toISOString().slice(0, 10), 0);
  }
  for (const row of rows) {
    const amount = entryAmounts(row);
    if (daily.has(row.date))
      daily.set(row.date, daily.get(row.date)! + amount.cash);
    for (const k of Object.keys(totals) as (keyof typeof totals)[])
      totals[k] += amount[k];
  }
  return (
    <section className="cash-sheet">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold">Kas warung</h2>
          <p className="mt-1 text-sm text-white/85">
            {tanggalIndonesia(since)} – {tanggalIndonesia(today)} ·{" "}
            {rows.length} transaksi
          </p>
        </div>
        {showLink && (
          <Link
            href="/dashboard/kas"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline decoration-white/50 underline-offset-4"
          >
            Buka buku kas <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        )}
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 lg:grid-cols-4">
        <div className="col-span-full border-b border-white/30 pb-4">
          <dt className="text-sm text-white/85">Arus kas bersih</dt>
          <dd className="mt-1 break-words font-heading text-4xl font-bold tabular-nums tracking-tight sm:text-5xl">
            {formatRupiah(totals.cash)}
          </dd>
        </div>
        {(
          [
            ["Omzet", "gross"],
            ["Komisi", "fees"],
            ["Pengeluaran", "expense"],
            ["Sisa setelah modal dan komisi", "margin"],
          ] as const
        ).map(([label, key]) => (
          <div key={key} className="min-w-0">
            <dt className="text-xs text-white/85">{label}</dt>
            <dd className="mt-1 break-words font-heading text-lg font-bold tabular-nums">
              {formatRupiah(totals[key])}
            </dd>
          </div>
        ))}
      </dl>
      {rows.length > 0 && (
        <details className="mt-4">
          <summary className="cursor-pointer py-1 text-sm font-semibold">
            Arus kas harian · 7 hari
          </summary>
          <dl className="mt-2 grid gap-1">
            {Array.from(daily, ([day, net]) => (
              <div
                key={day}
                className="flex justify-between border-b border-white/20 py-1"
              >
                <dt>{tanggalIndonesia(day)}</dt>
                <dd>{formatRupiah(net)}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </section>
  );
}
