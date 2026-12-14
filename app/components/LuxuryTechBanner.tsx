"use client";

import Link from "next/link";
import { Sparkles, Ruler, Cpu } from "lucide-react";
import { useLanguage } from "@/app/components/LanguageProvider";
import { useSettings } from "@/app/hooks/useSettings";

export default function LuxuryTechBanner() {
  const { t } = useLanguage();
  const settings = useSettings();

  const openConcierge = () => {
    window.dispatchEvent(new CustomEvent("open-style-concierge"));
  };

  if (!settings.marqueeEnabled && !settings.techBannerEnabled) return null;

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
        <section className="container mx-auto px-4 md:px-8 pt-12">
          <div className="relative overflow-hidden rounded-2xl bg-[#0e0e0f] text-white p-8 md:p-12 border border-white/10">
            <div className="absolute -top-24 -end-24 w-80 h-80 rounded-full bg-brand-gold/15 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -start-24 w-72 h-72 rounded-full bg-brand-rose/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
              <div className="max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-brand-gold/40 text-brand-gold text-[11px] uppercase tracking-[0.2em] font-semibold">
                  <Cpu className="w-3.5 h-3.5" />
                  {t.home.techBannerTag}
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif leading-tight">
                  {t.home.techBannerTitle}
                </h2>
                <p className="text-sm md:text-base text-gray-300 leading-relaxed">
                  {t.home.techBannerBody}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 shrink-0">
                {settings.conciergeEnabled && (
                  <button
                    type="button"
                    onClick={openConcierge}
                    className="inline-flex items-center gap-2 bg-brand-gold text-black px-6 py-3.5 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-amber-200 transition cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    {t.home.techTryConcierge}
                  </button>
                )}
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 border border-white/30 text-white px-6 py-3.5 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition"
                >
                  <Ruler className="w-4 h-4" />
                  {t.home.techExploreShop}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
