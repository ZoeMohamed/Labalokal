import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Menu } from "@/types/menu";
import { formatRupiah } from "@/lib/formatRupiah";
import { statusLabel } from "@/lib/utils";

export function MenuCard({
  menu,
  heading: Heading = "h3",
}: {
  menu: Menu;
  heading?: "h2" | "h3";
}) {
  const isLoss = menu.status === "rugi";
  const isThin = menu.status === "tipis";
  const isPaused = menu.status === "diistirahatkan";
  const statusTone = isLoss
    ? "status-tag status-tag--loss"
    : isThin
      ? "status-tag status-tag--warning"
      : "status-tag status-tag--quiet";
  const profitTone = isLoss
    ? "text-critical-red"
    : isThin
      ? "text-warning-ink"
      : "text-ink";
  const barTone = isLoss
    ? "bg-critical-red"
    : isThin
      ? "bg-warning-ink"
      : "bg-ink/50";

  return (
    <Link
      href={"/dashboard/menu/" + menu.id}
      prefetch={false}
      className="menu-row group min-w-0"
      aria-label={menu.name + ", untung " + formatRupiah(menu.profit) + " per porsi"}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Heading className="menu-row-title">{menu.name}</Heading>
          <span className={statusTone}>
            {statusLabel(menu.status)}
            {!isPaused && " · " + menu.profitRate.toLocaleString("id-ID") + "%"}
          </span>
        </div>
        <p className="menu-row-note">
          {menu.driver ? "Bahan paling berpengaruh: " + menu.driver : "Belum ada bahan utama yang tercatat"}
        </p>
        <div
          className="menu-row-progress"
          role="img"
          aria-label={"Untung setara " + menu.profitRate + " persen dari harga jual"}
        >
          <span
            className={barTone}
            style={{ width: Math.max(0, Math.min(100, menu.profitRate)) + "%" }}
          />
        </div>
      </div>

      <div className="menu-row-meta">
        <span className="menu-row-meta-label">Untung per porsi</span>
        <strong className={profitTone}>{formatRupiah(menu.profit)}</strong>
        <p className="menu-row-price">Harga jual {formatRupiah(menu.price)}</p>
      </div>

      <ChevronRight className="menu-row-chevron text-ink/35 transition-transform group-hover:translate-x-0.5 group-hover:text-accent-green" size={19} aria-hidden="true" />
    </Link>
  );
}
