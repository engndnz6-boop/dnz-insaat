"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { Logo } from "@/components/brand/Logo";
import { brand } from "@/lib/brand";

const links = [
  { href: "/kurumsal-satis", label: "Kurumsal Satış" },
  { href: "/projelerimiz", label: "Yapılan İşler" },
  { href: "/katalog", label: "Ürünler" },
  { href: "/imalat-sistemleri", label: "İmalat Sistemleri" },
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/iletisim", label: "İletişim" },
];

export function Navbar() {
  const pathname = usePathname();
  const { totalItems } = useCart();
  const [open, setOpen] = useState(false);

  if (pathname.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-50 border-b border-black/10 bg-brand-soft/95 shadow-[0_6px_16px_-12px_rgba(185,28,28,0.45)] backdrop-blur print:hidden">
      <div className="hidden border-b border-black/5 bg-brand-navy text-[12px] text-white/85 lg:block">
        <div className="container-page flex h-8 items-center justify-between">
          <span>{brand.hours}</span>
          <a href={`tel:${brand.phoneTel}`} className="font-semibold tabular-nums hover:text-white">
            {brand.phone}
          </a>
        </div>
      </div>
      <div className="container-page flex h-16 items-center justify-between sm:h-[72px]">
        <Link href="/" className="group transition hover:opacity-90">
          <Logo tone="dark" />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : !link.href.includes("#") && pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap text-sm font-medium tracking-wide transition ${
                  active
                    ? "text-brand-navy font-semibold"
                    : "text-brand-bone/70 hover:text-brand-navy"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link href="/iletisim" className="btn-gold whitespace-nowrap px-4 py-2 text-[13px]">
            Teklif Al
          </Link>
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/sepet"
            className="relative inline-flex h-10 w-10 items-center justify-center text-brand-navy transition hover:text-brand-gold"
            aria-label="Sepet"
          >
            <ShoppingBag className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center bg-brand-gold px-1 text-[10px] font-bold text-white">
                {totalItems}
              </span>
            )}
          </Link>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center text-brand-navy lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-black/10 bg-brand-soft lg:hidden">
          <nav className="container-page flex flex-col gap-1 py-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="px-2 py-3 text-sm font-medium text-brand-bone hover:text-brand-navy"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/iletisim"
              onClick={() => setOpen(false)}
              className="btn-gold mt-2 w-full py-3"
            >
              Teklif Al
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
