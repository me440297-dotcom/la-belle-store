"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, Star, Copy, Trash2, ExternalLink, Layers, X } from "lucide-react";

type Variant = { id: string; color: string; colorHex?: string | null; size: string; stock: number };

type Product = {
  id: string;
  name: string;
  nameAr?: string | null;
  price: number;
  oldPrice?: number | null;
  featured?: boolean;
  category: { id: string; name: string };
  images: { url: string }[];
  variants: Variant[];
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState<"all" | "low" | "out">("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [stockModalProduct, setStockModalProduct] = useState<Product | null>(null);
  const [savingVariantId, setSavingVariantId] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  const importSamples = async () => {
    setImporting(true);
    try {
      const res = await fetch("/api/admin/seed-samples", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const refreshed = await fetch("/api/admin/products").then((r) => (r.ok ? r.json() : []));
        if (Array.isArray(refreshed)) setProducts(refreshed);
        alert(
          data.created > 0
            ? `Added ${data.created} luxury sample product(s) with images!`
            : "Sample products are already in your catalog."
        );
      } else {
        alert(data.error || "Failed to import sample products");
      }
    } finally {
      setImporting(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/products")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active) setProducts(Array.isArray(data) ? data : []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category?.name).filter(Boolean))),
    [products]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !(p.nameAr ?? "").toLowerCase().includes(q)) {
        return false;
      }
      if (catFilter !== "all" && p.category?.name !== catFilter) return false;
      const totalStock = p.variants.reduce((acc, v) => acc + v.stock, 0);
      if (stockFilter === "out" && totalStock > 0) return false;
      if (stockFilter === "low" && !(totalStock > 0 && totalStock <= 10)) return false;
      return true;
    });
  }, [products, search, catFilter, stockFilter]);

  const toggleFeatured = async (product: Product) => {
    const next = !product.featured;
    setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, featured: next } : p)));
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id, featured: next }),
    });
    if (!res.ok) {
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, featured: !next } : p)));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setSelectedIds((prev) => prev.filter((x) => x !== id));
    } else {
      alert("Error deleting product");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!confirm(`Delete ${selectedIds.length} selected product(s)?`)) return;
    const res = await fetch("/api/admin/products", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds }),
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
      setSelectedIds([]);
    } else {
      alert("Error deleting selected products");
    }
  };

  const updateVariantStock = async (productId: string, variantId: string, stock: number) => {
    const safe = Math.max(0, Math.floor(stock));
    setSavingVariantId(variantId);
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId, stock: safe }),
    });
    setSavingVariantId(null);
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, variants: p.variants.map((v) => (v.id === variantId ? { ...v, stock: safe } : v)) }
            : p
        )
      );
      setStockModalProduct((curr) =>
        curr && curr.id === productId
          ? { ...curr, variants: curr.variants.map((v) => (v.id === variantId ? { ...v, stock: safe } : v)) }
          : curr
      );
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif">Products Management</h1>
          <p className="text-xs text-gray-500 mt-1">{products.length} total pieces in catalog</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={importSamples}
            disabled={importing}
            className="border border-gray-300 bg-white text-black px-4 py-2.5 text-xs font-semibold rounded-lg hover:border-black transition disabled:opacity-50"
          >
            {importing ? "Adding Samples..." : "+ Import 4 Luxury Samples"}
          </button>
          {selectedIds.length > 0 && (
            <button
              onClick={handleBulkDelete}
              className="bg-red-600 text-white px-4 py-2.5 text-xs font-semibold rounded-lg hover:bg-red-700 inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" /> Delete ({selectedIds.length})
            </button>
          )}
          <Link
            href="/admin/products/new"
            className="bg-black text-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 rounded-lg hover:bg-gray-800 transition"
          >
            <Plus className="w-4 h-4" /> Add Product
          </Link>
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by English or Arabic name..."
            className="w-full border border-gray-200 pl-9 pr-3 py-2 rounded-lg text-sm focus:outline-none focus:border-black"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="border border-gray-200 px-3 py-2 rounded-lg text-sm bg-white"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value as "all" | "low" | "out")}
          className="border border-gray-200 px-3 py-2 rounded-lg text-sm bg-white"
        >
          <option value="all">All Stock Levels</option>
          <option value="low">Low Stock (≤ 10)</option>
          <option value="out">Out of Stock</option>
        </select>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500">Loading products...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-12 rounded-xl shadow-sm text-center border border-gray-100">
          <p className="text-gray-500 mb-4">No products match your search or filter.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="p-4 w-10">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && selectedIds.length === filtered.length}
                    onChange={(e) =>
                      setSelectedIds(e.target.checked ? filtered.map((p) => p.id) : [])
                    }
                  />
                </th>
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Total Stock</th>
                <th className="p-4 text-center">Featured</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filtered.map((product) => {
                const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0);
                return (
                  <tr key={product.id} className="border-b last:border-0 hover:bg-gray-50/80">
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(product.id)}
                        onChange={(e) =>
                          setSelectedIds((prev) =>
                            e.target.checked
                              ? [...prev, product.id]
                              : prev.filter((id) => id !== product.id)
                          )
                        }
                      />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-14 bg-brand-beige-light rounded overflow-hidden shrink-0">
                          {product.images[0] && (
                            <img
                              src={product.images[0].url}
                              alt={product.name}
                              className="w-full h-full object-cover object-top"
                            />
                          )}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{product.name}</div>
                          {product.nameAr && (
                            <div className="text-xs text-gray-500">{product.nameAr}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-gray-600">{product.category?.name || "—"}</td>
                    <td className="p-4 font-medium whitespace-nowrap">
                      {product.price} EGP
                      {product.oldPrice && product.oldPrice > product.price && (
                        <span className="text-xs text-gray-400 line-through ml-1.5">
                          {product.oldPrice}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => setStockModalProduct(product)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          totalStock === 0
                            ? "bg-red-100 text-red-700"
                            : totalStock <= 10
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                        title="Click to quick-edit variant stock"
                      >
                        <Layers className="w-3 h-3" />
                        {totalStock} pcs
                      </button>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => toggleFeatured(product)}
                        title="Toggle Featured"
                        className="p-1.5 rounded-full hover:bg-gray-100"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            product.featured ? "fill-amber-400 text-amber-500" : "text-gray-300"
                          }`}
                        />
                      </button>
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3 text-xs font-medium">
                        <Link
                          href={`/product/${product.id}`}
                          target="_blank"
                          className="text-gray-500 hover:text-black"
                          title="View in Store"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/admin/products/new?duplicate=${product.id}`}
                          className="text-gray-500 hover:text-black"
                          title="Duplicate Product"
                        >
                          <Copy className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/admin/products/edit?id=${product.id}`}
                          className="text-blue-600 hover:underline"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="text-red-500 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Quick Stock Modal */}
      {stockModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 relative max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setStockModalProduct(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-black"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-serif mb-1">Quick Stock Editor</h3>
            <p className="text-xs text-gray-500 mb-4">{stockModalProduct.name}</p>

            <div className="space-y-2">
              {stockModalProduct.variants.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between border border-gray-100 rounded-lg p-2.5 text-sm"
                >
                  <span className="font-medium">
                    {v.color} / <span className="font-mono">{v.size}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      defaultValue={v.stock}
                      onBlur={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (Number.isFinite(val) && val !== v.stock) {
                          updateVariantStock(stockModalProduct.id, v.id, val);
                        }
                      }}
                      className="w-20 border border-gray-200 rounded px-2 py-1 text-center text-sm"
                    />
                    {savingVariantId === v.id && (
                      <span className="text-[11px] text-gray-400">Saving...</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
