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
  category?: { name: string; nameAr?: string | null } | null;
  images: { url: string; focalPoint?: string | null }[];
  variants: { color: string; size: string; stock: number }[];
}

interface HotspotDef {
  id: string;
  xPercent: number;
  yPercent: number;
  labelEn: string;
  labelAr: string;
  subEn: string;
  subAr: string;
  categoryQuery: string;
  fallbackImg: string;
  keywords: string[];
}

const HOTSPOTS: HotspotDef[] = [
  {
    id: "gowns",
    xPercent: 16,
    yPercent: 52,
    labelEn: "Blush Satin Evening Gowns",
    labelAr: "فساتين سهرة ستان شامبين",
    subEn: "Fluid silk-touch drapes sculpted for evening entrances",
    subAr: "قصّات حريرية انسيابية مصممة لإطلالات المساء الراقية",
    categoryQuery: "Dresses",
    fallbackImg: "/images/cat-dresses.jpg",
    keywords: ["dress", "gown", "satin", "فستان", "سهرة"],
  },
  {
    id: "blazers",
    xPercent: 41,
    yPercent: 45,
    labelEn: "Architectural Ivory Tailoring",
    labelAr: "بليزرات ومعاطف بتفصيل معماري",
    subEn: "Precision-cut blazers and structured silhouettes",
    subAr: "خياطة دقيقة تجمع بين الفخامة والانسيابية العصرية",
    categoryQuery: "Coats & Blazers",
    fallbackImg: "/images/cat-coats.jpg",
    keywords: ["coat", "blazer", "jacket", "معطف", "بليزر"],
  },
  {
    id: "separates",
    xPercent: 90,
    yPercent: 52,
    labelEn: "Silk & Pleated Separates",
    labelAr: "بلوزات حرير وتنانير بليسيه",
    subEn: "Effortless ivory blouses and luminous pleated skirts",
    subAr: "قطع ناعمة من الحرير والستان لإطلالة نهارية متألقة",
    categoryQuery: "Tops & Blouses",
    fallbackImg: "/images/cat-tops.jpg",
    keywords: ["top", "blouse", "skirt", "silk", "بلوزة", "جيبة", "حرير"],
  },
];

export default function ShopTheLook({ products }: { products: LookbookProduct[] }) {
  const { locale, isRtl, t } = useLanguage();
  const { addItem, toggleCart } = useCartStore();
  const [activeId, setActiveId] = useState<string>(HOTSPOTS[0].id);

  const activeSpot = HOTSPOTS.find((h) => h.id === activeId) ?? HOTSPOTS[0];

  // Match real catalog product to each hotspot cleanly
  const matchForSpot = (spot: HotspotDef): LookbookProduct | null => {
    if (!products || products.length === 0) return null;
    const found = products.find((p) => {
      const hay = `${p.name} ${p.nameAr ?? ""} ${p.category?.name ?? ""}`.toLowerCase();
      return spot.keywords.some((kw) => hay.includes(kw));
    });
    if (found) return found;
    const idx = HOTSPOTS.findIndex((h) => h.id === spot.id);
    return products[idx % products.length] ?? null;
  };

  const matchedProduct = matchForSpot(activeSpot);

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
      image: product.images[0]?.url || activeSpot.fallbackImg,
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
        {/* Interactive Hotspot Canvas (always LTR coords so pin positions match the showroom image pixels) */}
        <div
          dir="ltr"
          className="lg:col-span-8 relative aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden bg-brand-beige-light border border-brand-beige-dark shadow-sm"
        >
          <SmartImage
            src="/images/welcome-atelier.jpg"
            alt={t.home.lookbookTitle}
            focalPoint="center"
            fitMode="cover"
            containerClassName="w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />

          {HOTSPOTS.map((spot, idx) => {
            const isActive = spot.id === activeId;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => setActiveId(spot.id)}
                style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                aria-label={locale === "ar" ? spot.labelAr : spot.labelEn}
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

          <div className="absolute bottom-3 start-3 end-3 sm:end-auto bg-black/65 backdrop-blur-md text-white text-[11px] px-3 py-1.5 rounded-full inline-flex items-center gap-2 w-fit">
            <span className="w-2 h-2 rounded-full bg-brand-gold animate-pulse" />
            <span>{t.home.lookbookHint}</span>
          </div>
        </div>

        {/* Active Look Card */}
        <div className="lg:col-span-4 bg-brand-ivory border border-brand-beige-dark rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              {HOTSPOTS.map((spot, idx) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setActiveId(spot.id)}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                    spot.id === activeId
                      ? "bg-brand-black text-white"
                      : "bg-white border border-gray-200 text-gray-600 hover:border-black"
                  }`}
                >
                  #{idx + 1}
                </button>
              ))}
            </div>

            {matchedProduct ? (
              <div className="space-y-4">
                <Link
                  href={`/product/${matchedProduct.id}`}
                  className="block aspect-[4/5] max-h-72 w-full rounded-xl overflow-hidden bg-white border border-gray-100"
                >
                  <SmartImage
                    src={matchedProduct.images[0]?.url || activeSpot.fallbackImg}
                    alt={pickLocalized(locale, matchedProduct.name, matchedProduct.nameAr)}
                    focalPoint={matchedProduct.images[0]?.focalPoint || "top"}
                    containerClassName="w-full h-full"
                    className="hover:scale-105 transition-transform duration-500"
                  />
                </Link>

                <div>
                  <p className="text-[11px] uppercase tracking-widest text-gray-500 mb-1">
                    {pickLocalized(locale, matchedProduct.category?.name, matchedProduct.category?.nameAr)}
                  </p>
                  <Link
                    href={`/product/${matchedProduct.id}`}
                    className="text-lg font-serif font-bold text-brand-black hover:underline block"
                  >
                    {pickLocalized(locale, matchedProduct.name, matchedProduct.nameAr)}
                  </Link>
                  <p className="text-base font-bold text-gray-900 mt-1">
                    {formatPrice(matchedProduct.price, locale)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-white border border-gray-100">
                  <SmartImage
                    src={activeSpot.fallbackImg}
                    alt={locale === "ar" ? activeSpot.labelAr : activeSpot.labelEn}
                    focalPoint="top"
                    containerClassName="w-full h-full"
                  />
                </div>
                <div>
                  <h3 className="text-xl font-serif font-bold mb-1">
                    {locale === "ar" ? activeSpot.labelAr : activeSpot.labelEn}
                  </h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {locale === "ar" ? activeSpot.subAr : activeSpot.subEn}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="pt-5 mt-5 border-t border-brand-beige-dark space-y-2.5">
            {matchedProduct ? (
              <>
                <button
                  type="button"
                  onClick={() => handleQuickAdd(matchedProduct)}
                  className="w-full bg-brand-black text-white py-3.5 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-gray-800 inline-flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {t.product.addToBag}
                </button>
                <Link
                  href={`/product/${matchedProduct.id}`}
                  className="w-full py-2.5 text-center text-xs font-semibold text-gray-700 hover:text-black inline-flex items-center justify-center gap-1.5"
                >
                  {t.product.viewDetails}
                  {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                </Link>
              </>
            ) : (
              <Link
                href={`/shop?category=${encodeURIComponent(activeSpot.categoryQuery)}`}
                className="w-full bg-brand-black text-white py-3.5 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-gray-800 inline-flex items-center justify-center gap-2 transition"
              >
                <span>{t.home.lookbookExploreCat}</span>
                {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
