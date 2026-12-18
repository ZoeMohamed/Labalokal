"use client";

import { useState } from "react";
import { MenuCard } from "@/components/ui/MenuCard";
import type { Menu, MenuStatus } from "@/types/menu";

interface MenuListProps {
  menus: Menu[];
}

export function MenuList({ menus }: MenuListProps) {
  const [active, setActive] = useState<MenuStatus | undefined>();

  const counts = {
    all: menus.length,
    sehat: menus.filter((menu) => menu.status === "sehat").length,
    tipis: menus.filter((menu) => menu.status === "tipis").length,
    rugi: menus.filter((menu) => menu.status === "rugi").length,
    diistirahatkan: menus.filter((menu) => menu.status === "diistirahatkan").length,
  };

  const filters: { label: string; count: number; status?: MenuStatus }[] = [
    { label: "Semua menu", count: counts.all },
    { label: "Sehat", count: counts.sehat, status: "sehat" },
    { label: "Untung tipis", count: counts.tipis, status: "tipis" },
    { label: "Rugi", count: counts.rugi, status: "rugi" },
    { label: "Diistirahatkan", count: counts.diistirahatkan, status: "diistirahatkan" },
  ];

  const visibleMenus = active
    ? menus.filter((menu) => menu.status === active)
    : menus;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kondisi menu">
        {filters.map((filter) => (
          <button
            type="button"
            key={filter.label}
            aria-pressed={active === filter.status}
            onClick={() => setActive(filter.status)}
            className="filter-pill"
          >
            {filter.label}
            <span>{filter.count}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3">
        {visibleMenus.length > 0 ? (
          visibleMenus.map((menu) => <MenuCard heading="h2" key={menu.id} menu={menu} />)
        ) : (
          <div className="rounded-xl border border-dashed border-ink/20 bg-white/60 px-6 py-10 text-center">
            <h3 className="text-base font-semibold">Belum ada menu di kategori ini.</h3>
            <p className="mt-1 text-sm text-ink/65">
              Pilih kategori lain untuk melihat menu yang sudah kamu catat.
            </p>
          </div>
        )}
      </div>

      <p className="text-xs leading-relaxed text-ink/60">
        Angka untung per porsi belum dikurangi sewa tempat, listrik bulanan, dan gaji pemilik.
      </p>
    </div>
  );
}
