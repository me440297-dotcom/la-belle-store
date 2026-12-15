"use client";

import { useState, useEffect, useMemo } from "react";
import { Trash2, Eye, EyeOff, Sparkles, Type, Sliders, RotateCcw, Search, ImageIcon } from "lucide-react";
import ImageUploader from "@/app/components/ImageUploader";
import {
  CMS_FIELD_REGISTRY,
  CmsOverridesPayload,
  DEFAULT_CONCIERGE_OCCASIONS,
  getDefaultCmsValue,
  parseCmsOverrides,
  parseOccasionsConfig,
} from "@/app/lib/cms";
import {
  DEFAULT_ABOUT_IMAGE,
  DEFAULT_HERO_IMAGE,
  DEFAULT_WELCOME_IMAGE,
} from "@/app/lib/settings";
import { AtelierPillar, DEFAULT_ATELIER_PILLARS, parseAtelierPillars } from "@/app/lib/atelier";

type SettingsForm = {
  brandName: string;
  brandNameAr: string;
  brandTagline: string;
  brandTaglineAr: string;
  whatsappNumber: string;
  facebookUrl: string;
  instagramUrl: string;
  contactEmail: string;
  topBarText: string;
  topBarTextAr: string;
  heroTag: string;
  heroTagAr: string;
  heroTitle: string;
  heroTitleAr: string;
  heroSubtitle: string;
  heroSubtitleAr: string;
  heroDescription: string;
  heroDescriptionAr: string;
  heroButtonText: string;
  heroButtonTextAr: string;
  heroImage: string;
  heroImagePosition: "top" | "center" | "bottom";
  atelierShowcaseEnabled: boolean;
  atelierTag: string;
  atelierTagAr: string;
  atelierTitle: string;
  atelierTitleAr: string;
  atelierDesc: string;
  atelierDescAr: string;
  atelierButtonText: string;
  atelierButtonTextAr: string;
  atelierImage: string;
  atelierImagePosition: "top" | "center" | "bottom";
  aboutEnabled: boolean;
  aboutTitle: string;
  aboutTitleAr: string;
  aboutContent: string;
  aboutContentAr: string;
  aboutImage: string;
  aboutImagePosition: "top" | "center" | "bottom";
  sizeChart: string;
  conciergeEnabled: boolean;
  conciergeTitle: string;
  conciergeTitleAr: string;
  conciergeSubtitle: string;
  conciergeSubtitleAr: string;
  conciergeButtonLabel: string;
  conciergeButtonLabelAr: string;
  conciergeDefaultHeight: number;
  conciergeDefaultWeight: number;
  conciergeMaxResults: number;
  conciergeFeaturedBoost: number;
  techBannerEnabled: boolean;
  marqueeEnabled: boolean;
  fitFinderEnabled: boolean;
};

const EMPTY: SettingsForm = {
  brandName: "",
  brandNameAr: "",
  brandTagline: "",
  brandTaglineAr: "",
  whatsappNumber: "",
  facebookUrl: "",
  instagramUrl: "",
  contactEmail: "",
  topBarText: "",
  topBarTextAr: "",
  heroTag: "",
  heroTagAr: "",
  heroTitle: "",
  heroTitleAr: "",
  heroSubtitle: "",
  heroSubtitleAr: "",
  heroDescription: "",
  heroDescriptionAr: "",
  heroButtonText: "",
  heroButtonTextAr: "",
  heroImage: "",
  heroImagePosition: "center",
  atelierShowcaseEnabled: true,
  atelierTag: "",
  atelierTagAr: "",
  atelierTitle: "",
  atelierTitleAr: "",
  atelierDesc: "",
  atelierDescAr: "",
  atelierButtonText: "",
  atelierButtonTextAr: "",
  atelierImage: "",
  atelierImagePosition: "center",
  aboutEnabled: true,
  aboutTitle: "",
  aboutTitleAr: "",
  aboutContent: "",
  aboutContentAr: "",
  aboutImage: "",
  aboutImagePosition: "center",
  sizeChart: "",
  conciergeEnabled: true,
  conciergeTitle: "AI Personal Stylist",
  conciergeTitleAr: "مستشارة الأناقة الذكية",
  conciergeSubtitle: "Intelligent curation tailored to your occasion & measurements",
  conciergeSubtitleAr: "ترشيحات ذكية مخصصة لمناسبتك ومقاساتك الدقيقة",
  conciergeButtonLabel: "AI Stylist",
  conciergeButtonLabelAr: "مستشارة الأناقة",
  conciergeDefaultHeight: 165,
  conciergeDefaultWeight: 60,
  conciergeMaxResults: 4,
  conciergeFeaturedBoost: 15,
  techBannerEnabled: true,
  marqueeEnabled: true,
  fitFinderEnabled: true,
};

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  dir,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  dir?: "ltr" | "rtl";
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
        {label}
      </label>
      <input
        type={type}
        dir={dir}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-gray-200 p-2.5 rounded-lg text-sm focus:outline-none focus:border-black"
      />
    </div>
  );
}

