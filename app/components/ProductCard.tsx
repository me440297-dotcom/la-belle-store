"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, Heart, X, ShoppingBag } from "lucide-react";
import { discountPercent } from "@/app/lib/pricing";
import { useLanguage } from "@/app/components/LanguageProvider";
import { formatPrice, pickLocalized, resolveColorHex } from "@/app/lib/i18n";
import { useWishlistStore } from "@/app/store/useWishlistStore";
import { useCartStore } from "@/app/store/useCartStore";
import SmartImage from "@/app/components/SmartImage";
import { toast } from "sonner";

export type CardProduct = {
  id: string;
  name: string;
  nameAr?: string | null;
  price: number;
  oldPrice?: number | null;
  featured?: boolean;
  images: { url: string; color?: string | null; focalPoint?: string | null; fitMode?: string | null }[];
  variants?: { stock: number; color?: string; colorHex?: string | null; size?: string }[];
};

export default function ProductCard({ product }: { product: CardProduct }) {
  const { locale, t } = useLanguage();
  const [quickOpen, setQuickOpen] = useState(false);

  const wished = useWishlistStore((s) => s.items.some((i) => i.id === product.id));
  const toggleWish = useWishlistStore((s) => s.toggle);
  const { addItem, toggleCart } = useCartStore();

  const title = pickLocalized(locale, product.name, product.nameAr);
  const off = discountPercent(product.price, product.oldPrice);
  const soldOut =
    !!product.variants &&
    product.variants.length > 0 &&
    product.variants.every((v) => v.stock <= 0);

  const primaryImg = product.images[0];
  const secondaryImg = product.images[1];
  const imageUrl = primaryImg?.url || "/images/cat-dresses.jpg";

  const uniqueColors = Array.from(
    new Map(
      (product.variants ?? [])
        .filter((v) => v.color)
        .map((v) => [v.color!, resolveColorHex(v.color!, v.colorHex)])
    ).entries()
  );

  const uniqueSizes = Array.from(
    new Set((product.variants ?? []).map((v) => v.size).filter(Boolean) as string[])
  );

  const [qvColor, setQvColor] = useState(uniqueColors[0]?.[0] || "");
  const [qvSize, setQvSize] = useState("");

  const handleQuickAdd = () => {
    if (!qvSize && uniqueSizes.length > 0) {
      toast.error(t.product.selectSizeFirst);
      return;
    }
    const chosenSize = qvSize || uniqueSizes[0] || "One Size";
    const chosenColor = qvColor || uniqueColors[0]?.[0] || "Default";
    const variant = product.variants?.find((v) => v.color === chosenColor && v.size === chosenSize);
    if (variant && variant.stock <= 0) {
      toast.error(t.product.outOfStockMsg);
      return;
    }
    addItem({
      id: product.id,
      name: title,
      price: product.price,
      image: imageUrl,
      size: chosenSize,
      color: chosenColor,
      quantity: 1,
    });
    setQuickOpen(false);
    toggleCart();
    toast.success(t.product.addedToBag);
  };

  return (
    <>
      <div className="group relative flex flex-col">
        <div className="bg-brand-beige-light aspect-[4/5] relative overflow-hidden mb-3 rounded-sm">
          <Link href={`/product/${product.id}`} className="block w-full h-full">
            <SmartImage
              src={imageUrl}
              alt={title}
              focalPoint={primaryImg?.focalPoint || "top"}
              fitMode={primaryImg?.fitMode || "cover"}
              containerClassName="w-full h-full"
              className={`group-hover:scale-105 transition-transform duration-700 ${
                soldOut ? "opacity-60" : ""
              }`}
            />
            {secondaryImg && (
              <SmartImage
                src={secondaryImg.url}
                alt={title}
                focalPoint={secondaryImg.focalPoint || "top"}
                fitMode={secondaryImg.fitMode || "cover"}
                containerClassName="w-full h-full !absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              />
            )}
          </Link>

          {/* Badges */}
          <div className="absolute top-2.5 start-2.5 z-10 flex flex-col gap-1.5">
            {off > 0 && !soldOut && (
              <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-sm tracking-wider">
                -{off}%
              </span>
            )}
            {soldOut && (
              <span className="bg-black text-white text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-wider">
                {t.product.soldOut}
              </span>
            )}
            {product.featured && !soldOut && (
              <span className="bg-white/90 backdrop-blur-xs text-brand-black text-[10px] font-semibold px-2 py-0.5 rounded-sm border border-brand-gold/40">
                {t.home.featured}
              </span>
            )}
          </div>

          {/* Wishlist button */}
          <button
            type="button"
            onClick={() =>
              toggleWish({ id: product.id, name: title, price: product.price, image: imageUrl })
            }
            aria-label={t.nav.wishlist}
            className="absolute top-2.5 end-2.5 z-10 p-2 rounded-full bg-white/90 backdrop-blur-xs shadow-sm hover:scale-110 transition"
          >
            <Heart
              className={`w-4 h-4 ${
                wished ? "fill-red-500 text-red-500" : "text-gray-700"
              }`}
            />
          </button>

          {/* Quick View hover bar */}
          {!soldOut && (
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              className="absolute bottom-3 inset-x-3 z-10 bg-white/95 backdrop-blur-md text-brand-black py-2 text-[11px] font-bold uppercase tracking-widest rounded-sm shadow-md opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 inline-flex items-center justify-center gap-1.5 hover:bg-black hover:text-white cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              {t.product.quickView}
            </button>
          )}
        </div>

        <Link href={`/product/${product.id}`} className="block">
          <h3 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-1 group-hover:underline">
            {title}
          </h3>
        </Link>

        <div className="flex items-center justify-between gap-2">
          <p className="text-sm">
            <span className={off > 0 ? "text-red-600 font-bold" : "text-gray-700 font-medium"}>
              {formatPrice(product.price, locale)}
            </span>
            {off > 0 && product.oldPrice != null && (
              <span className="text-gray-400 line-through ms-2 text-xs">
                {formatPrice(product.oldPrice, locale)}
              </span>
            )}
          </p>

          {uniqueColors.length > 0 && (
            <div className="flex items-center gap-1">
              {uniqueColors.slice(0, 4).map(([cName, hex]) => (
                <span
                  key={cName}
                  title={cName}
                  className="w-3 h-3 rounded-full border border-gray-300"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick View Modal */}
      {quickOpen && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl relative grid grid-cols-1 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setQuickOpen(false)}
              className="absolute top-3 end-3 z-10 p-1.5 rounded-full bg-white/90 text-gray-600 hover:text-black"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="aspect-[4/5] bg-brand-beige-light">
              <SmartImage
                src={imageUrl}
                alt={title}
                focalPoint={primaryImg?.focalPoint || "top"}
                containerClassName="w-full h-full"
              />
            </div>

            <div className="p-6 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="text-xl font-serif font-bold mb-1">{title}</h3>
                <p className="text-base font-bold text-gray-900 mb-4">
                  {formatPrice(product.price, locale)}
                </p>

                {uniqueColors.length > 0 && (
                  <div className="mb-4">
                    <span className="text-xs font-semibold uppercase tracking-wider block mb-2">
                      {t.product.color}: {qvColor}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {uniqueColors.map(([cName, hex]) => (
                        <button
                          key={cName}
                          type="button"
                          onClick={() => setQvColor(cName)}
                          title={cName}
                          className={`w-6 h-6 rounded-full border-2 ${
                            qvColor === cName ? "border-black scale-110" : "border-gray-200"
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {uniqueSizes.length > 0 && (
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider block mb-2">
                      {t.product.size}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {uniqueSizes.map((s) => {
                        const v = product.variants?.find((x) => x.color === qvColor && x.size === s);
                        const out = v ? v.stock <= 0 : false;
                        return (
                          <button
                            key={s}
                            type="button"
                            disabled={out}
                            onClick={() => setQvSize(s)}
                            className={`px-3 py-1.5 text-xs border rounded transition ${
                              out
                                ? "border-gray-200 text-gray-300 line-through"
                                : qvSize === s
                                ? "bg-black text-white border-black"
                                : "border-gray-300 hover:border-black"
                            }`}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className="w-full bg-brand-black text-white py-3 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-gray-800 inline-flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {t.product.addToBag}
                </button>
                <Link
                  href={`/product/${product.id}`}
                  onClick={() => setQuickOpen(false)}
                  className="block text-center text-xs text-gray-600 hover:text-black underline py-1"
                >
                  {t.product.viewDetails}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
