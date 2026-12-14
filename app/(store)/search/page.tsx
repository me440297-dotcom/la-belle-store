"use client";

import { useEffect, useState } from "react";
import ProductCard, { CardProduct } from "@/app/components/ProductCard";
import { Search as SearchIcon } from "lucide-react";
import { useLanguage } from "@/app/components/LanguageProvider";

type Product = CardProduct & {
  description?: string | null;
  descriptionAr?: string | null;
  category?: { name: string; nameAr?: string | null } | null;
};

export default function SearchPage() {
  const { locale, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const q = query.trim().toLowerCase();
  const filteredProducts = q
    ? products.filter((p) =>
        [p.name, p.nameAr, p.category?.name, p.category?.nameAr, p.description, p.descriptionAr]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(q))
      )
    : [];

  const suggestions =
    locale === "ar"
      ? ["فستان", "حرير", "معطف", "بليزر", "توب"]
      : ["Dress", "Silk", "Coat", "Blazer", "Skirt"];

  return (
    <div className="container mx-auto px-4 md:px-8 py-12 min-h-[65vh]">
      <div className="max-w-2xl mx-auto mb-10">
        <div className="relative">
          <input
            type="text"
            placeholder={t.search.placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full border-b-2 border-gray-300 py-4 ps-12 text-lg focus:outline-none focus:border-black transition-colors bg-transparent"
            autoFocus
          />
          <SearchIcon className="absolute start-1 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" />
        </div>

        {!q && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-xs text-gray-400">{t.search.discoverTitle}:</span>
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setQuery(s)}
                className="text-xs border border-gray-200 rounded-full px-3 py-1 hover:border-black transition"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        {loading && <p className="text-center text-gray-500">{t.search.loading}</p>}

        {q && (
          <h2 className="text-xl font-serif mb-6">
            {t.search.resultsFor} <span className="text-gray-500">&quot;{query}&quot;</span>
          </h2>
        )}

        {!loading && q && filteredProducts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">{t.search.empty}</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
