import Link from "next/link";
import { getBrandName, getServerDictionary, getSettings } from "@/app/lib/settings";
import { getServerLocale } from "@/app/lib/locale-server";
import { pickLocalized } from "@/app/lib/i18n";

export default async function Footer() {
  const [settings, locale] = await Promise.all([getSettings(), getServerLocale()]);
  const t = getServerDictionary(locale, settings);
  const brandName = getBrandName(settings, locale);
  const tagline = pickLocalized(locale, settings.brandTagline, settings.brandTaglineAr);
  const wa = `https://wa.me/${settings.whatsappNumber}`;

  return (
    <footer className="bg-brand-beige-light text-brand-black py-14 mt-20 border-t border-brand-beige-dark">
      <div className="container mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-3xl font-serif mb-3">{brandName}</h3>
          <p className="text-gray-600 text-sm leading-relaxed">{tagline}</p>
        </div>

        <div>
          <h4 className="font-semibold mb-4 uppercase tracking-widest text-xs text-gray-900">
            {t.footer.shopTitle}
          </h4>
          <ul className="space-y-2.5 text-gray-600 text-sm">
            <li>
              <Link href="/shop" className="hover:text-black transition">
                {t.footer.allProducts}
              </Link>
            </li>
            <li>
              <Link href="/search" className="hover:text-black transition">
                {t.footer.search}
              </Link>
            </li>
            <li>
              <Link href="/wishlist" className="hover:text-black transition">
                {t.footer.wishlist}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-4 uppercase tracking-widest text-xs text-gray-900">
            {t.footer.serviceTitle}
          </h4>
          <ul className="space-y-2.5 text-gray-600 text-sm">
            <li>
              <a href={wa} target="_blank" rel="noreferrer" className="hover:text-black transition">
                {t.footer.contactWa}
              </a>
            </li>
            <li>
              <Link href="/track" className="hover:text-black transition">
                {t.footer.trackOrder}
              </Link>
            </li>
            {settings.aboutEnabled && (
              <li>
                <Link href="/about" className="hover:text-black transition">
                  {t.footer.about}
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-4 uppercase tracking-widest text-xs text-gray-900">
            {t.footer.followTitle}
          </h4>
          <div className="flex flex-col gap-2.5 text-sm text-gray-600">
            {settings.instagramUrl && (
              <a href={settings.instagramUrl} target="_blank" rel="noreferrer" className="hover:text-black transition">
                Instagram
              </a>
            )}
            {settings.facebookUrl && (
              <a href={settings.facebookUrl} target="_blank" rel="noreferrer" className="hover:text-black transition">
                Facebook
              </a>
            )}
            <a href={wa} target="_blank" rel="noreferrer" className="hover:text-black transition">
              WhatsApp
            </a>
            {settings.contactEmail && (
              <a href={`mailto:${settings.contactEmail}`} className="hover:text-black transition">
                {settings.contactEmail}
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-brand-beige-dark mt-12 pt-6 flex flex-col items-center justify-center gap-2 text-xs text-gray-500 px-4">
        <p>
          © {new Date().getFullYear()} {brandName}. {t.footer.rights}
        </p>
        <p className="text-center">
          {t.footer.craftedBy}{" "}
          <a href={wa} target="_blank" rel="noreferrer" className="font-semibold text-black hover:underline">
            {settings.whatsappNumber}
          </a>
        </p>
      </div>
    </footer>
  );
}
