"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, ArrowLeft, ShieldCheck, Layers, Cpu } from "lucide-react";
import { useLanguage } from "@/app/components/LanguageProvider";
import { pickLocalized } from "@/app/lib/i18n";
import { PublicSettings, DEFAULT_WELCOME_IMAGE } from "@/app/lib/settings";
import { parseAtelierPillars } from "@/app/lib/atelier";
import SmartImage from "@/app/components/SmartImage";

const PILLAR_ICONS = [Layers, Cpu, ShieldCheck];

export default function AtelierRunwayShowcase({ settings }: { settings: PublicSettings }) {
  const { locale, isRtl } = useLanguage();
  const [activeIdx, setActiveIdx] = useState(0);

  if (!settings.atelierShowcaseEnabled) return null;

  const pillars = parseAtelierPillars(settings.atelierPillarsJson);
  const active = pillars[activeIdx] ?? pillars[0];

  const tag = pickLocalized(locale, settings.atelierTag, settings.atelierTagAr);
  const title = pickLocalized(locale, settings.atelierTitle, settings.atelierTitleAr);
  const desc = pickLocalized(locale, settings.atelierDesc, settings.atelierDescAr);
  const btnText = pickLocalized(locale, settings.atelierButtonText, settings.atelierButtonTextAr);

  const openConcierge = () => {
    window.dispatchEvent(new CustomEvent("open-style-concierge"));
  };

  return (
    <section className="container mx-auto px-4 md:px-8 pt-14">
      <div className="rounded-3xl overflow-hidden bg-[#0c0c0d] text-white border border-brand-gold/25 shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Architectural Editorial Frame */}
          <div className="lg:col-span-5 relative min-h-[340px] sm:min-h-[420px] lg:min-h-[540px]">
            <SmartImage
              src={settings.atelierImage || DEFAULT_WELCOME_IMAGE}
              alt={title}
              focalPoint={settings.atelierImagePosition || "center"}
              fitMode="cover"
              fallbackSrc={DEFAULT_WELCOME_IMAGE}
              priority
              containerClassName="w-full h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0d] via-[#0c0c0d]/25 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#0c0c0d]/50" />

            {/* Live Precision Telemetry Card */}
            <div className="absolute bottom-5 inset-x-5 bg-black/75 backdrop-blur-md border border-brand-gold/40 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-brand-gold font-semibold uppercase tracking-widest">
                  {pickLocalized(locale, active.metricEn, active.metricAr)}
                </span>
                <span className="font-mono font-bold text-white">{active.score}%</span>
              </div>
              <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-brand-gold to-amber-200 rounded-full transition-all duration-500"
                  style={{ width: `${active.score}%` }}
                />
              </div>
              <p className="text-[11px] text-gray-300 leading-relaxed">
                {pickLocalized(locale, active.descEn, active.descAr)}
              </p>
            </div>
          </div>

          {/* Interactive Craftsmanship & Innovation Console */}
          <div className="lg:col-span-7 p-6 sm:p-10 md:p-12 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              {tag && (
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-brand-gold/40 text-brand-gold text-[11px] font-bold uppercase tracking-[0.22em]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{tag}</span>
                </div>
              )}

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif leading-[1.12] text-white">
                {title}
              </h2>

              {desc && (
                <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-2xl">
                  {desc}
                </p>
              )}
            </div>

            {/* 3 Interactive Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {pillars.map((pillar, idx) => {
                const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`text-start p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-white/12 border-brand-gold shadow-lg"
                        : "bg-white/5 border-white/10 hover:border-white/30"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Icon className={`w-4 h-4 ${isSelected ? "text-brand-gold" : "text-gray-400"}`} />
                      <span className="text-[10px] font-mono text-gray-400">0{idx + 1}</span>
                    </div>
                    <p className="text-xs font-bold text-white mb-1">
                      {pickLocalized(locale, pillar.titleEn, pillar.titleAr)}
                    </p>
                    <p className="text-[11px] text-brand-gold font-medium">
                      {pickLocalized(locale, pillar.metricEn, pillar.metricAr)}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 bg-white text-black px-7 py-3.5 rounded-full text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-ivory transition"
              >
                <span>{btnText}</span>
                {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </Link>

              {settings.conciergeEnabled && (
                <button
                  type="button"
                  onClick={openConcierge}
                  className="inline-flex items-center gap-2 border border-brand-gold/60 text-brand-gold px-6 py-3.5 rounded-full text-xs font-bold uppercase tracking-[0.18em] hover:bg-brand-gold hover:text-black transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{locale === "ar" ? "تجربة مستشارة الأناقة" : "Launch AI Stylist"}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
