"use client";

import ProductCard, { CardProduct } from "@/app/components/ProductCard";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "@/app/components/LanguageProvider";
import { pickLocalized } from "@/app/lib/i18n";

type Product = CardProduct & {
  category: { id: string; name: string; nameAr?: string | null };
  createdAt?: string;
};

type CategoryItem = {
  id: string;
  name: string;
  nameAr?: string | null;
};

function ShopContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") || "all";
  const sortParam = searchParams.get("sort") || "newest";
  const { locale, t } = useLanguage();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [prevCategoryParam, setPrevCategoryParam] = useState(categoryParam);
  const [sort, setSort] = useState(sortParam);
  const [onlySale, setOnlySale] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [dbCategories, setDbCategories] = useState<CategoryItem[]>([]);

  if (prevCategoryParam !== categoryParam) {
    setPrevCategoryParam(categoryParam);
    setSelectedCategory(categoryParam);
  }

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => Array.isArray(data) && setDbCategories(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        setProducts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filteredProducts = products
    .filter(
      (p) =>
        selectedCategory === "all" ||
        p.category?.name?.toLowerCase() === selectedCategory.toLowerCase()
    )
    .filter((p) => !onlySale || (p.oldPrice != null && p.oldPrice > p.price))
    .filter((p) => !onlyInStock || (p.variants ?? []).some((v) => v.stock > 0))
    .sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      return 0;
    });

  const categoriesList = [
    { id: "all", key: "all", label: t.shop.all },
    ...dbCategories.map((c) => ({
      id: c.id,
      key: c.name,
      label: pickLocalized(locale, c.name, c.nameAr),
    })),
  ];

  return (
    <div className="container mx-auto px-4 md:px-8 py-12 min-h-screen">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-serif mb-3">{t.shop.title}</h1>
        <p className="text-gray-500 text-sm">{t.shop.subtitle}</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-1/4 space-y-6">
          <div>
            <h3 className="font-semibold uppercase tracking-widest text-xs mb-4 text-gray-800">
              {t.shop.categories}
            </h3>
            <ul className="space-y-2.5">
              {categoriesList.map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => setSelectedCategory(cat.key)}
                    className={`text-sm transition ${
                      selectedCategory.toLowerCase() === cat.key.toLowerCase()
                        ? "text-black font-bold underline"
                        : "text-gray-500 hover:text-black"
                    }`}
                  >
                    {cat.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold uppercase tracking-widest text-xs mb-3 text-gray-800">
              {t.shop.sortBy}
            </h3>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full border border-gray-200 p-2.5 text-sm bg-white rounded-lg"
            >
              <option value="newest">{t.shop.newest}</option>
              <option value="price-asc">{t.shop.priceLowHigh}</option>
              <option value="price-desc">{t.shop.priceHighLow}</option>
            </select>
          </div>

          <div className="space-y-2.5 pt-2">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={onlySale}
                onChange={(e) => setOnlySale(e.target.checked)}
                className="accent-black"
              />
              {t.shop.onSaleOnly}
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
                className="accent-black"
              />
              {t.shop.inStockOnly}
            </label>
          </div>
        </aside>

        <div className="w-full md:w-3/4">
          {!loading && (
            <div className="flex justify-between items-center mb-5 text-xs text-gray-500">
              <span>{t.shop.resultsCount.replace("{count}", String(filteredProducts.length))}</span>
            </div>
          )}

          {loading ? (
            <p className="text-center py-16 text-gray-500">{t.shop.loading}</p>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-16 text-gray-500 space-y-4 bg-brand-ivory rounded-xl">
              <p>{t.shop.empty}</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setOnlySale(false);
                  setOnlyInStock(false);
                }}
                className="text-xs font-bold uppercase tracking-widest bg-black text-white px-5 py-2.5 rounded-md"
              >
                {t.shop.resetFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5 md:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="text-center py-20">...</div>}>
      <ShopContent />
    </Suspense>
  );
}
