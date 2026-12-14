"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/app/components/LanguageProvider";

type Category = {
  id: string;
  name: string;
  nameAr?: string | null;
  image?: string | null;
  _count: { products: number };
};

async function readError(res: Response) {
  const data = await res.json().catch(() => ({}));
  return data.error || "Something went wrong";
}

export default function AdminCategoriesPage() {
  const { locale } = useLanguage();
  const isAr = locale === "ar";

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/categories")
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(await readError(res));
        }
        return res.json();
      })
      .then((data) => {
        setCategories(Array.isArray(data) ? data : []);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to load categories");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (category: Category) => {
    if (!confirm(isAr ? `حذف قسم "${category.name}"؟` : `Delete category "${category.name}"?`)) return;
    const res = await fetch(`/api/admin/categories?id=${category.id}`, { method: "DELETE" });
    if (!res.ok) {
      const msg = await readError(res);
      toast.error(msg);
      return;
    }
    toast.success(isAr ? "تم حذف القسم" : "Category deleted");
    setCategories(categories.filter((c) => c.id !== category.id));
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 className="text-3xl font-serif">{isAr ? "إدارة الأقسام" : "Categories Management"}</h1>
        <Link
          href="/admin/categories/new"
          className="bg-black text-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 rounded-lg hover:bg-gray-800 transition"
        >
          <Plus className="w-4 h-4" /> {isAr ? "إضافة قسم" : "Add Category"}
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-xl mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500">{isAr ? "جاري التحميل..." : "Loading..."}</p>
      ) : categories.length === 0 && !error ? (
        <div className="bg-white p-10 rounded-xl border border-gray-100 text-center text-gray-500">
          {isAr ? "لا توجد أقسام بعد. ابدأ بإضافة أول قسم!" : "No categories yet. Add your first category!"}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead className="bg-gray-50 border-b text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="p-4">{isAr ? "الاسم (EN)" : "Name"}</th>
                <th className="p-4">{isAr ? "الاسم (AR)" : "Arabic Name"}</th>
                <th className="p-4">{isAr ? "المنتجات" : "Products"}</th>
                <th className="p-4 text-end">{isAr ? "إجراءات" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {categories.map((category) => (
                <tr key={category.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="p-4 font-medium">
                    <div className="flex items-center gap-3">
                      {category.image ? (
                        <img src={category.image} alt="" className="w-10 h-10 object-cover rounded" />
                      ) : (
                        <div className="w-10 h-10 rounded bg-gray-100" />
                      )}
                      {category.name}
                    </div>
                  </td>
                  <td className="p-4 text-gray-600">{category.nameAr || "—"}</td>
                  <td className="p-4 text-gray-500">{category._count.products}</td>
                  <td className="p-4 text-end space-x-3">
                    <Link href={`/admin/categories/edit?id=${category.id}`} className="text-blue-600 hover:underline">
                      {isAr ? "تعديل" : "Edit"}
                    </Link>
                    <button onClick={() => handleDelete(category)} className="text-red-500 hover:underline">
                      {isAr ? "حذف" : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
