import { cookies } from "next/headers";
import { Locale, LOCALE_COOKIE, normalizeLocale } from "@/app/lib/i18n";

export async function getServerLocale(): Promise<Locale> {
  try {
    const cookieStore = await cookies();
    return normalizeLocale(cookieStore.get(LOCALE_COOKIE)?.value);
  } catch {
    return "en";
  }
}
