"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, X, Ruler, ArrowRight, ArrowLeft, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/app/components/LanguageProvider";
import { formatPrice, pickLocalized } from "@/app/lib/i18n";
import { recommendSize } from "@/app/lib/sizeRecommender";
import { useCartStore } from "@/app/store/useCartStore";
import SmartImage from "@/app/components/SmartImage";
import { DEFAULT_SETTINGS, PublicSettings } from "@/app/lib/settings";
import { parseOccasionsConfig } from "@/app/lib/cms";
import { toast } from "sonner";

type ConciergeProduct = {
  id: string;
  name: string;
  nameAr?: string | null;
  description?: string | null;
  fitType?: string | null;
  featured?: boolean;
  price: number;
  oldPrice?: number | null;
  category?: { name: string; nameAr?: string | null } | null;
  images: { url: string; focalPoint?: string | null }[];
  variants: { color: string; size: string; stock: number }[];
};

type Occasion = "all" | "evening" | "work" | "casual";

export default function StyleConcierge({
  initialSettings = DEFAULT_SETTINGS,
}: {
  initialSettings?: PublicSettings;
}) {
  const pathname = usePathname();
  const { locale, isRtl, t } = useLanguage();
  const { addItem, toggleCart } = useCartStore();

  const [open, setOpen] = useState(false);
  const [occasion, setOccasion] = useState<Occasion>("all");
  const [height, setHeight] = useState(String(initialSettings.conciergeDefaultHeight || 165));
  const [weight, setWeight] = useState(String(initialSettings.conciergeDefaultWeight || 60));
  const [budget, setBudget] = useState("");
  const [products, setProducts] = useState<ConciergeProduct[]>([]);
  const [fetched, setFetched] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const loading = open && !fetched;

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("open-style-concierge", onOpen);
    return () => window.removeEventListener("open-style-concierge", onOpen);
  }, []);

  useEffect(() => {
    if (!open || fetched) return;
    let cancelled = false;
    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setProducts(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setFetched(true);
      });
    return () => {
      cancelled = true;
    };
  }, [open, fetched]);

  if (!initialSettings.conciergeEnabled || pathname?.startsWith("/admin")) return null;

  const occasionKeywords = parseOccasionsConfig(initialSettings.conciergeOccasionsJson);
  const maxResults = Math.max(2, Math.min(8, initialSettings.conciergeMaxResults || 4));
  const featuredBoost = initialSettings.conciergeFeaturedBoost ?? 15;

  const parsedHeight = parseFloat(height);
  const parsedWeight = parseFloat(weight);
  const parsedBudget = parseFloat(budget);

  const curated = (() => {
    const inStockProducts = products.filter((p) => p.variants?.some((v) => v.stock > 0));
    const pool = inStockProducts.length > 0 ? inStockProducts : products;

    const scored = pool.map((p) => {
      let score = p.featured ? featuredBoost : 0;
      const haystack = `${p.name} ${p.nameAr ?? ""} ${p.description ?? ""} ${p.category?.name ?? ""} ${p.category?.nameAr ?? ""}`.toLowerCase();

      if (occasion !== "all") {
        const keywords = occasionKeywords[occasion] ?? [];
        const hits = keywords.filter((kw) => haystack.includes(kw.toLowerCase())).length;
        score += hits * 20;
      }

      if (Number.isFinite(parsedBudget) && parsedBudget > 0) {
        if (p.price <= parsedBudget) score += 25;
        else score -= 40;
      }

      const sizes = Array.from(new Set((p.variants ?? []).map((v) => v.size)));
      const inStockSizes = Array.from(new Set((p.variants ?? []).filter((v) => v.stock > 0).map((v) => v.size)));
      const rec = recommendSize({
        heightCm: parsedHeight,
        weightKg: parsedWeight,
        productFitType: p.fitType,
        availableSizes: sizes,
        inStockSizes,
      });

      if (rec?.isIdealAvailable) score += 10;

      return { product: p, rec, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, maxResults);
  })();

  const globalRec = recommendSize({
    heightCm: parsedHeight,
    weightKg: parsedWeight,
    availableSizes: ["XS", "S", "M", "L", "XL", "XXL"],
  });

  const handleQuickAdd = (p: ConciergeProduct, size: string) => {
    const variant =
      p.variants.find((v) => v.size === size && v.stock > 0) ||
      p.variants.find((v) => v.stock > 0);
    if (!variant) {
      toast.error(t.product.outOfStockMsg);
      return;
    }
    addItem({
      id: p.id,
      name: pickLocalized(locale, p.name, p.nameAr),
      price: p.price,
      image: p.images[0]?.url || "/images/cat-dresses.jpg",
      size: variant.size,
      color: variant.color,
      quantity: 1,
    });
    setOpen(false);
    toggleCart();
    toast.success(t.product.addedToBag);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden md:inline-flex fixed bottom-6 end-6 z-[85] items-center gap-2 bg-brand-black text-white px-4 py-3 rounded-full shadow-2xl border border-brand-gold/50 hover:scale-105 transition-transform cursor-pointer"
        aria-label={t.concierge.title}
      >
        <Sparkles className="w-4 h-4 text-brand-gold" />
        <span className="text-xs font-semibold tracking-wider uppercase">{t.nav.concierge}</span>
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.98 }}
              className="relative bg-white w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl shadow-2xl border border-brand-beige-dark p-6 md:p-8"
            >
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="absolute top-5 end-5 p-1.5 rounded-full hover:bg-gray-100 text-gray-500"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2.5 mb-1">
                <div className="w-8 h-8 rounded-full bg-brand-ivory border border-brand-gold/40 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-brand-gold" />
                </div>
                <h2 className="text-2xl font-serif font-bold">{t.concierge.title}</h2>
              </div>
              <p className="text-xs text-gray-500 mb-6">{t.concierge.subtitle}</p>

              <div className="bg-brand-ivory/80 border border-brand-beige-dark rounded-xl p-4 space-y-4 mb-6">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-600 mb-2">
                    {t.concierge.occasion}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(["all", "evening", "work", "casual"] as const).map((occ) => (
                      <button
                        key={occ}
                        type="button"
                        onClick={() => {
                          setOccasion(occ);
                          setHasSearched(true);
                        }}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border transition ${
                          occasion === occ
                            ? "bg-brand-black text-white border-brand-black"
                            : "bg-white text-gray-700 border-gray-200 hover:border-black"
                        }`}
                      >
                        {t.concierge.occasions[occ]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                      {t.concierge.height}
                    </label>
                    <input
                      type="number"
                      min={135}
                      max={205}
                      value={height}
                      onChange={(e) => {
                        setHeight(e.target.value);
                        setHasSearched(true);
                      }}
                      className="w-full border border-gray-200 bg-white rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                      {t.concierge.weight}
                    </label>
                    <input
                      type="number"
                      min={35}
                      max={160}
                      value={weight}
                      onChange={(e) => {
                        setWeight(e.target.value);
                        setHasSearched(true);
                      }}
                      className="w-full border border-gray-200 bg-white rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                      {t.concierge.budget}
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder={t.concierge.anyBudget}
                      value={budget}
                      onChange={(e) => {
                        setBudget(e.target.value);
                        setHasSearched(true);
                      }}
                      className="w-full border border-gray-200 bg-white rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {globalRec && (
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-brand-gold/40 rounded-lg px-3.5 py-2.5 text-xs">
                    <span className="inline-flex items-center gap-2 font-medium text-gray-700">
                      <Ruler className="w-4 h-4 text-brand-gold" />
                      {t.concierge.yourSize}:{" "}
                      <strong className="text-sm text-brand-black px-2 py-0.5 bg-brand-beige-light rounded">
                        {globalRec.recommendedSize}
                      </strong>
                    </span>
                    <span className="text-[11px] text-emerald-700 font-semibold">
                      {t.product.fitConfidence.replace("{score}", String(globalRec.confidence))}
                    </span>
                  </div>
                )}

                {!hasSearched && (
                  <button
                    type="button"
                    onClick={() => setHasSearched(true)}
                    className="w-full bg-brand-black text-white py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-gray-800 transition"
                  >
                    {t.concierge.findLooks}
                  </button>
                )}
              </div>

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-700 mb-3">
                  {t.concierge.matches}
                </h3>

                {loading ? (
                  <p className="text-sm text-gray-500 py-8 text-center">{t.shop.loading}</p>
                ) : curated.length === 0 ? (
                  <p className="text-sm text-gray-500 py-8 text-center">{t.shop.empty}</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {curated.map(({ product, rec }) => {
                      const title = pickLocalized(locale, product.name, product.nameAr);
                      return (
                        <div
                          key={product.id}
                          className="flex gap-3 p-3 rounded-xl border border-gray-100 bg-white hover:border-brand-gold/60 transition"
                        >
                          <Link
                            href={`/product/${product.id}`}
                            onClick={() => setOpen(false)}
                            className="w-20 h-26 shrink-0 rounded-lg overflow-hidden bg-brand-beige-light"
                          >
                            <SmartImage
                              src={product.images[0]?.url}
                              alt={title}
                              focalPoint={product.images[0]?.focalPoint || "top"}
                              containerClassName="w-full h-full"
                            />
                          </Link>
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <Link
                                href={`/product/${product.id}`}
                                onClick={() => setOpen(false)}
                                className="font-semibold text-sm text-gray-900 line-clamp-1 hover:underline"
                              >
                                {title}
                              </Link>
                              <p className="text-xs font-bold text-gray-800 mt-0.5">
                                {formatPrice(product.price, locale)}
                              </p>
                              {rec && (
                                <p className="text-[11px] text-emerald-700 font-medium mt-1">
                                  {t.product.recommendedSize}: <b>{rec.recommendedSize}</b>
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-2 mt-2">
                              <button
                                type="button"
                                onClick={() => handleQuickAdd(product, rec?.recommendedSize || "M")}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold bg-brand-black text-white px-2.5 py-1.5 rounded-md hover:bg-gray-800"
                              >
                                <ShoppingBag className="w-3 h-3" />
                                {t.product.addToBag}
                              </button>
                              <Link
                                href={`/product/${product.id}`}
                                onClick={() => setOpen(false)}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-600 hover:text-black"
                              >
                                {t.concierge.openProduct}
                                {isRtl ? <ArrowLeft className="w-3 h-3" /> : <ArrowRight className="w-3 h-3" />}
                              </Link>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
