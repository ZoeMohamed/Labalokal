"use client";

import {
  BookOpen,
  House,
  Settings,
  SlidersHorizontal,
  Utensils,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["Beranda", "/dashboard", House],
  ["Menu", "/dashboard/menu", Utensils],
  ["Buku kas", "/dashboard/kas", BookOpen],
  ["Coba harga", "/dashboard/simulator", SlidersHorizontal],
  ["Setelan", "/dashboard/pengaturan", Settings],
] as const;

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigasi utama" className="mobile-nav fixed inset-x-0 bottom-0 z-50 flex md:hidden">
      {links.map(([label, href, Icon]) => {
        const active =
          href === "/dashboard"
            ? pathname === href
            : href === "/dashboard/menu"
              ? pathname.startsWith(href)
              : pathname === href || pathname.startsWith(href + "/");

        return (
          <Link
            key={href}
            href={href}
            data-tour={href === "/dashboard/pengaturan" ? "nav-settings" : undefined}
            prefetch={false}
            aria-current={active ? "page" : undefined}
            className="mobile-nav-link"
          >
            <Icon size={19} strokeWidth={active ? 2.1 : 1.7} aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
