import Link from "next/link";
import { DEFAULT_WELCOME_IMAGE, getSettings } from "@/app/lib/settings";
import { getServerLocale } from "@/app/lib/locale-server";
import { pickLocalized } from "@/app/lib/i18n";
import SmartImage from "@/app/components/SmartImage";

export default async function WelcomeBanner() {
  const [s, locale] = await Promise.all([getSettings(), getServerLocale()]);

  const title = pickLocalized(locale, s.welcomeTitle, s.welcomeTitleAr);
  const subtitle = pickLocalized(locale, s.welcomeSubtitle, s.welcomeSubtitleAr);
  const btnText = pickLocalized(locale, s.welcomeButtonText, s.welcomeButtonTextAr);

  return (
    <section className="relative w-full py-24 md:py-36 flex items-center justify-center overflow-hidden bg-brand-ivory">
      <div className="absolute inset-0 z-0">
        <SmartImage
          src={s.welcomeImage || DEFAULT_WELCOME_IMAGE}
          alt={title}
          focalPoint={s.welcomeImagePosition || "center"}
          fitMode="cover"
          fallbackSrc={DEFAULT_WELCOME_IMAGE}
          containerClassName="w-full h-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/30 to-black/35" />
      </div>

      <div className="container mx-auto px-4 relative z-10 text-center">
        <div className="max-w-2xl mx-auto text-white bg-black/25 backdrop-blur-md border border-white/25 rounded-2xl p-8 md:p-12 shadow-2xl">
          {subtitle && (
            <p className="text-xs md:text-sm uppercase tracking-[0.28em] text-brand-rose mb-3 font-semibold">
              {subtitle}
            </p>
          )}
          <h2 className="text-3xl md:text-5xl font-serif mb-6 font-bold tracking-wide leading-tight">
            {title}
          </h2>
          <Link
            href="/shop"
            className="inline-block bg-white text-brand-black px-10 py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-brand-ivory transition-colors shadow-lg"
          >
            {btnText}
          </Link>
        </div>
      </div>
    </section>
  );
}
