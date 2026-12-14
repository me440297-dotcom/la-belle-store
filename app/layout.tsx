import type { Metadata } from "next";
import { Inter, Playfair_Display, Great_Vibes, Cairo, Amiri } from "next/font/google";
import "./globals.css";
import CartDrawer from "./components/CartDrawer";
import SplashScreen from "./components/SplashScreen";
import AdminFloatingButton from "./components/AdminFloatingButton";
import StyleConcierge from "./components/StyleConcierge";
import Providers from "./components/Providers";
import { getServerLocale } from "./lib/locale-server";
import { getBrandName, getSettings } from "./lib/settings";
import { getDirection, pickLocalized } from "./lib/i18n";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-serif", display: "swap" });
const greatVibes = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--font-script", display: "swap" });
const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-arabic", display: "swap" });
const amiri = Amiri({ weight: ["400", "700"], subsets: ["arabic", "latin"], variable: "--font-arabic-serif", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const [settings, locale] = await Promise.all([getSettings(), getServerLocale()]);
  const brand = getBrandName(settings, locale);
  const tagline = pickLocalized(locale, settings.brandTagline, settings.brandTaglineAr);
  return {
    title: `${brand} | ${tagline}`,
    description: tagline,
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [locale, settings] = await Promise.all([getServerLocale(), getSettings()]);
  const dir = getDirection(locale);

  return (
    <html lang={locale} dir={dir}>
      <body
        className={`${inter.variable} ${playfair.variable} ${greatVibes.variable} ${cairo.variable} ${amiri.variable} font-sans antialiased`}
      >
        <Providers initialLocale={locale} initialSettings={settings}>
          <SplashScreen />
          {children}
          <CartDrawer />
          <StyleConcierge initialSettings={settings} />
          <AdminFloatingButton />
        </Providers>
      </body>
    </html>
  );
}
