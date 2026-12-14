"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductForm, { InitialProduct } from "@/app/components/admin/ProductForm";

function NewProductContent() {
  const duplicateId = useSearchParams().get("duplicate");
  const [template, setTemplate] = useState<InitialProduct | null>(null);
  const [loading, setLoading] = useState(Boolean(duplicateId));

  useEffect(() => {
    if (!duplicateId) return;
    fetch(`/api/products/${duplicateId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: InitialProduct | null) => {
        if (data) {
          setTemplate({
            ...data,
            name: `${data.name ?? ""} (Copy)`,
            nameAr: data.nameAr ? `${data.nameAr} (نسخة)` : "",
          });
        }
      })
      .finally(() => setLoading(false));
  }, [duplicateId]);

  if (loading) return <div className="p-8 text-center text-gray-500">Preparing product template...</div>;

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-serif">{duplicateId ? "Duplicate Product" : "Add New Product"}</h1>
        <p className="text-sm text-gray-500 mt-1">
          Configure bilingual details, per-variant stock, color swatches, and smartly framed imagery.
        </p>
      </div>
      <ProductForm mode="create" initial={template} />
    </div>
  );
}

export default function NewProductPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <NewProductContent />
    </Suspense>
  );
}
