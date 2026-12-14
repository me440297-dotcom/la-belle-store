"use client";

import { useEffect } from "react";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import { useCartStore } from "@/app/store/useCartStore";
import { useWishlistStore } from "@/app/store/useWishlistStore";
import { LanguageProvider } from "@/app/components/LanguageProvider";
import { Locale } from "@/app/lib/i18n";
import { DEFAULT_SETTINGS, PublicSettings } from "@/app/lib/settings";

export default function Providers({
  children,
  initialLocale = "en",
  initialSettings = DEFAULT_SETTINGS,
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
  initialSettings?: PublicSettings;
}) {
  useEffect(() => {
    useCartStore.persist.rehydrate();
    useWishlistStore.persist.rehydrate();
  }, []);

  return (
    <SessionProvider>
      <LanguageProvider initialLocale={initialLocale} initialSettings={initialSettings}>
        {children}
        <Toaster position="bottom-center" richColors />
      </LanguageProvider>
    </SessionProvider>
  );
}
