"use client";

import { useCartStore } from "../store/useCartStore";
import { X, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useLanguage } from "@/app/components/LanguageProvider";
import { formatPrice } from "@/app/lib/i18n";
import SmartImage from "@/app/components/SmartImage";

export default function CartDrawer() {
  const { items, isOpen, toggleCart, removeItem } = useCartStore();
  const { locale, isRtl, t } = useLanguage();

  const total = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleCart}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50"
          />

          <motion.div
            initial={{ x: isRtl ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? "-100%" : "100%" }}
            transition={{ type: "tween", duration: 0.28 }}
            className={`fixed top-0 ${
              isRtl ? "left-0" : "right-0"
            } h-full w-full max-w-md bg-white z-50 shadow-2xl flex flex-col`}
          >
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-serif font-bold">{t.cart.drawerTitle}</h2>
              <button onClick={toggleCart} className="p-1.5 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {items.length === 0 ? (
                <p className="text-center text-gray-500 mt-10 text-sm">{t.cart.emptyDrawer}</p>
              ) : (
                items.map((item) => (
                  <div key={`${item.id}-${item.size}-${item.color}`} className="flex gap-4 border-b pb-4">
                    <SmartImage
                      src={item.image}
                      alt={item.name}
                      focalPoint="top"
                      containerClassName="w-20 h-24 rounded shrink-0 bg-brand-beige-light"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm line-clamp-1">{item.name}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {item.color} | {item.size}
                      </p>
                      <p className="text-sm font-bold mt-1">{formatPrice(item.price, locale)}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-gray-600">
                          {t.cart.qty}: {item.quantity}
                        </span>
                        <button
                          onClick={() => removeItem(item.id, item.size, item.color)}
                          className="text-red-500 hover:text-red-700"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t p-4 bg-gray-50">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-semibold text-sm">{t.cart.total}:</span>
                  <span className="text-xl font-bold">{formatPrice(total, locale)}</span>
                </div>
                <Link
                  href="/cart"
                  onClick={toggleCart}
                  className="block text-center w-full bg-brand-black text-white py-3.5 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-gray-800 transition"
                >
                  {t.cart.checkout}
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
