"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingBag, ArrowRight, ArrowLeft, Sparkles } from "lucide-react";
import { useLanguage } from "@/app/components/LanguageProvider";
import { formatPrice, pickLocalized } from "@/app/lib/i18n";
import { useCartStore } from "@/app/store/useCartStore";
import SmartImage from "@/app/components/SmartImage";
import { toast } from "sonner";

export interface LookbookProduct {
  id: string;
  name: string;
  nameAr?: string | null;
  price: number;
  oldPrice?: number | null;
  images: { url: string; focalPoint?: string | null }[];
  variants: { color: string; size: string; stock: number }[];
}

export interface LookbookCategory {
  id: string;
  name: string;
  nameAr?: string | null;
  description?: string | null;
  descriptionAr?: string | null;
  image?: string | null;
  imagePosition?: string | null;
  productCount: number;
  featuredProduct: LookbookProduct | null;
}

function pinPosition(index: number, total: number): { x: number; y: number } {
  if (total === 1) return { x: 50, y: 50 };
  if (total === 2) return index === 0 ? { x: 30, y: 50 } : { x: 70, y: 50 };
  const presets = [
    { x: 18, y: 52 },
    { x: 42, y: 42 },
    { x: 76, y: 50 },
    { x: 28, y: 68 },
    { x: 60, y: 66 },
    { x: 84, y: 36 },
  ];
  if (index < presets.length) return presets[index];
  const step = 76 / Math.max(1, total - 1);
  return { x: Math.round(12 + index * step), y: index % 2 === 0 ? 42 : 62 };
}

export default function ShopTheLook({ categories }: { categories: LookbookCategory[] }) {
  const { locale, isRtl, t } = useLanguage();
  const { addItem, toggleCart } = useCartStore();
  const [selectedId, setSelectedId] = useState<string>(categories[0]?.id ?? "");

  // Do not display hardcoded showcase when no categories exist in the database
  if (!categories || categories.length === 0) {
    return null;
  }

  const activeCat = categories.find((c) => c.id === selectedId) ?? categories[0];
  const catTitle = pickLocalized(locale, activeCat.name, activeCat.nameAr);
  const catDesc = pickLocalized(locale, activeCat.description, activeCat.descriptionAr);
  const prod = activeCat.featuredProduct;

  const showcaseImage =
    activeCat.image || prod?.images[0]?.url || "/images/welcome-atelier.jpg";

  const handleQuickAdd = (product: LookbookProduct) => {
    const available = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
    if (!available || available.stock <= 0) {
      toast.error(t.product.outOfStockMsg);
      return;
    }
    addItem({
      id: product.id,
      name: pickLocalized(locale, product.name, product.nameAr),
      price: product.price,
      image: product.images[0]?.url || showcaseImage,
      size: available.size,
      color: available.color,
      quantity: 1,
    });
    toggleCart();
    toast.success(t.product.addedToBag);
  };

  return (
    <section className="container mx-auto px-4 md:px-8 pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-brand-gold mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            {t.home.lookbookTag}
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif">{t.home.lookbookTitle}</h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">{t.home.lookbookSubtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Canvas */}
        <div
          dir="ltr"
          className="lg:col-span-8 relative aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden bg-brand-beige-light border border-brand-beige-dark shadow-sm"
        >
          <SmartImage
            src={showcaseImage}
            alt={catTitle}
            focalPoint={activeCat.imagePosition || "center"}
            fitMode="cover"
            containerClassName="w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />

          {categories.map((cat, idx) => {
            const isActive = cat.id === activeCat.id;
            const pos = pinPosition(idx, categories.length);
            const label = pickLocalized(locale, cat.name, cat.nameAr);

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedId(cat.id)}
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                aria-label={label}
                title={label}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10 group cursor-pointer focus:outline-none"
              >
                <span
                  className={`absolute inset-0 rounded-full animate-ping ${
                    isActive ? "bg-brand-gold/75" : "bg-white/60"
                  }`}
                />
                <span
                  className={`relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full text-xs font-bold shadow-xl border-2 transition-transform ${
                    isActive
                      ? "bg-brand-black text-white border-brand-gold scale-115"
                      : "bg-white/95 text-brand-black border-white hover:scale-110"
                  }`}
                >
                  {idx + 1}
                </span>
              </button>
            );
          })}

          <div className="absolute bottom-3 start-3 bg-black/65 backdrop-blur-md text-white text-[11px] px-3 py-1.5 rounded-full inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-gold animate-pulse" />
            <span>{catTitle}</span>
          </div>
        </div>

        {/* Active Category & Product Card */}
        <div className="lg:col-span-4 bg-brand-ivory border border-brand-beige-dark rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            {/* All Categories Selector */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {categories.map((cat, idx) => {
                const active = cat.id === activeCat.id;
                const label = pickLocalized(locale, cat.name, cat.nameAr);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedId(cat.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                      active
                        ? "bg-brand-black text-white"
                        : "bg-white border border-gray-200 text-gray-700 hover:border-black"
                    }`}
                  >
                    <span className="opacity-60 me-1">#{idx + 1}</span>
                    {label}
                  </button>
                );
              })}
            </div>

            {prod ? (
              <div className="space-y-4">
                <Link
                  href={`/product/${prod.id}`}
                  className="block aspect-[4/5] max-h-68 w-full rounded-xl overflow-hidden bg-white border border-gray-100"
                >
                  <SmartImage
                    src={prod.images[0]?.url || showcaseImage}
                    alt={pickLocalized(locale, prod.name, prod.nameAr)}
                    focalPoint={prod.images[0]?.focalPoint || "top"}
                    containerClassName="w-full h-full"
                    className="hover:scale-105 transition-transform duration-500"
                  />
                </Link>

                <div>
                  <p className="text-[11px] uppercase tracking-widest text-gray-500 mb-1">
                    {catTitle} • {t.shop.resultsCount.replace("{count}", String(activeCat.productCount))}
                  </p>
                  <Link
                    href={`/product/${prod.id}`}
                    className="text-lg font-serif font-bold text-brand-black hover:underline block"
                  >
                    {pickLocalized(locale, prod.name, prod.nameAr)}
                  </Link>
                  <p className="text-base font-bold text-gray-900 mt-1">
                    {formatPrice(prod.price, locale)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-white border border-gray-100">
                  <SmartImage
                    src={showcaseImage}
                    alt={catTitle}
                    focalPoint={activeCat.imagePosition || "center"}
                    containerClassName="w-full h-full"
                  />
                </div>
                <div>
                  <h3 className="text-xl font-serif font-bold mb-1">{catTitle}</h3>
                  {catDesc && <p className="text-xs text-gray-600 leading-relaxed">{catDesc}</p>}
                </div>
              </div>
            )}
          </div>

          <div className="pt-5 mt-5 border-t border-brand-beige-dark space-y-2.5">
            {prod && (
              <button
                type="button"
                onClick={() => handleQuickAdd(prod)}
                className="w-full bg-brand-black text-white py-3.5 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-gray-800 inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                {t.product.addToBag}
              </button>
            )}
            <Link
              href={`/shop?category=${encodeURIComponent(activeCat.name)}`}
              className={`w-full py-3 rounded-lg text-xs font-bold uppercase tracking-widest inline-flex items-center justify-center gap-1.5 transition ${
                prod
                  ? "text-gray-700 hover:text-black border border-gray-200 bg-white"
                  : "bg-brand-black text-white hover:bg-gray-800"
              }`}
            >
              <span>{t.home.lookbookExploreCat}: {catTitle}</span>
              {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
