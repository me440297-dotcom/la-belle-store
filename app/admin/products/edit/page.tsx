"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductForm, { InitialProduct } from "@/app/components/admin/ProductForm";

function EditProductContent() {
  const productId = useSearchParams().get("id");
  const [product, setProduct] = useState<InitialProduct | null>(null);
  const [loading, setLoading] = useState(Boolean(productId));

  useEffect(() => {
    if (!productId) return;
    fetch(`/api/products/${productId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: InitialProduct | null) => setProduct(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [productId]);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading product...</div>;
  if (!productId || !product) return <div className="p-8 text-center text-gray-500">Product not found.</div>;

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-serif">Edit Product</h1>
        <p className="text-sm text-gray-500 mt-1">{product.name}</p>
      </div>
      <ProductForm mode="edit" productId={productId} initial={product} />
    </div>
  );
}

export default function EditProductPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
      <EditProductContent />
    </Suspense>
  );
}
