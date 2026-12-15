import Link from "next/link";
import { DEFAULT_HERO_IMAGE, getServerDictionary, getSettings } from "@/app/lib/settings";
import { getServerLocale } from "@/app/lib/locale-server";
import { pickLocalized } from "@/app/lib/i18n";
import SmartImage from "@/app/components/SmartImage";

export default async function Hero() {
  const [s, locale] = await Promise.all([getSettings(), getServerLocale()]);
  const t = getServerDictionary(locale, s);
  const isRtl = locale === "ar";

  const heroTag = pickLocalized(locale, s.heroTag, s.heroTagAr);
  const heroTitle = pickLocalized(locale, s.heroTitle, s.heroTitleAr);
  const heroSubtitle = pickLocalized(locale, s.heroSubtitle, s.heroSubtitleAr);
  const heroDescription = pickLocalized(locale, s.heroDescription, s.heroDescriptionAr);
  const heroButtonText = pickLocalized(locale, s.heroButtonText, s.heroButtonTextAr) || t.home.shopNow;

  return (
    <section className="relative w-full min-h-[60vh] sm:min-h-[72vh] md:min-h-[85vh] flex items-center overflow-hidden bg-brand-ivory">
      <div className="absolute inset-0 z-0">
        <SmartImage
          src={s.heroImage || DEFAULT_HERO_IMAGE}
          alt={heroTitle}
          focalPoint={s.heroImagePosition || "center"}
          fitMode="cover"
          fallbackSrc={DEFAULT_HERO_IMAGE}
          priority
          containerClassName="w-full h-full"
          className={isRtl ? "-scale-x-100" : ""}
        />
        {/* Light subtle edge wash only behind the text side so the model remains 100% crisp */}
        <div
          className={`absolute inset-0 ${
            isRtl
              ? "bg-gradient-to-l from-white/80 via-white/25 to-transparent md:from-white/65 md:via-transparent"
              : "bg-gradient-to-r from-white/80 via-white/25 to-transparent md:from-white/65 md:via-transparent"
          }`}
        />
      </div>

      <div className="container mx-auto px-4 md:px-10 relative z-10 w-full py-12 sm:py-16">
        <div className="max-w-lg">
          {heroTag && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/85 backdrop-blur-md border border-brand-gold/40 mb-4 sm:mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-gold" />
              <p className="text-[11px] md:text-xs tracking-[0.25em] font-semibold uppercase text-brand-black">
                {heroTag}
              </p>
            </div>
          )}

          <h1 className="text-3xl sm:text-5xl md:text-7xl font-serif text-brand-black mb-2.5 sm:mb-3 leading-[1.08]">
            {heroTitle}
          </h1>

          {heroSubtitle && (
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-script text-brand-black/90 mb-4">
              {heroSubtitle}
            </h2>
          )}

          {heroDescription && (
            <p className="text-sm md:text-base text-gray-800 max-w-md mb-8 leading-relaxed">
              {heroDescription}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 bg-brand-black text-white px-8 py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-gray-800 transition-all shadow-lg"
            >
              <span>{heroButtonText}</span>
              <span>{isRtl ? "←" : "→"}</span>
            </Link>
            <Link
              href="/shop?sort=newest"
              className="inline-flex items-center gap-2 bg-white/85 backdrop-blur-md text-brand-black border border-black/15 px-6 py-4 text-xs font-bold tracking-[0.18em] uppercase hover:bg-white transition-all"
            >
              {t.home.newArrivals}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
