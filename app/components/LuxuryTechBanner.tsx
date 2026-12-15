"use client";

import { useState } from "react";
import Link from "next/link";
import { Sun, Sunset, Moon, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/app/components/LanguageProvider";
import { useSettings } from "@/app/hooks/useSettings";
import { formatPrice, pickLocalized, resolveColorHex } from "@/app/lib/i18n";
import SmartImage from "@/app/components/SmartImage";

export interface RunwayProduct {
  id: string;
  name: string;
  nameAr?: string | null;
  price: number;
  images: { url: string; color?: string | null; focalPoint?: string | null }[];
  variants: { color: string; colorHex?: string | null; stock: number }[];
}

type LightingMood = "daylight" | "golden" | "midnight";

const MOODS: {
  id: LightingMood;
  icon: typeof Sun;
  surface: string;
  text: string;
  subText: string;
  glow: string;
  cardBorder: string;
  imgFilter: string;
}[] = [
  {
    id: "daylight",
    icon: Sun,
    surface: "bg-[#FAF7F2]",
    text: "text-[#0c0c0c]",
    subText: "text-gray-500",
    glow: "bg-amber-200/30",
    cardBorder: "border-brand-beige-dark",
    imgFilter: "brightness-105 contrast-100 saturate-100",
  },
  {
    id: "golden",
    icon: Sunset,
    surface: "bg-[#231914]",
    text: "text-[#FAF3E8]",
    subText: "text-amber-200/75",
    glow: "bg-amber-500/25",
    cardBorder: "border-amber-400/30",
    imgFilter: "brightness-95 contrast-105 sepia-[0.14] saturate-115",
  },
  {
    id: "midnight",
    icon: Moon,
    surface: "bg-[#090A0F]",
    text: "text-white",
    subText: "text-slate-400",
    glow: "bg-indigo-400/20",
    cardBorder: "border-white/15",
    imgFilter: "brightness-90 contrast-110 saturate-90",
  },
];

const FALLBACK_LOOKS: RunwayProduct[] = [
  {
    id: "look-dresses",
    name: "Evening Silk",
    nameAr: "حرير السهرة",
    price: 2850,
    images: [{ url: "/images/cat-dresses.jpg", focalPoint: "top" }],
    variants: [{ color: "Champagne", colorHex: "#E8D5B7", stock: 1 }],
  },
  {
    id: "look-tops",
    name: "Parisian Ivory",
    nameAr: "إطلالة باريسية",
    price: 1450,
    images: [{ url: "/images/cat-tops.jpg", focalPoint: "top" }],
    variants: [{ color: "Ivory", colorHex: "#FAF6EE", stock: 1 }],
  },
  {
    id: "look-coats",
    name: "Sculpted Wool",
    nameAr: "معطف كلاسيك",
    price: 3900,
    images: [{ url: "/images/cat-coats.jpg", focalPoint: "top" }],
    variants: [{ color: "Camel", colorHex: "#C19A6B", stock: 1 }],
  },
  {
    id: "look-skirts",
    name: "Pleated Satin",
    nameAr: "ستان بليسيه",
    price: 1350,
    images: [{ url: "/images/cat-skirts.jpg", focalPoint: "center" }],
    variants: [{ color: "Beige", colorHex: "#E5D7C6", stock: 1 }],
  },
];

export default function LuxuryTechBanner({ products = [] }: { products?: RunwayProduct[] }) {
  const { locale, t } = useLanguage();
  const settings = useSettings();
  const [mood, setMood] = useState<LightingMood>("daylight");
  const [selectedColors, setSelectedColors] = useState<Record<string, string>>({});

  const activeMood = MOODS.find((m) => m.id === mood) ?? MOODS[0];
  const displayItems = (products.length >= 2 ? products : FALLBACK_LOOKS).slice(0, 4);
  const isFallback = products.length < 2;

  const moodLabels: Record<LightingMood, string> = {
    daylight: locale === "ar" ? "إضاءة النهار" : "Daylight",
    golden: locale === "ar" ? "الساعة الذهبية" : "Golden Hour",
    midnight: locale === "ar" ? "أجواء السهرة" : "Midnight Gala",
  };

  return (
    <>
      {settings.marqueeEnabled && t.home.marquee.length > 0 && (
        <div className="border-y border-brand-beige-dark bg-brand-ivory overflow-hidden py-3">
          <div className="animate-marquee items-center gap-10">
            {[...t.home.marquee, ...t.home.marquee].map((item, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-4 text-[11px] md:text-xs font-semibold uppercase tracking-[0.22em] text-brand-black whitespace-nowrap px-4"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-brand-gold" />
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {settings.techBannerEnabled && (
        <section className="container mx-auto px-4 md:px-8 pt-10">
          <div
            className={`relative overflow-hidden rounded-3xl border p-5 sm:p-8 transition-colors duration-700 ${activeMood.surface} ${activeMood.cardBorder}`}
          >
            {/* Ambient Spotlight Glow */}
            <div
              className={`pointer-events-none absolute -top-24 start-1/3 w-96 h-96 rounded-full blur-3xl transition-colors duration-700 ${activeMood.glow}`}
            />

            {/* Minimal Header: Title + 3 Interactive Lighting Switchers */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <p className={`text-[11px] uppercase tracking-[0.24em] font-bold ${activeMood.subText}`}>
                  {locale === "ar" ? "تجربة الإضاءة الحية" : "Live Ambience Runway"}
                </p>
                <h2 className={`text-xl sm:text-2xl font-serif font-bold ${activeMood.text}`}>
                  {moodLabels[mood]}
                </h2>
              </div>

              <div className="inline-flex items-center gap-1.5 p-1.5 rounded-full bg-black/10 backdrop-blur-md border border-white/15">
                {MOODS.map((m) => {
                  const Icon = m.icon;
                  const active = m.id === mood;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMood(m.id)}
                      className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? "bg-white text-black shadow-md"
                          : `${activeMood.text} opacity-75 hover:opacity-100`
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{moodLabels[m.id]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pure Visual Runway Cards (Minimal Text, Interactive Color Swatch + Lighting Filter) */}
            <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
              {displayItems.map((item) => {
                const chosenColor = selectedColors[item.id];
                const matchedImg = chosenColor
                  ? item.images.find((im) => im.color === chosenColor) ?? item.images[0]
                  : item.images[0];
                const colors = Array.from(
                  new Map(
                    item.variants
                      .filter((v) => v.color)
                      .map((v) => [v.color, resolveColorHex(v.color, v.colorHex)])
                  ).entries()
                );
                const href = isFallback ? "/shop" : `/product/${item.id}`;
                const title = pickLocalized(locale, item.name, item.nameAr);

                return (
                  <div
                    key={item.id}
                    className={`group relative rounded-2xl overflow-hidden border transition-all duration-500 hover:-translate-y-1.5 hover:shadow-2xl ${activeMood.cardBorder}`}
                  >
                    <Link href={href} className="block aspect-[3/4] relative overflow-hidden">
                      <SmartImage
                        src={matchedImg?.url}
                        alt={title}
                        focalPoint={matchedImg?.focalPoint || "top"}
                        priority
                        containerClassName="w-full h-full"
                        className={`transition-all duration-700 group-hover:scale-105 ${activeMood.imgFilter}`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                      <span className="absolute top-2.5 end-2.5 w-7 h-7 rounded-full bg-white/90 text-black flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>

                      <div className="absolute bottom-3 inset-x-3 flex items-end justify-between gap-2 text-white">
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-serif font-semibold truncate">{title}</p>
                          <p className="text-[11px] font-bold text-brand-gold">
                            {formatPrice(item.price, locale)}
                          </p>
                        </div>
                      </div>
                    </Link>

                    {colors.length > 0 && (
                      <div className="absolute top-2.5 start-2.5 flex items-center gap-1 bg-black/45 backdrop-blur-md px-2 py-1 rounded-full">
                        {colors.slice(0, 3).map(([cName, hex]) => (
                          <button
                            key={cName}
                            type="button"
                            onClick={() => setSelectedColors((prev) => ({ ...prev, [item.id]: cName }))}
                            title={cName}
                            aria-label={cName}
                            className={`w-3 h-3 rounded-full border transition-transform cursor-pointer ${
                              chosenColor === cName ? "border-white scale-125" : "border-white/50"
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
