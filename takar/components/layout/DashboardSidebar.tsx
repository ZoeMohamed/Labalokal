"use client";

import { BrandLogo } from "@/components/layout/BrandLogo";
import {
  BookOpen,
  House,
  MapPin,
  Plus,
  ReceiptText,
  Settings,
  SlidersHorizontal,
  Store,
  Utensils,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const groups = [
  {
    label: "RUANG KERJA",
    links: [
      ["Beranda", "/dashboard", House],
      ["Daftar menu", "/dashboard/menu", Utensils],
      ["Buku kas", "/dashboard/kas", BookOpen],
    ],
  },
  {
    label: "PENGELOLAAN",
    links: [
      ["Etalase WhatsApp", "/dashboard/etalase", Store],
      ["Catat nota belanja", "/dashboard/belanja", ReceiptText],
      ["Simulator harga", "/dashboard/simulator", SlidersHorizontal],
    ],
  },
] as const;

function isActiveRoute(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === href;
  if (href === "/dashboard/menu") return pathname.startsWith("/dashboard/menu");
  return pathname === href;
}

interface DashboardSidebarProps {
  businessName: string;
  regionName: string;
  criticalCount: number;
  menuCount: number;
  lastSyncText: string;
  priceDateText: string | null;
  priceStale: boolean;
}

export function DashboardSidebar({
  businessName,
  regionName,
  criticalCount,
  menuCount,
  lastSyncText,
  priceDateText,
  priceStale,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Navigasi dan profil warung"
      className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-ink/10 bg-cream-surface px-4 py-6 md:flex lg:w-64"
    >
      <Link href="/dashboard" className="mb-8 block px-3 py-2">
        <BrandLogo />
      </Link>

      <nav className="flex-1 space-y-7" aria-label="Navigasi utama">
        {groups.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-3 text-[10px] font-bold tracking-[.14em] text-ink/40">
              {group.label}
            </p>
            <div className="grid gap-1">
              {group.links.map(([label, href, Icon]) => {
                const active = isActiveRoute(pathname, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    prefetch={false}
                    aria-current={active ? "page" : undefined}
                    className={
                      "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors " +
                      (active
                        ? "bg-brand-tint text-brand-green"
                        : "text-ink/70 hover:bg-cream hover:text-ink")
                    }
                  >
                    <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                    <span className="min-w-0 flex-1">{label}</span>
                    {label === "Beranda" && criticalCount > 0 && (
                      <span className="rounded-full bg-warning-yellow px-2 py-0.5 text-[11px] font-semibold text-ink">
                        {criticalCount}
                      </span>
                    )}
                    {label === "Daftar menu" && (
                      <span className="text-xs tabular-nums text-ink/45">{menuCount}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <Link href="/dashboard/menu/tambah" className="action-primary mt-6 w-full justify-start px-3">
        <Plus size={17} aria-hidden="true" />
        Tambah menu
      </Link>

      <div className="mt-5">
        <Link
          href="/dashboard/pengaturan"
          data-tour="nav-settings"
          aria-current={pathname === "/dashboard/pengaturan" ? "page" : undefined}
          className={
            "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors " +
            (pathname === "/dashboard/pengaturan"
              ? "bg-brand-tint text-brand-green"
              : "text-ink/65 hover:bg-cream hover:text-ink")
          }
        >
          <Settings size={18} strokeWidth={1.8} aria-hidden="true" />
          Pengaturan warung
        </Link>
      </div>

      <div className="sidebar-business-card mt-6">
        <p className="break-words text-sm font-semibold">{businessName}</p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-ink/65">
          <MapPin size={13} aria-hidden="true" />
          {regionName}
        </p>
        <div className="mt-3 border-t border-ink/10 pt-3 text-[11px] leading-relaxed text-ink/55">
          Harga pasar {priceDateText ?? "belum tersedia"}
          {priceStale && " · perlu diperbarui"}
          <br />
          Diperbarui {lastSyncText}
        </div>
      </div>
    </aside>
  );
}
