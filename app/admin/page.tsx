"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, ShoppingCart, Settings, Plus } from "lucide-react";
import { useLanguage } from "@/app/components/LanguageProvider";
import { formatPrice } from "@/app/lib/i18n";

type Stats = { products: number; orders: number; pending: number; sales: number };

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState(false);
  const { locale } = useLanguage();

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setStats)
      .catch(() => setError(true));
  }, []);

  const cards = [
    { label: locale === "ar" ? "إجمالي المنتجات" : "Total Products", value: stats ? String(stats.products) : "—" },
    { label: locale === "ar" ? "إجمالي الطلبات" : "Total Orders", value: stats ? String(stats.orders) : "—" },
    { label: locale === "ar" ? "طلبات قيد المراجعة" : "Pending Orders", value: stats ? String(stats.pending) : "—" },
    { label: locale === "ar" ? "إجمالي المبيعات" : "Total Sales", value: stats ? formatPrice(stats.sales, locale) : "—" },
  ];

  return (
    <div className="p-4 md:p-8 space-y-8">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h1 className="text-3xl font-serif">
          {locale === "ar" ? "أهلاً بك في لوحة التحكم" : "Welcome back, Admin"}
        </h1>
        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 bg-black text-white px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider hover:bg-gray-800"
        >
          <Plus className="w-4 h-4" />
          {locale === "ar" ? "إضافة منتج جديد" : "Add New Product"}
        </Link>
      </div>

      {error && <p className="text-red-500">Could not load statistics.</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {cards.map((c) => (
          <div key={c.label} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-gray-500 text-xs uppercase tracking-wider font-semibold mb-2">{c.label}</h3>
            <p className="text-3xl font-bold">{c.value}</p>
          </div>
        ))}
      </div>

      {stats && stats.pending > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-900">
          {locale === "ar" ? (
            <>
              لديك <b>{stats.pending}</b> طلبات جديدة بانتظار المراجعة.{" "}
              <Link href="/admin/orders" className="underline font-semibold">
                مراجعة الطلبات
              </Link>
            </>
          ) : (
            <>
              You have <b>{stats.pending}</b> new order(s) waiting.{" "}
              <Link href="/admin/orders" className="underline font-semibold">
                Review them
              </Link>
            </>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/admin/products"
          className="bg-white p-5 rounded-xl border border-gray-100 hover:border-black transition flex items-center gap-4"
        >
          <Package className="w-6 h-6 text-gray-700" />
          <div>
            <p className="font-semibold text-sm">{locale === "ar" ? "إدارة المنتجات" : "Manage Products"}</p>
            <p className="text-xs text-gray-500">
              {locale === "ar" ? "إضافة، تعديل، مخزون، صور، ألوان" : "Add, edit, stock matrix, images, colors"}
            </p>
          </div>
        </Link>
        <Link
          href="/admin/orders"
          className="bg-white p-5 rounded-xl border border-gray-100 hover:border-black transition flex items-center gap-4"
        >
          <ShoppingCart className="w-6 h-6 text-gray-700" />
          <div>
            <p className="font-semibold text-sm">{locale === "ar" ? "إدارة وحذف الطلبات" : "Manage & Clean Orders"}</p>
            <p className="text-xs text-gray-500">
              {locale === "ar" ? "تحديث الحالات وحذف الطلبات السابقة" : "Update status or delete past orders"}
            </p>
          </div>
        </Link>
        <Link
          href="/admin/settings"
          className="bg-white p-5 rounded-xl border border-gray-100 hover:border-black transition flex items-center gap-4"
        >
          <Settings className="w-6 h-6 text-gray-700" />
          <div>
            <p className="font-semibold text-sm">{locale === "ar" ? "اسم الموقع والـ About" : "Brand Name & About"}</p>
            <p className="text-xs text-gray-500">
              {locale === "ar" ? "تغيير الاسم، الصور، وصفحة قصتنا" : "Edit brand name, banners, About page"}
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
