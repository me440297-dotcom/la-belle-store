"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Dictionary, getDirection, Locale, LOCALE_COOKIE, normalizeLocale, translations } from "@/app/lib/i18n";
import { buildDictionary } from "@/app/lib/cms";
import { DEFAULT_SETTINGS, PublicSettings } from "@/app/lib/settings";

interface LanguageContextValue {
  locale: Locale;
  dir: "ltr" | "rtl";
  isRtl: boolean;
  t: Dictionary;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({
  initialLocale = "en",
  initialSettings = DEFAULT_SETTINGS,
  children,
}: {
  initialLocale?: Locale;
  initialSettings?: PublicSettings;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(normalizeLocale(initialLocale));

  const syncDom = useCallback((next: Locale) => {
    const dir = getDirection(next);
    document.documentElement.lang = next;
    document.documentElement.dir = dir;
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    try {
      window.localStorage.setItem(LOCALE_COOKIE, next);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  useEffect(() => {
    syncDom(locale);
  }, [locale, syncDom]);

  const setLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return;
      setLocaleState(next);
      syncDom(next);
      router.refresh();
    },
    [locale, router, syncDom]
  );

  const toggleLocale = useCallback(() => {
    setLocale(locale === "en" ? "ar" : "en");
  }, [locale, setLocale]);

  const t = useMemo(
    () => buildDictionary(locale, initialSettings.cmsOverrides, initialSettings),
    [locale, initialSettings]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      dir: getDirection(locale),
      isRtl: locale === "ar",
      t,
      setLocale,
      toggleLocale,
    }),
    [locale, t, setLocale, toggleLocale]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      locale: "en",
      dir: "ltr",
      isRtl: false,
      t: translations.en as Dictionary,
      setLocale: () => {},
      toggleLocale: () => {},
    };
  }
  return ctx;
}
