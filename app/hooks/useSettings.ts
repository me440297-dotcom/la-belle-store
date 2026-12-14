"use client";

import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS, PublicSettings } from "@/app/lib/settings";

export function useSettings(): PublicSettings {
  const [settings, setSettings] = useState<PublicSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data === "object") {
          setSettings({ ...DEFAULT_SETTINGS, ...data });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return settings;
}
