"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import ImageUploader from "@/app/components/ImageUploader";
import { useLanguage } from "@/app/components/LanguageProvider";

export default function NewCategoryPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const isAr = locale === "ar";

  const [name, setName] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionAr, setDescriptionAr] = useState("");
  const [image, setImage] = useState("");
  const [imagePosition, setImagePosition] = useState<"top" | "center" | "bottom">("center");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim() && !nameAr.trim()) {
      const msg = isAr ? "من فضلك أدخلي اسم القسم بالعربي أو الإنجليزي" : "Please enter a category name (English or Arabic)";
      setError(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || nameAr.trim(),
          nameAr: nameAr.trim(),
          description,
          descriptionAr,
          image,
          imagePosition,
        }),
      });

      if (res.ok) {
        toast.success(isAr ? "تم إضافة القسم بنجاح!" : "Category added successfully!");
        router.push("/admin/categories");
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        const msg =
          res.status === 401
            ? isAr
              ? "انتهت الجلسة أو الحساب غير مصرح له — يرجى تسجيل الدخول بحساب الأدمن من .env"
              : "Unauthorized — please sign in with the Admin email & password."
            : data.error || "Error adding category";
        setError(msg);
        toast.error(msg);
      }
    } catch {
      const msg = isAr ? "خطأ في الاتصال بالشبكة" : "Network error while adding category";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-serif">{isAr ? "إضافة قسم جديد" : "Add New Category"}</h1>
        <Link href="/admin/categories" className="text-xs underline text-gray-500 hover:text-black">
          {isAr ? "رجوع للأقسام" : "Back to Categories"}
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              {isAr ? "اسم القسم (إنجليزي)" : "Category Name (EN)"}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-200 p-2.5 rounded-lg text-sm"
              placeholder="e.g. Sneakers, Bags"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              {isAr ? "اسم القسم (عربي)" : "Category Name (AR)"}
            </label>
            <input
              type="text"
              dir="rtl"
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              className="w-full border border-gray-200 p-2.5 rounded-lg text-sm"
              placeholder="مثال: كوتشيات، شنط"
            />
          </div>
        </div>
        <p className="text-[11px] text-gray-400 -mt-2">
          {isAr ? "يمكنك كتابة الاسم بالعربي أو بالإنجليزي أو كليهما." : "You can fill English, Arabic, or both."}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              {isAr ? "وصف مختصر (إنجليزي)" : "Short Description (EN)"}
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-gray-200 p-2.5 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              {isAr ? "وصف مختصر (عربي)" : "Short Description (AR)"}
            </label>
            <input
              type="text"
              dir="rtl"
              value={descriptionAr}
              onChange={(e) => setDescriptionAr(e.target.value)}
              className="w-full border border-gray-200 p-2.5 rounded-lg text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            {isAr ? "صورة القسم (اختياري)" : "Category Image (optional)"}
          </label>
          <ImageUploader
            value={image}
            onChange={setImage}
            preset="category"
            focalPoint={imagePosition}
            onFocalPointChange={setImagePosition}
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg" role="alert">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white py-3.5 rounded-lg font-semibold text-sm hover:bg-gray-800 disabled:bg-gray-400 transition"
        >
          {loading ? (isAr ? "جاري الإضافة..." : "Adding...") : isAr ? "حفظ القسم" : "Add Category"}
        </button>
      </form>
    </div>
  );
}
