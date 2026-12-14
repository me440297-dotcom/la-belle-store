"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import ImageUploader from "@/app/components/ImageUploader";
import { useLanguage } from "@/app/components/LanguageProvider";

type CategoryDto = {
  id: string;
  name?: string;
  nameAr?: string | null;
  description?: string | null;
  descriptionAr?: string | null;
  image?: string | null;
  imagePosition?: "top" | "center" | "bottom" | null;
};

function EditCategoryForm() {
  const router = useRouter();
  const id = useSearchParams().get("id");
  const { locale } = useLanguage();
  const isAr = locale === "ar";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionAr, setDescriptionAr] = useState("");
  const [image, setImage] = useState("");
  const [imagePosition, setImagePosition] = useState<"top" | "center" | "bottom">("center");

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((res) => (res.ok ? res.json() : []))
      .then((list: CategoryDto[]) => {
        const c = Array.isArray(list) ? list.find((x) => x.id === id) : undefined;
        if (c) {
          setName(c.name || "");
          setNameAr(c.nameAr || "");
          setDescription(c.description || "");
          setDescriptionAr(c.descriptionAr || "");
          setImage(c.image || "");
          setImagePosition(c.imagePosition || "center");
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() && !nameAr.trim()) {
      setError(isAr ? "يرجى إدخال اسم القسم" : "Category name is required");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          name: name.trim() || nameAr.trim(),
          nameAr: nameAr.trim(),
          description,
          descriptionAr,
          image,
          imagePosition,
        }),
      });
      if (res.ok) {
        toast.success(isAr ? "تم تحديث القسم" : "Category updated");
        router.push("/admin/categories");
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        const msg = data.error || "Error saving category";
        setError(msg);
        toast.error(msg);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!id) return <div className="p-8 text-center">No category selected.</div>;

  return (
    <div className="p-4 md:p-8 max-w-xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-serif">{isAr ? "تعديل القسم" : "Edit Category"}</h1>
        <Link href="/admin/categories" className="text-xs underline text-gray-500 hover:text-black">
          {isAr ? "رجوع للأقسام" : "Back"}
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
            />
          </div>
        </div>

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
          <label className="block text-sm font-medium mb-1">{isAr ? "الصورة" : "Image"}</label>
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
          disabled={saving}
          className="w-full bg-black text-white py-3.5 rounded-lg font-semibold text-sm hover:bg-gray-800 disabled:opacity-60"
        >
          {saving ? (isAr ? "جاري الحفظ..." : "Saving...") : isAr ? "حفظ التعديلات" : "Save Category"}
        </button>
      </form>
    </div>
  );
}

export default function EditCategoryPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <EditCategoryForm />
    </Suspense>
  );
}
