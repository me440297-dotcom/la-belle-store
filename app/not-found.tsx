import Link from "next/link";
import { getServerLocale } from "@/app/lib/locale-server";
import { getServerDictionary, getSettings } from "@/app/lib/settings";

export default async function NotFound() {
  const [locale, settings] = await Promise.all([getServerLocale(), getSettings()]);
  const t = getServerDictionary(locale, settings);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <h1 className="text-7xl md:text-9xl font-serif text-brand-black mb-4">404</h1>
      <h2 className="text-2xl md:text-3xl font-serif mb-4">{t.notFound.title}</h2>
      <p className="text-gray-500 mb-8 max-w-md">{t.notFound.body}</p>
      <Link
        href="/"
        className="bg-brand-black text-white px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-gray-800 transition"
      >
        {t.notFound.back}
      </Link>
    </div>
  );
}
