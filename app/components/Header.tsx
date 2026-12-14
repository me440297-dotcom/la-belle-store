"use client";

import { useEffect, useState } from "react";
import { Search, ShoppingBag, Menu, User, Heart, X, Globe, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/app/store/useCartStore";
import { useWishlistStore } from "@/app/store/useWishlistStore";
import { useLanguage } from "@/app/components/LanguageProvider";
import { useSettings } from "@/app/hooks/useSettings";
import { getBrandName } from "@/app/lib/settings";

export default function Header() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const menuOpen = openPath === pathname;
  const setMenuOpen = (open: boolean) => setOpenPath(open ? pathname : null);
  const { data: session } = useSession();
  const { locale, isRtl, t, toggleLocale } = useLanguage();
  const settings = useSettings();

  const totalItems = useCartStore((s) => s.items.reduce((acc, i) => acc + i.quantity, 0));
  const wishlistCount = useWishlistStore((s) => s.items.length);

  const brandName = getBrandName(settings, locale);

  const navItems = [
    { href: "/shop", label: t.nav.shop },
    ...(settings.aboutEnabled ? [{ href: "/about", label: t.nav.about }] : []),
    { href: "/track", label: t.nav.track },
  ];

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const openConcierge = () => {
    window.dispatchEvent(new CustomEvent("open-style-concierge"));
  };

  return (
    <header className="bg-white/95 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100">
      <div className="container mx-auto px-4 md:px-8 py-3.5 flex justify-between items-center gap-2">
        {/* Start: Mobile Menu + Search + Nav */}
        <div className="flex items-center gap-3 md:gap-6 flex-1">
          <button
            className="md:hidden p-1"
            onClick={() => setMenuOpen(true)}
            aria-label={t.nav.openMenu}
            aria-expanded={menuOpen}
          >
            <Menu className="w-6 h-6 text-brand-black" />
          </button>

          <Link href="/search" className="hidden md:block p-1" aria-label={t.nav.search}>
            <Search className="w-5 h-5 text-brand-black hover:text-gray-500 transition" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`transition relative py-1 ${
                  pathname === n.href
                    ? "text-black font-semibold after:absolute after:bottom-0 after:inset-x-0 after:h-[1.5px] after:bg-black"
                    : "text-gray-700 hover:text-black"
                }`}
              >
                {n.label}
              </Link>
            ))}
            {settings.conciergeEnabled && (
              <button
                type="button"
                onClick={openConcierge}
                className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-brand-ivory border border-brand-gold/40 text-brand-black hover:bg-brand-beige-light transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
                {t.nav.concierge}
              </button>
            )}
          </nav>
        </div>

        {/* Center: Dynamic Brand Name */}
        <div className="text-center flex justify-center min-w-0">
          <Link
            href="/"
            className="text-xl sm:text-3xl md:text-4xl font-serif font-bold tracking-wider text-brand-black truncate max-w-[140px] sm:max-w-none"
          >
            {brandName}
          </Link>
        </div>

        {/* End: Language Toggle + Wishlist + Account + Bag */}
        <div className="flex items-center justify-end gap-2.5 sm:gap-4 md:gap-5 flex-1">
          <button
            type="button"
            onClick={toggleLocale}
            title={t.nav.switchLangTitle}
            aria-label={t.nav.switchLangTitle}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-gray-200 bg-brand-ivory hover:border-black text-xs font-semibold text-brand-black transition cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-brand-gold" />
            <span>{t.nav.switchLang}</span>
          </button>

          <Link href="/search" className="md:hidden p-1" aria-label={t.nav.search}>
            <Search className="w-5 h-5 text-brand-black" />
          </Link>

          <Link href="/wishlist" className="relative hidden md:block p-1" aria-label={t.nav.wishlist}>
            <Heart className="w-5 h-5 text-brand-black hover:text-gray-500 transition" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -end-1.5 bg-brand-black text-brand-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            href="/login"
            className="hidden md:flex items-center gap-1.5 p-1 text-xs font-medium text-brand-black hover:text-gray-500 transition"
            aria-label={t.nav.account}
            title={session?.user?.name || t.nav.account}
          >
            <User className="w-5 h-5" />
          </Link>

          <Link href="/cart" className="relative p-1" aria-label={t.nav.cart}>
            <ShoppingBag className="w-5 h-5 text-brand-black hover:text-gray-500 transition" />
            <span className="absolute -top-1 -end-1.5 bg-brand-black text-brand-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
              {totalItems}
            </span>
          </Link>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-[60]">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMenuOpen(false)} />
          <div
            className={`absolute top-0 ${
              isRtl ? "right-0" : "left-0"
            } h-full w-76 max-w-[85%] bg-white shadow-2xl flex flex-col`}
          >
            <div className="flex items-center justify-between p-4 border-b">
              <span className="text-2xl font-serif font-bold">{brandName}</span>
              <button onClick={() => setMenuOpen(false)} aria-label={t.nav.closeMenu} className="p-1">
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 text-base">
              {[
                { href: "/", label: t.nav.home },
                ...navItems,
                { href: "/search", label: t.nav.search },
                { href: "/wishlist", label: `${t.nav.wishlist}${wishlistCount ? ` (${wishlistCount})` : ""}` },
                { href: "/login", label: session?.user ? t.nav.account : t.nav.login },
              ].map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  onClick={() => setMenuOpen(false)}
                  className={`block py-3.5 border-b border-gray-100 ${
                    pathname === n.href ? "font-bold text-black" : "text-gray-700"
                  }`}
                >
                  {n.label}
                </Link>
              ))}

              {settings.conciergeEnabled && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openConcierge();
                  }}
                  className="w-full mt-4 flex items-center justify-center gap-2 py-3 rounded-xl bg-brand-ivory border border-brand-gold/40 text-sm font-semibold"
                >
                  <Sparkles className="w-4 h-4 text-brand-gold" />
                  {t.nav.concierge}
                </button>
              )}
            </nav>

            <div className="p-4 border-t bg-gray-50 flex items-center justify-between">
              <span className="text-xs text-gray-500">{isRtl ? "اللغة" : "Language"}</span>
              <button
                type="button"
                onClick={toggleLocale}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-300 bg-white text-xs font-semibold"
              >
                <Globe className="w-3.5 h-3.5 text-brand-gold" />
                {t.nav.switchLang}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
