"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  Package,
  ShoppingCart,
  LayoutDashboard,
  LogOut,
  FolderOpen,
  Settings,
  Store,
  Languages,
  Menu,
  X,
} from "lucide-react";
import { useLanguage } from "@/app/components/LanguageProvider";
import { useSettings } from "@/app/hooks/useSettings";
import { getBrandName } from "@/app/lib/settings";

export default function AdminSidebar() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const mobileOpen = openPath === pathname;
  const setMobileOpen = (open: boolean) => setOpenPath(open ? pathname : null);

  const { locale, t, toggleLocale } = useLanguage();
  const settings = useSettings();
  const brand = getBrandName(settings, locale);

  const links = [
    { href: "/admin", label: t.admin.dashboard, icon: LayoutDashboard },
    { href: "/admin/products", label: t.admin.products, icon: Package },
    { href: "/admin/categories", label: t.admin.categories, icon: FolderOpen },
    { href: "/admin/orders", label: t.admin.orders, icon: ShoppingCart },
    { href: "/admin/settings", label: t.admin.settings, icon: Settings },
  ];

  const navContent = (
    <>
      <nav className="space-y-1.5">
        {links.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 p-3 rounded-lg text-sm transition ${
                active ? "bg-black text-white font-semibold" : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" /> {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-8 md:mt-10 border-t pt-5 space-y-3 text-sm">
        <button
          type="button"
          onClick={toggleLocale}
          className="flex items-center gap-3 text-gray-600 hover:text-black transition w-full"
        >
          <Languages className="w-4 h-4" /> {t.nav.switchLang}
        </button>
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 text-gray-600 hover:text-black transition"
        >
          <Store className="w-4 h-4" /> {t.admin.viewStore}
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex items-center gap-3 text-red-500 hover:text-red-700 transition w-full"
        >
          <LogOut className="w-4 h-4" /> {t.admin.signOut}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Compact Header */}
      <div className="md:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-gray-400">{brand}</p>
          <h2 className="text-lg font-serif font-bold leading-tight">{t.admin.panelTitle}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLocale}
            className="text-xs border border-gray-200 rounded-full px-2.5 py-1 font-semibold"
          >
            {t.nav.switchLang}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle admin menu"
            className="p-2 rounded-lg border border-gray-200"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-gray-200 p-4 shadow-md">{navContent}</div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 bg-white border-e border-gray-200 p-6 md:min-h-screen flex-col justify-between shrink-0">
        <div>
          <div className="mb-8">
            <p className="text-[11px] uppercase tracking-widest text-gray-400">{brand}</p>
            <h2 className="text-2xl font-serif font-bold">{t.admin.panelTitle}</h2>
          </div>
          {navContent}
        </div>
      </aside>
    </>
  );
}
