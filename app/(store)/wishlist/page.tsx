"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlistStore } from "@/app/store/useWishlistStore";
import { useLanguage } from "@/app/components/LanguageProvider";
import { formatPrice } from "@/app/lib/i18n";
import SmartImage from "@/app/components/SmartImage";

export default function WishlistPage() {
  const { items, remove } = useWishlistStore();
  const { locale, t } = useLanguage();

  return (
    <div className="container mx-auto px-4 md:px-8 py-12 min-h-[60vh]">
      <h1 className="text-3xl font-serif text-center mb-8">{t.wishlist.title}</h1>

      {items.length === 0 ? (
        <div className="text-center text-gray-500">
          <p className="mb-6">{t.wishlist.empty}</p>
          <Link
            href="/shop"
            className="inline-block bg-black text-white px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-gray-800"
          >
            {t.wishlist.browse}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-6">
          {items.map((item) => (
            <div key={item.id} className="group relative">
              <Link href={`/product/${item.id}`} className="block">
                <div className="bg-brand-beige-light aspect-[4/5] overflow-hidden mb-3 rounded-sm">
                  <SmartImage
                    src={item.image}
                    alt={item.name}
                    focalPoint="top"
                    containerClassName="w-full h-full"
                    className="group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <h3 className="text-sm font-semibold text-gray-900 mb-1">{item.name}</h3>
                <p className="text-sm text-gray-600">{formatPrice(item.price, locale)}</p>
              </Link>
              <button
                onClick={() => remove(item.id)}
                className="absolute top-2.5 end-2.5 p-2 bg-white/95 rounded-full shadow-sm"
                aria-label={t.wishlist.remove}
              >
                <Heart className="w-4 h-4 fill-red-500 text-red-500" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
