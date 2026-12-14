"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, Search, Sparkles, Info, Grid } from "lucide-react";
import { useLanguage } from "@/app/components/LanguageProvider";
import { useCartStore } from "@/app/store/useCartStore";
import { useSettings } from "@/app/hooks/useSettings";

export default function MobileBottomDock() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const settings = useSettings();
  const totalItems = useCartStore((s) => s.items.reduce((acc, i) => acc + i.quantity, 0));

  if (pathname?.startsWith("/admin")) return null;

  const openConcierge = () => {
    window.dispatchEvent(new CustomEvent("open-style-concierge"));
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-[75] bg-white/95 backdrop-blur-md border-t border-gray-200 px-2 py-1.5 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
    >
      <Link
        href="/"
        className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium ${
          pathname === "/" ? "text-black font-bold" : "text-gray-500"
        }`}
      >
        <Home className="w-5 h-5" />
        <span>{t.nav.home}</span>
      </Link>

      {settings.aboutEnabled ? (
        <Link
          href="/about"
          className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium ${
            pathname === "/about" ? "text-black font-bold" : "text-gray-500"
          }`}
        >
          <Info className="w-5 h-5" />
          <span>{t.nav.about}</span>
        </Link>
      ) : (
        <Link
          href="/shop"
          className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium ${
            pathname === "/shop" ? "text-black font-bold" : "text-gray-500"
          }`}
        >
          <Grid className="w-5 h-5" />
          <span>{t.nav.shop}</span>
        </Link>
      )}

      {settings.conciergeEnabled && (
        <button
          type="button"
          onClick={openConcierge}
          className="flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-semibold text-brand-black"
        >
          <span className="w-8 h-8 -mt-4 rounded-full bg-brand-black text-brand-gold flex items-center justify-center shadow-lg border border-brand-gold/50">
            <Sparkles className="w-4 h-4" />
          </span>
          <span>{t.nav.concierge}</span>
        </button>
      )}

      <Link
        href="/search"
        className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium ${
          pathname === "/search" ? "text-black font-bold" : "text-gray-500"
        }`}
      >
        <Search className="w-5 h-5" />
        <span>{t.nav.search}</span>
      </Link>

      <Link
        href="/cart"
        className={`relative flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-medium ${
          pathname === "/cart" ? "text-black font-bold" : "text-gray-500"
        }`}
      >
        <div className="relative">
          <ShoppingBag className="w-5 h-5" />
          {totalItems > 0 && (
            <span className="absolute -top-1.5 -end-2 bg-black text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
              {totalItems}
            </span>
          )}
        </div>
        <span>{t.nav.cart}</span>
      </Link>
    </nav>
  );
}
