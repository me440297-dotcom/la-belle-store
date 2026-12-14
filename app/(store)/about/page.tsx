import Link from "next/link";
import { getServerDictionary, getSettings } from "@/app/lib/settings";
import { getServerLocale } from "@/app/lib/locale-server";
import { pickLocalized } from "@/app/lib/i18n";
import SmartImage from "@/app/components/SmartImage";

export default async function AboutPage() {
  const [settings, locale] = await Promise.all([getSettings(), getServerLocale()]);
  const t = getServerDictionary(locale, settings);

  if (!settings.aboutEnabled) {
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-md min-h-[60vh] flex flex-col justify-center">
        <h1 className="text-3xl font-serif mb-3">{t.about.disabledTitle}</h1>
        <p className="text-sm text-gray-500 mb-8">{t.about.disabledBody}</p>
        <Link
          href="/"
          className="inline-block bg-brand-black text-white px-8 py-3 text-xs font-bold uppercase tracking-widest mx-auto"
        >
          {t.about.backHome}
        </Link>
      </div>
    );
  }

  const title = pickLocalized(locale, settings.aboutTitle, settings.aboutTitleAr);
  const content = pickLocalized(locale, settings.aboutContent, settings.aboutContentAr);
  const paragraphs = content
    .split(/\n{2,}|\r\n\r\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const hasText = Boolean(title || paragraphs.length > 0);
  const hasImage = Boolean(settings.aboutImage && settings.aboutImage.trim());

  return (
    <div className="container mx-auto px-4 md:px-8 py-16 min-h-[65vh]">
      <div
        className={`flex flex-col ${
          hasText && hasImage ? "md:flex-row gap-12 items-center" : "max-w-3xl mx-auto"
        }`}
      >
        {hasText && (
          <div className={hasImage ? "md:w-1/2" : "w-full"}>
            {title && <h1 className="text-4xl md:text-5xl font-serif mb-6">{title}</h1>}
            <div className="space-y-5">
              {paragraphs.map((p, idx) => (
                <p key={idx} className="text-gray-600 leading-relaxed whitespace-pre-line">
                  {p}
                </p>
              ))}
            </div>
          </div>
        )}

        {hasImage && (
          <div
            className={`${
              hasText ? "md:w-1/2" : "w-full"
            } relative h-[460px] md:h-[540px] w-full bg-brand-beige-light rounded-xl overflow-hidden shadow-sm`}
          >
            <SmartImage
              src={settings.aboutImage}
              alt={title || settings.brandName}
              focalPoint={settings.aboutImagePosition || "center"}
              fitMode="cover"
              containerClassName="w-full h-full"
            />
          </div>
        )}
      </div>
    </div>
  );
}
