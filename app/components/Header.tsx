"use client";

import { Search, ShoppingBag, User, Heart, Globe, Sparkles } from "lucide-react";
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
  const { data: session } = useSession();
  const { locale, t, toggleLocale } = useLanguage();
  const settings = useSettings();

  const totalItems = useCartStore((s) => s.items.reduce((acc, i) => acc + i.quantity, 0));
  const wishlistCount = useWishlistStore((s) => s.items.length);

  const brandName = getBrandName(settings, locale);

  const navItems = [
    { href: "/shop", label: t.nav.shop },
    ...(settings.aboutEnabled ? [{ href: "/about", label: t.nav.about }] : []),
    { href: "/track", label: t.nav.track },
  ];

  const openConcierge = () => {
    window.dispatchEvent(new CustomEvent("open-style-concierge"));
  };

  return (
    <header className="bg-white/95 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100">
      <div className="container mx-auto px-4 md:px-8 py-3.5 flex justify-between items-center gap-2">
        {/* Start: Mobile Language Switcher | Desktop Search + Nav + AI Stylist */}
        <div className="flex items-center gap-3 md:gap-6 flex-1">
          <button
            type="button"
            onClick={toggleLocale}
            title={t.nav.switchLangTitle}
            aria-label={t.nav.switchLangTitle}
            className="md:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-gray-200 bg-brand-ivory hover:border-black text-xs font-semibold text-brand-black transition cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-brand-gold" />
            <span>{t.nav.switchLang}</span>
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
                className="hidden lg:inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-brand-ivory border border-brand-gold/40 text-brand-black hover:bg-brand-beige-light transition cursor-pointer"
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
            className="text-xl sm:text-3xl md:text-4xl font-serif font-bold tracking-wider text-brand-black truncate max-w-[160px] sm:max-w-none"
          >
            {brandName}
          </Link>
        </div>

        {/* End: Mobile (Login + Wishlist) | Desktop (Language + Wishlist + Login + Bag) */}
        <div className="flex items-center justify-end gap-3 sm:gap-4 md:gap-5 flex-1">
          <button
            type="button"
            onClick={toggleLocale}
            title={t.nav.switchLangTitle}
            aria-label={t.nav.switchLangTitle}
            className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-gray-200 bg-brand-ivory hover:border-black text-xs font-semibold text-brand-black transition cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-brand-gold" />
            <span>{t.nav.switchLang}</span>
          </button>

          <Link
            href="/login"
            className="flex items-center gap-1.5 p-1 text-xs font-medium text-brand-black hover:text-gray-500 transition"
            aria-label={t.nav.account}
            title={session?.user?.name || t.nav.account}
          >
            <User className="w-5 h-5" />
          </Link>

          <Link href="/wishlist" className="relative p-1" aria-label={t.nav.wishlist}>
            <Heart className="w-5 h-5 text-brand-black hover:text-gray-500 transition" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -end-1.5 bg-brand-black text-brand-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link href="/cart" className="relative hidden md:block p-1" aria-label={t.nav.cart}>
            <ShoppingBag className="w-5 h-5 text-brand-black hover:text-gray-500 transition" />
            <span className="absolute -top-1 -end-1.5 bg-brand-black text-brand-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
              {totalItems}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