export default function AdminSettingsPage() {
  const [tab, setTab] = useState<"brand" | "stylist" | "texts">("brand");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [settings, setSettings] = useState<SettingsForm>(EMPTY);

  const [atelierPillars, setAtelierPillars] = useState<AtelierPillar[]>(DEFAULT_ATELIER_PILLARS);

  const [occEvening, setOccEvening] = useState(DEFAULT_CONCIERGE_OCCASIONS.evening.join(", "));
  const [occWork, setOccWork] = useState(DEFAULT_CONCIERGE_OCCASIONS.work.join(", "));
  const [occCasual, setOccCasual] = useState(DEFAULT_CONCIERGE_OCCASIONS.casual.join(", "));

  const [cms, setCms] = useState<CmsOverridesPayload>({ en: {}, ar: {} });
  const [cmsFilter, setCmsFilter] = useState("All");
  const [cmsSearch, setCmsSearch] = useState("");

  const set = <K extends keyof SettingsForm>(key: K) => (v: SettingsForm[K]) =>
    setSettings((s) => ({ ...s, [key]: v }));

  const updatePillar = (idx: number, patch: Partial<AtelierPillar>) => {
    setAtelierPillars((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)));
  };

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        const next: SettingsForm = { ...EMPTY };
        (Object.keys(EMPTY) as (keyof SettingsForm)[]).forEach((k) => {
          if (
            k === "aboutEnabled" ||
            k === "conciergeEnabled" ||
            k === "techBannerEnabled" ||
            k === "marqueeEnabled" ||
            k === "fitFinderEnabled" ||
            k === "atelierShowcaseEnabled"
          ) {
            next[k] = typeof data[k] === "boolean" ? data[k] : EMPTY[k];
          } else if (
            k === "conciergeDefaultHeight" ||
            k === "conciergeDefaultWeight" ||
            k === "conciergeMaxResults" ||
            k === "conciergeFeaturedBoost"
          ) {
            next[k] = Number.isFinite(Number(data[k])) ? Number(data[k]) : EMPTY[k];
          } else if (
            k === "heroImagePosition" ||
            k === "atelierImagePosition" ||
            k === "aboutImagePosition"
          ) {
            next[k] = data[k] === "top" || data[k] === "bottom" ? data[k] : "center";
          } else {
            (next[k] as string) = data[k] ?? "";
          }
        });
        setSettings(next);

        setAtelierPillars(parseAtelierPillars(data.atelierPillarsJson));

        const parsedOcc = parseOccasionsConfig(data.conciergeOccasionsJson);
        setOccEvening(parsedOcc.evening.join(", "));
        setOccWork(parsedOcc.work.join(", "));
        setOccCasual(parsedOcc.casual.join(", "));

        const parsedCms = parseCmsOverrides(data.cmsOverrides);
        setCms({ en: parsedCms.en ?? {}, ar: parsedCms.ar ?? {} });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cmsSections = useMemo(
    () => ["All", ...Array.from(new Set(CMS_FIELD_REGISTRY.map((f) => f.section)))],
    []
  );

  const filteredCmsFields = useMemo(() => {
    const q = cmsSearch.trim().toLowerCase();
    return CMS_FIELD_REGISTRY.filter((f) => {
      if (cmsFilter !== "All" && f.section !== cmsFilter) return false;
      if (!q) return true;
      const defEn = getDefaultCmsValue("en", f.key).toLowerCase();
      const defAr = getDefaultCmsValue("ar", f.key).toLowerCase();
      return (
        f.label.toLowerCase().includes(q) ||
        f.section.toLowerCase().includes(q) ||
        defEn.includes(q) ||
        defAr.includes(q)
      );
    });
  }, [cmsFilter, cmsSearch]);

  const setCmsValue = (lang: "en" | "ar", key: string, value: string) => {
    setCms((prev) => ({
      ...prev,
      [lang]: {
        ...(prev[lang] ?? {}),
        [key]: value,
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedNotice(false);
    try {
      const splitKw = (raw: string) =>
        raw
          .split(/[,،\n]/)
          .map((x) => x.trim())
          .filter(Boolean);

      const occasionsJson = JSON.stringify({
        evening: splitKw(occEvening),
        work: splitKw(occWork),
        casual: splitKw(occCasual),
      });

      const cleanMap = (m?: Record<string, string>) => {
        const out: Record<string, string> = {};
        if (!m) return out;
        Object.entries(m).forEach(([k, v]) => {
          if (v && v.trim()) out[k] = v.trim();
        });
        return out;
      };

      const cmsJson = JSON.stringify({
        en: cleanMap(cms.en),
        ar: cleanMap(cms.ar),
      });

      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...settings,
          atelierPillarsJson: JSON.stringify(atelierPillars),
          conciergeOccasionsJson: occasionsJson,
          cmsOverrides: cmsJson,
        }),
      });

      if (res.ok) {
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 4000);
      } else {
        const data = await res.json().catch(() => ({}));
        alert(data.error || "Error saving settings");
      }
    } catch {
      alert("Error saving settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading settings...</div>;

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 pb-20">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif">Brand, Digital Studio &amp; Full Site CMS</h1>
          <p className="text-xs text-gray-500 mt-1">
            Control every image, Digital Couture Studio pillar, AI Stylist rule, and every text across the store.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-black text-white px-6 py-3 rounded-lg text-xs font-semibold uppercase tracking-widest hover:bg-gray-800 disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save All Changes"}
        </button>
      </div>

      {savedNotice && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm px-4 py-3 rounded-lg">
          ✓ All changes saved and applied live across the store!
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b pb-3">
        <button
          type="button"
          onClick={() => setTab("brand")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            tab === "brand" ? "bg-black text-white" : "bg-white border border-gray-200 text-gray-700 hover:border-black"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" /> Brand, Digital Studio &amp; About
        </button>
        <button
          type="button"
          onClick={() => setTab("stylist")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            tab === "stylist" ? "bg-black text-white" : "bg-white border border-gray-200 text-gray-700 hover:border-black"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> AI Stylist &amp; Tech Features
        </button>
        <button
          type="button"
          onClick={() => setTab("texts")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
            tab === "texts" ? "bg-black text-white" : "bg-white border border-gray-200 text-gray-700 hover:border-black"
          }`}
        >
          <Type className="w-3.5 h-3.5" /> Every Website Text (EN &amp; AR)
        </button>
      </div>

      {tab === "brand" && (
        <div className="space-y-6">
          {/* Brand Identity */}
          <section className="space-y-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-serif font-semibold border-b pb-3">Website Brand Name &amp; Identity</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Brand Name (English)" value={settings.brandName} onChange={set("brandName")} placeholder="La Béllé" />
              <Field label="Brand Name (Arabic)" dir="rtl" value={settings.brandNameAr} onChange={set("brandNameAr")} placeholder="لابيل" />
              <Field label="Brand Tagline (English)" value={settings.brandTagline} onChange={set("brandTagline")} />
              <Field label="Brand Tagline (Arabic)" dir="rtl" value={settings.brandTaglineAr} onChange={set("brandTaglineAr")} />
            </div>
          </section>

          {/* Top Bar */}
          <section className="space-y-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-serif font-semibold border-b pb-3">Top Announcement Bar</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Top Bar Text (EN — empty to hide)" value={settings.topBarText} onChange={set("topBarText")} />
              <Field label="Top Bar Text (AR)" dir="rtl" value={settings.topBarTextAr} onChange={set("topBarTextAr")} />
            </div>
          </section>

          {/* Hero */}
          <section className="space-y-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <h2 className="text-lg font-serif font-semibold">Header Hero Banner</h2>
              <button
                type="button"
                onClick={() => set("heroImage")(DEFAULT_HERO_IMAGE)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold border border-gray-200 px-3 py-1.5 rounded-lg hover:border-black"
              >
                <ImageIcon className="w-3.5 h-3.5" /> Use Built-in Luxury Hero Photo
              </button>
            </div>
            <ImageUploader
              value={settings.heroImage}
              onChange={set("heroImage")}
              preset="hero"
              focalPoint={settings.heroImagePosition}
              onFocalPointChange={set("heroImagePosition")}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Tag Label (EN)" value={settings.heroTag} onChange={set("heroTag")} />
              <Field label="Tag Label (AR)" dir="rtl" value={settings.heroTagAr} onChange={set("heroTagAr")} />
              <Field label="Main Title (EN)" value={settings.heroTitle} onChange={set("heroTitle")} />
              <Field label="Main Title (AR)" dir="rtl" value={settings.heroTitleAr} onChange={set("heroTitleAr")} />
              <Field label="Script Subtitle (EN)" value={settings.heroSubtitle} onChange={set("heroSubtitle")} />
              <Field label="Script Subtitle (AR)" dir="rtl" value={settings.heroSubtitleAr} onChange={set("heroSubtitleAr")} />
              <Field label="Description (EN)" value={settings.heroDescription} onChange={set("heroDescription")} />
              <Field label="Description (AR)" dir="rtl" value={settings.heroDescriptionAr} onChange={set("heroDescriptionAr")} />
              <Field label="CTA Button (EN)" value={settings.heroButtonText} onChange={set("heroButtonText")} />
              <Field label="CTA Button (AR)" dir="rtl" value={settings.heroButtonTextAr} onChange={set("heroButtonTextAr")} />
            </div>
          </section>

          {/* Digital Couture Studio (Replaces old WelcomeBanner) */}
          <section className="space-y-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
              <div>
                <h2 className="text-lg font-serif font-semibold">Digital Couture &amp; Craftsmanship Studio</h2>
                <p className="text-xs text-gray-500">
                  Interactive luxury showcase with live precision meters &amp; 3 selectable innovation pillars.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => set("atelierImage")(DEFAULT_WELCOME_IMAGE)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold border border-gray-200 px-3 py-1.5 rounded-full hover:border-black"
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Default Photo
                </button>
                <button
                  type="button"
                  onClick={() => set("atelierShowcaseEnabled")(!settings.atelierShowcaseEnabled)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border ${
                    settings.atelierShowcaseEnabled
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-gray-100 text-gray-600 border-gray-200"
                  }`}
                >
                  {settings.atelierShowcaseEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {settings.atelierShowcaseEnabled ? "Visible" : "Hidden"}
                </button>
              </div>
            </div>

            <ImageUploader
              value={settings.atelierImage}
              onChange={set("atelierImage")}
              preset="banner"
              focalPoint={settings.atelierImagePosition}
              onFocalPointChange={set("atelierImagePosition")}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Studio Tag (EN)" value={settings.atelierTag} onChange={set("atelierTag")} />
              <Field label="Studio Tag (AR)" dir="rtl" value={settings.atelierTagAr} onChange={set("atelierTagAr")} />
              <Field label="Studio Headline (EN)" value={settings.atelierTitle} onChange={set("atelierTitle")} />
              <Field label="Studio Headline (AR)" dir="rtl" value={settings.atelierTitleAr} onChange={set("atelierTitleAr")} />
              <Field label="Studio Description (EN)" value={settings.atelierDesc} onChange={set("atelierDesc")} />
              <Field label="Studio Description (AR)" dir="rtl" value={settings.atelierDescAr} onChange={set("atelierDescAr")} />
              <Field label="Primary Button (EN)" value={settings.atelierButtonText} onChange={set("atelierButtonText")} />
              <Field label="Primary Button (AR)" dir="rtl" value={settings.atelierButtonTextAr} onChange={set("atelierButtonTextAr")} />
            </div>

            {/* 3 Editable Pillars */}
            <div className="space-y-3 pt-3 border-t">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                3 Interactive Studio Pillars
              </p>
              {atelierPillars.map((pillar, idx) => (
                <div key={idx} className="border border-gray-100 rounded-xl p-4 bg-gray-50 space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-gray-700">
                    <span>Pillar 0{idx + 1}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">Meter %:</span>
                      <input
                        type="number"
                        min={50}
                        max={100}
                        value={pillar.score}
                        onChange={(e) => updatePillar(idx, { score: Number(e.target.value) || 95 })}
                        className="w-16 border border-gray-200 bg-white rounded px-2 py-1 text-center"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={pillar.titleEn}
                      onChange={(e) => updatePillar(idx, { titleEn: e.target.value })}
                      placeholder="Title (EN)"
                      className="border border-gray-200 bg-white p-2 rounded-lg text-xs"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={pillar.titleAr}
                      onChange={(e) => updatePillar(idx, { titleAr: e.target.value })}
                      placeholder="العنوان (AR)"
                      className="border border-gray-200 bg-white p-2 rounded-lg text-xs"
                    />
                    <input
                      type="text"
                      value={pillar.metricEn}
                      onChange={(e) => updatePillar(idx, { metricEn: e.target.value })}
                      placeholder="Metric Badge (EN)"
                      className="border border-gray-200 bg-white p-2 rounded-lg text-xs"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={pillar.metricAr}
                      onChange={(e) => updatePillar(idx, { metricAr: e.target.value })}
                      placeholder="المؤشر (AR)"
                      className="border border-gray-200 bg-white p-2 rounded-lg text-xs"
                    />
                    <input
                      type="text"
                      value={pillar.descEn}
                      onChange={(e) => updatePillar(idx, { descEn: e.target.value })}
                      placeholder="Description (EN)"
                      className="border border-gray-200 bg-white p-2 rounded-lg text-xs"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={pillar.descAr}
                      onChange={(e) => updatePillar(idx, { descAr: e.target.value })}
                      placeholder="الوصف (AR)"
                      className="border border-gray-200 bg-white p-2 rounded-lg text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* About */}
          <section className="space-y-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
              <div>
                <h2 className="text-lg font-serif font-semibold">About Page (&quot;Our Story&quot;)</h2>
                <p className="text-xs text-gray-500">Show, hide, edit, or delete the About page copy &amp; photo.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => set("aboutImage")(DEFAULT_ABOUT_IMAGE)}
                  className="inline-flex items-center gap-1 text-xs font-semibold border border-gray-200 px-3 py-1.5 rounded-full hover:border-black"
                >
                  <ImageIcon className="w-3.5 h-3.5" /> Default Photo
                </button>
                <button
                  type="button"
                  onClick={() => set("aboutEnabled")(!settings.aboutEnabled)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border ${
                    settings.aboutEnabled
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-gray-100 text-gray-600 border-gray-200"
                  }`}
                >
                  {settings.aboutEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {settings.aboutEnabled ? "Visible" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSettings((s) => ({
                      ...s,
                      aboutTitle: "",
                      aboutTitleAr: "",
                      aboutContent: "",
                      aboutContentAr: "",
                    }))
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 border border-red-200 bg-red-50 px-3 py-1.5 rounded-full hover:bg-red-100"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear Text
                </button>
              </div>
            </div>

            <ImageUploader
              value={settings.aboutImage}
              onChange={set("aboutImage")}
              preset="about"
              focalPoint={settings.aboutImagePosition}
              onFocalPointChange={set("aboutImagePosition")}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="About Heading (EN)" value={settings.aboutTitle} onChange={set("aboutTitle")} />
              <Field label="About Heading (AR)" dir="rtl" value={settings.aboutTitleAr} onChange={set("aboutTitleAr")} />
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                  About Content (EN)
                </label>
                <textarea
                  value={settings.aboutContent}
                  onChange={(e) => set("aboutContent")(e.target.value)}
                  rows={5}
                  className="w-full border border-gray-200 p-2.5 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                  About Content (AR)
                </label>
                <textarea
                  dir="rtl"
                  value={settings.aboutContentAr}
                  onChange={(e) => set("aboutContentAr")(e.target.value)}
                  rows={5}
                  className="w-full border border-gray-200 p-2.5 rounded-lg text-sm"
                />
              </div>
            </div>
          </section>

          {/* Contact & Size Chart */}
          <section className="space-y-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-serif font-semibold border-b pb-3">Contact, Social &amp; Size Chart</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="WhatsApp Number (with country code)" value={settings.whatsappNumber} onChange={set("whatsappNumber")} />
              <Field label="Contact Email" type="email" value={settings.contactEmail} onChange={set("contactEmail")} />
              <Field label="Instagram URL" value={settings.instagramUrl} onChange={set("instagramUrl")} />
              <Field label="Facebook URL" value={settings.facebookUrl} onChange={set("facebookUrl")} />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                Size Guide CSV Table
              </label>
              <textarea
                value={settings.sizeChart}
                onChange={(e) => set("sizeChart")(e.target.value)}
                rows={5}
                dir="ltr"
                className="w-full border border-gray-200 p-3 rounded-lg font-mono text-sm"
                placeholder={"Size,Chest (cm),Length (cm)\nS,96,68\nM,100,70\nL,104,72"}
              />
            </div>
          </section>
        </div>
      )}

      {tab === "stylist" && (
        <div className="space-y-6">
          <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
            <h2 className="text-lg font-serif font-semibold border-b pb-3">Storefront Smart Features Visibility</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {[
                { key: "conciergeEnabled" as const, label: "AI Personal Stylist Floating Widget (مستشارة الأناقة)" },
                { key: "fitFinderEnabled" as const, label: "Product Smart Fit Finder (حاسبة الطول والوزن)" },
                { key: "techBannerEnabled" as const, label: "Live Ambience Runway (إضاءة النهار والسهرة التفاعلية)" },
                { key: "marqueeEnabled" as const, label: "Homepage Moving Luxury Ticker" },
                { key: "atelierShowcaseEnabled" as const, label: "Digital Couture & Innovation Studio" },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between p-3.5 rounded-lg border border-gray-200 cursor-pointer hover:border-black"
                >
                  <span className="font-medium text-xs md:text-sm">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={settings[item.key]}
                    onChange={(e) => set(item.key)(e.target.checked)}
                    className="w-4 h-4 accent-black"
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
            <h2 className="text-lg font-serif font-semibold border-b pb-3">AI Stylist (مستشارة الأناقة) Texts &amp; Settings</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Floating Button Label (EN)" value={settings.conciergeButtonLabel} onChange={set("conciergeButtonLabel")} />
              <Field label="Floating Button Label (AR)" dir="rtl" value={settings.conciergeButtonLabelAr} onChange={set("conciergeButtonLabelAr")} />
              <Field label="Modal Title (EN)" value={settings.conciergeTitle} onChange={set("conciergeTitle")} />
              <Field label="Modal Title (AR)" dir="rtl" value={settings.conciergeTitleAr} onChange={set("conciergeTitleAr")} />
              <Field label="Modal Subtitle (EN)" value={settings.conciergeSubtitle} onChange={set("conciergeSubtitle")} />
              <Field label="Modal Subtitle (AR)" dir="rtl" value={settings.conciergeSubtitleAr} onChange={set("conciergeSubtitleAr")} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Default Height (cm)</label>
                <input
                  type="number"
                  min={135}
                  max={205}
                  value={settings.conciergeDefaultHeight}
                  onChange={(e) => set("conciergeDefaultHeight")(Number(e.target.value) || 165)}
                  className="w-full border border-gray-200 p-2.5 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Default Weight (kg)</label>
                <input
                  type="number"
                  min={35}
                  max={160}
                  value={settings.conciergeDefaultWeight}
                  onChange={(e) => set("conciergeDefaultWeight")(Number(e.target.value) || 60)}
                  className="w-full border border-gray-200 p-2.5 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Max Products Shown (2–8)</label>
                <input
                  type="number"
                  min={2}
                  max={8}
                  value={settings.conciergeMaxResults}
                  onChange={(e) => set("conciergeMaxResults")(Number(e.target.value) || 4)}
                  className="w-full border border-gray-200 p-2.5 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Featured Priority (0–50)</label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={settings.conciergeFeaturedBoost}
                  onChange={(e) => set("conciergeFeaturedBoost")(Number(e.target.value) || 0)}
                  className="w-full border border-gray-200 p-2.5 rounded-lg text-sm"
                />
              </div>
            </div>
          </section>

          <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
            <h2 className="text-lg font-serif font-semibold border-b pb-3">AI Stylist Occasion Matching Keywords</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Evening &amp; Gala Keywords</label>
                <input
                  type="text"
                  value={occEvening}
                  onChange={(e) => setOccEvening(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Work &amp; Tailoring Keywords</label>
                <input
                  type="text"
                  value={occWork}
                  onChange={(e) => setOccWork(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Casual Daywear Keywords</label>
                <input
                  type="text"
                  value={occCasual}
                  onChange={(e) => setOccCasual(e.target.value)}
                  className="w-full border border-gray-200 p-2.5 rounded-lg text-sm"
                />
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === "texts" && (
        <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div>
              <h2 className="text-lg font-serif font-semibold">Complete Website Text Editor (CMS)</h2>
              <p className="text-xs text-gray-500">
                Override any button, heading, label, or footer text across the entire store in English and Arabic.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (confirm("Reset all custom texts back to defaults?")) {
                  setCms({ en: {}, ar: {} });
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-50"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset All Texts
            </button>
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={cmsSearch}
                onChange={(e) => setCmsSearch(e.target.value)}
                placeholder="Search any text or label on the site..."
                className="w-full border border-gray-200 pl-9 pr-3 py-2 rounded-lg text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {cmsSections.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setCmsFilter(sec)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                    cmsFilter === sec ? "bg-black text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {sec}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredCmsFields.map((field) => {
              const defEn = getDefaultCmsValue("en", field.key);
              const defAr = getDefaultCmsValue("ar", field.key);
              const valEn = cms.en?.[field.key] ?? "";
              const valAr = cms.ar?.[field.key] ?? "";

              return (
                <div key={field.key} className="border border-gray-100 rounded-xl p-4 bg-gray-50/60 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-gray-800">
                      <span className="text-gray-400 font-normal mr-1.5">[{field.section}]</span>
                      {field.label}
                    </span>
                    {(valEn || valAr) && (
                      <button
                        type="button"
                        onClick={() => {
                          setCmsValue("en", field.key, "");
                          setCmsValue("ar", field.key, "");
                        }}
                        className="text-gray-400 hover:text-black inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" /> Reset
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={valEn}
                      onChange={(e) => setCmsValue("en", field.key, e.target.value)}
                      placeholder={defEn}
                      className="w-full border border-gray-200 bg-white p-2.5 rounded-lg text-xs focus:outline-none focus:border-black"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={valAr}
                      onChange={(e) => setCmsValue("ar", field.key, e.target.value)}
                      placeholder={defAr}
                      className="w-full border border-gray-200 bg-white p-2.5 rounded-lg text-xs focus:outline-none focus:border-black"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full bg-black text-white py-4 rounded-xl font-semibold uppercase tracking-widest text-sm hover:bg-gray-800 disabled:opacity-60 transition"
      >
        {saving ? "Saving Settings..." : "Save All Changes"}
      </button>
    </div>
  );
}
