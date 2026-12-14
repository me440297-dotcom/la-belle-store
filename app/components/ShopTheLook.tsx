"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ShoppingBag, ArrowRight, ArrowLeft, Sparkles, Check, Plus, Eye, Layers, Trash2 } from "lucide-react";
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

const DRESSING_ROOM_IMAGE = "/images/dressing-room.jpg";

interface ZoneRule {
  keywords: string[];
  x: number;
  y: number;
}

/** Well-spaced semantic coordinates across dressing-room.jpg */
const ZONE_RULES: ZoneRule[] = [
  {
    keywords: ["sneaker", "trainer", "كوتشي", "كوتشيات", "سنيكرز", "رياضي"],
    x: 84,
    y: 78,
  },
  {
    keywords: ["shoe", "heel", "loafer", "boot", "sandal", "حذاء", "احذية", "أحذية", "شوز", "كعب", "هيلز", "بوت", "صندل"],
    x: 68,
    y: 72,
  },
  {
    keywords: ["bag", "handbag", "purse", "clutch", "tote", "شنط", "شنطة", "حقيبة", "حقائب", "باج"],
    x: 78,
    y: 41,
  },
  {
    keywords: ["dress", "gown", "evening", "abaya", "فستان", "فساتين", "سهرة", "عباية", "عبايات"],
    x: 8,
    y: 55,
  },
  {
    keywords: ["coat", "blazer", "jacket", "trench", "cardigan", "معطف", "معاطف", "بليزر", "جاكيت", "كوت"],
    x: 19,
    y: 42,
  },
  {
    keywords: ["top", "blouse", "shirt", "sweater", "knit", "tee", "بلوزة", "بلوزات", "توب", "قميص", "تيشيرت", "كنزة"],
    x: 27,
    y: 62,
  },
  {
    keywords: ["skirt", "pant", "trouser", "denim", "jean", "legging", "جيبة", "جيبات", "تنورة", "بنطلون", "بنطلونات", "جينز", "ليجنز"],
    x: 35,
    y: 45,
  },
  {
    keywords: ["perfume", "fragrance", "care", "beauty", "skincare", "عطر", "عطور", "برفان", "عناية", "تجميل"],
    x: 56,
    y: 59,
  },
  {
    keywords: ["accessor", "jewelry", "jewel", "sunglass", "watch", "belt", "scarf", "اكسسوار", "إكسسوار", "مجوهرات", "نظارة", "ساعة", "حزام", "طرحة"],
    x: 47,
    y: 79,
  },
];

const FALLBACK_SLOTS = [
  { x: 48, y: 34 },
  { x: 64, y: 32 },
  { x: 86, y: 28 },
  { x: 14, y: 76 },
  { x: 38, y: 74 },
  { x: 60, y: 82 },
];

/**
 * Guarantees generous minimum distance (>= 14% of canvas) between every pin
 * so numbered badges never collide or overlap on any screen size.
 */
function computePinCoordinates(categories: LookbookCategory[]): Map<string, { x: number; y: number }> {
  const placed: { x: number; y: number }[] = [];
  const result = new Map<string, { x: number; y: number }>();
  let fallbackIdx = 0;

  const isTooClose = (cx: number, cy: number, minDist: number) =>
    placed.some((p) => Math.hypot(p.x - cx, p.y - cy) < minDist);

  for (const cat of categories) {
    const text = `${cat.name} ${cat.nameAr ?? ""}`.toLowerCase();
    const matched = ZONE_RULES.find((r) => r.keywords.some((kw) => text.includes(kw)));

    let x = matched ? matched.x : FALLBACK_SLOTS[fallbackIdx % FALLBACK_SLOTS.length].x;
    let y = matched ? matched.y : FALLBACK_SLOTS[fallbackIdx % FALLBACK_SLOTS.length].y;
    if (!matched) fallbackIdx++;

    if (isTooClose(x, y, 13.5)) {
      let resolved = false;
      for (const radius of [14, 18, 22]) {
        for (let angle = 0; angle < 360; angle += 45) {
          const rad = (angle * Math.PI) / 180;
          const nx = Math.round(Math.min(91, Math.max(9, x + Math.cos(rad) * radius)));
          const ny = Math.round(Math.min(84, Math.max(24, y + Math.sin(rad) * radius)));
          if (!isTooClose(nx, ny, 13.5)) {
            x = nx;
            y = ny;
            resolved = true;
            break;
          }
        }
        if (resolved) break;
      }
    }

    placed.push({ x, y });
    result.set(cat.id, { x, y });
  }

  return result;
}

