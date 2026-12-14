import { getSettings } from "@/app/lib/settings";
import { getServerLocale } from "@/app/lib/locale-server";
import { pickLocalized } from "@/app/lib/i18n";

export default async function TopBar() {
  const [settings, locale] = await Promise.all([getSettings(), getServerLocale()]);
  const text = pickLocalized(locale, settings.topBarText, settings.topBarTextAr);
  if (!text) return null;

  return (
    <div className="bg-brand-black text-brand-white text-center py-2 px-4 text-[11px] md:text-xs tracking-[0.2em] uppercase font-medium">
      {text}
    </div>
  );
}
