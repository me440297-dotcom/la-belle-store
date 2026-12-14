"use client";

import { useState } from "react";
import Link from "next/link";
import { Trash2, ArrowRight, ArrowLeft, Minus, Plus } from "lucide-react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/app/store/useCartStore";
import { useSettings } from "@/app/hooks/useSettings";
import { useLanguage } from "@/app/components/LanguageProvider";
import { formatPrice } from "@/app/lib/i18n";
import { getBrandName } from "@/app/lib/settings";
import SmartImage from "@/app/components/SmartImage";

type Placed = { code: string; total: number; message: string };

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, getTotalItems, getTotalPrice } = useCartStore();
  const { data: session } = useSession();
  const settings = useSettings();
  const { locale, isRtl, t } = useLanguage();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState<Placed | null>(null);

  const total = getTotalPrice();
  const brandName = getBrandName(settings, locale);

  const buildWhatsAppLink = (code: string, orderTotal: number, snapshot: typeof items) => {
    let message =
      locale === "ar"
        ? `مرحباً ${brandName}، قمت بتأكيد طلب رقم ${code}:\n\n`
        : `Hello ${brandName}, I placed order ${code}:\n\n`;
    snapshot.forEach((item) => {
      message += `- ${item.name} (${item.color}, ${item.size}) x${item.quantity} = ${formatPrice(
        item.price * item.quantity,
        locale
      )}\n`;
    });
    message += `\n${t.cart.total}: ${formatPrice(orderTotal, locale)}`;
    return `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(message)}`;
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const snapshot = [...items];
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name || session?.user?.name || "",
          phone,
          address,
          items: snapshot.map((i) => ({
            productId: i.id,
            size: i.size,
            color: i.color,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }

      clearCart();
      setPlaced({
        code: data.code,
        total: data.total,
        message: buildWhatsAppLink(data.code, data.total, snapshot),
      });
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (placed) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-lg min-h-[65vh]">
        <h1 className="text-3xl font-serif mb-3">{t.cart.thankYou} 🎉</h1>
        <p className="text-gray-600 mb-6">{t.cart.orderSaved}</p>
        <div className="bg-brand-ivory border border-brand-beige-dark rounded-xl p-6 mb-6">
          <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">{t.cart.orderCode}</p>
          <p className="text-3xl font-mono font-bold tracking-widest">{placed.code}</p>
          <p className="text-sm text-gray-700 font-semibold mt-3">
            {t.cart.total}: {formatPrice(placed.total, locale)}
          </p>
        </div>
        <p className="text-sm text-gray-500 mb-6">{t.cart.keepCode}</p>
        <a
          href={placed.message}
          target="_blank"
          rel="noreferrer"
          className="block w-full bg-[#25D366] text-white py-4 font-semibold text-xs uppercase tracking-widest hover:bg-[#1ebd5a] transition rounded-lg mb-3"
        >
          {t.cart.sendWhatsapp}
        </a>
        <Link href="/track" className="block text-sm underline mb-2">
          {t.cart.trackOrder}
        </Link>
        <Link href="/shop" className="block text-sm text-gray-500 hover:text-black">
          {t.cart.continueShopping}
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center min-h-[60vh]">
        <h1 className="text-3xl font-serif mb-4">{t.cart.emptyTitle}</h1>
        <p className="text-gray-500 mb-8">{t.cart.emptySubtitle}</p>
        <Link
          href="/shop"
          className="inline-block bg-black text-white px-8 py-3.5 text-xs font-bold uppercase tracking-widest hover:bg-gray-800 transition"
        >
          {t.cart.continueShopping}
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:px-8 py-12 min-h-[60vh]">
      <h1 className="text-3xl font-serif mb-8">{t.cart.pageTitle}</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-2/3 space-y-4">
          {items.map((item) => (
            <div
              key={`${item.id}-${item.size}-${item.color}`}
              className="flex gap-4 bg-white p-4 border border-gray-100 rounded-xl"
            >
              <SmartImage
                src={item.image}
                alt={item.name}
                focalPoint="top"
                containerClassName="w-24 h-32 rounded-lg shrink-0 bg-brand-beige-light"
              />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-semibold text-base md:text-lg line-clamp-1">{item.name}</h3>
                  <button
                    onClick={() => removeItem(item.id, item.size, item.color)}
                    className="text-gray-400 hover:text-red-500"
                    aria-label="Remove"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-sm text-gray-500 mb-3">
                  {item.color} | {item.size}
                </p>
                <div className="flex justify-between items-end">
                  <div className="flex items-center border rounded-lg">
                    <button
                      className="p-2 hover:bg-gray-100"
                      onClick={() => updateQuantity(item.id, item.size, item.color, item.quantity - 1)}
                      aria-label="Decrease"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-3 text-sm">{item.quantity}</span>
                    <button
                      className="p-2 hover:bg-gray-100"
                      onClick={() => updateQuantity(item.id, item.size, item.color, item.quantity + 1)}
                      aria-label="Increase"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <span className="font-bold">{formatPrice(item.price * item.quantity, locale)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleCheckout} className="w-full lg:w-1/3">
          <div className="bg-brand-ivory p-6 rounded-xl border border-brand-beige-dark space-y-4">
            <h2 className="text-xl font-serif">{t.cart.orderSummary}</h2>

            <div className="flex justify-between text-sm text-gray-600">
              <span>
                {t.cart.subtotal} ({getTotalItems()} {t.cart.itemsLabel})
              </span>
              <span>{formatPrice(total, locale)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600">
              <span>{t.cart.shipping}</span>
              <span>{t.cart.shippingNote}</span>
            </div>
            <div className="border-t border-brand-beige-dark pt-4">
              <div className="flex justify-between font-bold text-lg">
                <span>{t.cart.total}</span>
                <span>{formatPrice(total, locale)}</span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <input
                type="text"
                required
                placeholder={t.cart.fullName}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-gray-200 bg-white p-3 text-sm rounded-lg"
              />
              <input
                type="tel"
                required
                minLength={8}
                placeholder={t.cart.phone}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-gray-200 bg-white p-3 text-sm rounded-lg"
              />
              <textarea
                required
                placeholder={t.cart.address}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full border border-gray-200 bg-white p-3 text-sm rounded-lg h-20"
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#25D366] text-white py-4 font-semibold text-xs uppercase tracking-widest hover:bg-[#1ebd5a] transition flex items-center justify-center gap-2 rounded-lg disabled:opacity-60"
            >
              <span>{submitting ? t.cart.placing : t.cart.placeOrder}</span>
              {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