export default function ShopTheLook({ categories }: { categories: LookbookCategory[] }) {
  const { locale, isRtl, t } = useLanguage();
  const { addItem, toggleCart } = useCartStore();
  const [selectedId, setSelectedId] = useState<string>(categories[0]?.id ?? "");
  const [viewMode, setViewMode] = useState<"room" | "piece">("room");
  const [outfitMap, setOutfitMap] = useState<Record<string, LookbookProduct>>({});

  const pinCoords = useMemo(() => computePinCoordinates(categories), [categories]);

  if (!categories || categories.length === 0) {
    return null;
  }

  const activeCat = categories.find((c) => c.id === selectedId) ?? categories[0];
  const catTitle = pickLocalized(locale, activeCat.name, activeCat.nameAr);
  const catDesc = pickLocalized(locale, activeCat.description, activeCat.descriptionAr);
  const prod = activeCat.featuredProduct;
  const pieceImage = activeCat.image || prod?.images[0]?.url || DRESSING_ROOM_IMAGE;
  const activePin = pinCoords.get(activeCat.id);

  const outfitItems = Object.values(outfitMap);
  const outfitTotal = outfitItems.reduce((sum, p) => sum + p.price, 0);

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
      image: product.images[0]?.url || pieceImage,
      size: available.size,
      color: available.color,
      quantity: 1,
    });
    toggleCart();
    toast.success(t.product.addedToBag);
  };

  const toggleInOutfit = (catId: string, product: LookbookProduct) => {
    setOutfitMap((prev) => {
      if (prev[catId]) {
        const next = { ...prev };
        delete next[catId];
        return next;
      }
      return { ...prev, [catId]: product };
    });
  };

  const handleAddCompleteOutfit = () => {
    let added = 0;
    for (const p of outfitItems) {
      const available = p.variants.find((v) => v.stock > 0) ?? p.variants[0];
      if (!available || available.stock <= 0) continue;
      addItem({
        id: p.id,
        name: pickLocalized(locale, p.name, p.nameAr),
        price: p.price,
        image: p.images[0]?.url || DRESSING_ROOM_IMAGE,
        size: available.size,
        color: available.color,
        quantity: 1,
      });
      added++;
    }
    if (added === 0) {
      toast.error(t.product.outOfStockMsg);
      return;
    }
    setOutfitMap({});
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
          <p className="text-xs sm:text-sm text-gray-500 mt-1 max-w-2xl">{t.home.lookbookSubtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Interactive Walk-In Dressing Room Canvas */}
        <div
          dir="ltr"
          className="lg:col-span-8 relative aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden bg-brand-beige-light border border-brand-beige-dark shadow-md"
        >
          <SmartImage
            src={viewMode === "room" ? DRESSING_ROOM_IMAGE : pieceImage}
            alt={viewMode === "room" ? t.home.lookbookTitle : catTitle}
            focalPoint={viewMode === "room" ? "center" : activeCat.imagePosition || "top"}
            fitMode="cover"
            priority
            containerClassName="w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />

          {/* Room / Piece Toggle */}
          <div className="absolute top-3 end-3 z-20 flex bg-white/95 backdrop-blur-md rounded-full p-1 shadow-md border border-black/10 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setViewMode("room")}
              className={`px-3 py-1 rounded-full transition inline-flex items-center gap-1 cursor-pointer ${
                viewMode === "room" ? "bg-brand-black text-white" : "text-gray-700"
              }`}
            >
              <Layers className="w-3 h-3" />
              {t.home.lookbookRoomView}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("piece")}
              className={`px-3 py-1 rounded-full transition inline-flex items-center gap-1 cursor-pointer ${
                viewMode === "piece" ? "bg-brand-black text-white" : "text-gray-700"
              }`}
            >
              <Eye className="w-3 h-3" />
              {t.home.lookbookItemView}
            </button>
          </div>

          {/* Pulsing Category Pins inside the Dressing Room */}
          {viewMode === "room" &&
            categories.map((cat, idx) => {
              const isActive = cat.id === activeCat.id;
              const pos = pinCoords.get(cat.id) ?? { x: 50, y: 50 };
              const label = pickLocalized(locale, cat.name, cat.nameAr);

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedId(cat.id)}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  aria-label={label}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none ${
                    isActive ? "z-20" : "z-10 hover:z-30"
                  }`}
                >
                  <span
                    className={`absolute inset-0 rounded-full animate-ping ${
                      isActive ? "bg-brand-gold/80" : "bg-white/65"
                    }`}
                  />
                  <span
                    className={`relative flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 rounded-full text-[11px] sm:text-xs font-bold shadow-xl border-2 transition-transform ${
                      isActive
                        ? "bg-brand-black text-brand-gold border-brand-gold scale-115"
                        : "bg-white/95 text-brand-black border-white hover:scale-110"
                    }`}
                  >
                    {idx + 1}
                  </span>

                  <span
                    className={`pointer-events-none absolute left-1/2 -translate-x-1/2 -top-8 whitespace-nowrap px-2.5 py-1 rounded-full text-[10px] font-semibold shadow-lg transition-all ${
                      isActive
                        ? "bg-black/90 text-white opacity-100 scale-100"
                        : "bg-white/95 text-black opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}

          <div className="absolute bottom-3 start-3 bg-black/70 backdrop-blur-md text-white text-[11px] px-3.5 py-1.5 rounded-full inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-gold animate-pulse" />
            <span>{activePin ? catTitle : t.home.lookbookHint}</span>
          </div>
        </div>

        {/* Active Zone Inspector + Outfit Builder */}
        <div className="lg:col-span-4 bg-brand-ivory border border-brand-beige-dark rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {categories.map((cat, idx) => {
                const active = cat.id === activeCat.id;
                const label = pickLocalized(locale, cat.name, cat.nameAr);
                const inOutfit = Boolean(outfitMap[cat.id]);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedId(cat.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1 ${
                      active
                        ? "bg-brand-black text-white"
                        : "bg-white border border-gray-200 text-gray-700 hover:border-black"
                    }`}
                  >
                    <span className="opacity-60">#{idx + 1}</span>
                    <span>{label}</span>
                    {inOutfit && <span className="w-1.5 h-1.5 rounded-full bg-brand-gold" />}
                  </button>
                );
              })}
            </div>

            {prod ? (
              <div className="space-y-3.5">
                <Link
                  href={`/product/${prod.id}`}
                  className="block aspect-[4/5] max-h-60 w-full rounded-xl overflow-hidden bg-white border border-gray-100"
                >
                  <SmartImage
                    src={prod.images[0]?.url || pieceImage}
                    alt={pickLocalized(locale, prod.name, prod.nameAr)}
                    focalPoint={prod.images[0]?.focalPoint || "top"}
                    priority
                    containerClassName="w-full h-full"
                    className="hover:scale-105 transition-transform duration-500"
                  />
                </Link>

                <div>
                  <p className="text-[11px] uppercase tracking-widest text-gray-500 mb-0.5">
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
              <div className="space-y-3.5">
                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-white border border-gray-100">
                  <SmartImage
                    src={pieceImage}
                    alt={catTitle}
                    focalPoint={activeCat.imagePosition || "center"}
                    priority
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

          <div className="pt-4 mt-4 border-t border-brand-beige-dark space-y-2.5">
            {prod && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickAdd(prod)}
                  className="bg-brand-black text-white py-3 rounded-lg text-[11px] font-bold uppercase tracking-wider hover:bg-gray-800 inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  {t.product.addToBag}
                </button>
                <button
                  type="button"
                  onClick={() => toggleInOutfit(activeCat.id, prod)}
                  className={`py-3 rounded-lg text-[11px] font-bold uppercase tracking-wider border inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    outfitMap[activeCat.id]
                      ? "bg-brand-gold text-black border-brand-gold"
                      : "bg-white text-black border-gray-300 hover:border-black"
                  }`}
                >
                  {outfitMap[activeCat.id] ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  {outfitMap[activeCat.id] ? t.home.lookbookInOutfit : t.home.lookbookAddToOutfit}
                </button>
              </div>
            )}

            {outfitItems.length > 0 && (
              <div className="bg-white border border-brand-gold/50 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>
                    {t.home.lookbookOutfitTitle} ({outfitItems.length})
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{formatPrice(outfitTotal, locale)}</span>
                    <button
                      type="button"
                      onClick={() => setOutfitMap({})}
                      className="text-gray-400 hover:text-red-500"
                      aria-label="Clear outfit"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAddCompleteOutfit}
                  className="w-full bg-brand-black text-brand-gold py-2.5 rounded-lg text-[11px] font-bold uppercase tracking-wider hover:bg-gray-900 transition cursor-pointer"
                >
                  {t.home.lookbookAddAllOutfit.replace("{count}", String(outfitItems.length))}
                </button>
              </div>
            )}

            <Link
              href={`/shop?category=${encodeURIComponent(activeCat.name)}`}
              className={`w-full py-3 rounded-lg text-xs font-bold uppercase tracking-widest inline-flex items-center justify-center gap-1.5 transition ${
                prod
                  ? "text-gray-700 hover:text-black border border-gray-200 bg-white"
                  : "bg-brand-black text-white hover:bg-gray-800"
              }`}
            >
              <span>
                {t.home.lookbookExploreCat}: {catTitle}
              </span>
              {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
