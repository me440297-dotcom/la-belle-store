"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/app/components/LanguageProvider";
import { useSettings } from "@/app/hooks/useSettings";
import { getBrandName } from "@/app/lib/settings";
import { pickLocalized } from "@/app/lib/i18n";

const SESSION_KEY = "atelier_splash_seen";

export default function SplashScreen() {
  const [isVisible, setIsVisible] = useState(false);
  const { locale } = useLanguage();
  const settings = useSettings();

  const brandName = getBrandName(settings, locale);
  const tagline = pickLocalized(locale, settings.brandTagline, settings.brandTaglineAr);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SESSION_KEY)) return;
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore storage access errors
    }
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    const showTimer = setTimeout(() => {
      setIsVisible(true);
      hideTimer = setTimeout(() => setIsVisible(false), 1500);
    }, 0);
    return () => {
      clearTimeout(showTimer);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          onClick={() => setIsVisible(false)}
          className="fixed inset-0 z-[999] bg-[#0c0c0c] flex flex-col items-center justify-center text-white cursor-pointer px-4 text-center"
        >
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="text-5xl md:text-7xl font-serif tracking-widest mb-4"
          >
            {brandName}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.55, delay: 0.25 }}
            className="text-xs md:text-base tracking-[0.28em] uppercase text-brand-gold"
          >
            {tagline}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
