import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { adminGuard } from "@/app/lib/admin";
import {
  DEFAULT_ABOUT_AR,
  DEFAULT_ABOUT_EN,
  DEFAULT_SETTINGS,
} from "@/app/lib/settings";

const cleanNullable = (v: unknown): string | null => {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
};

const cleanPos = (v: unknown): string => {
  const s = String(v ?? "center").trim();
  return s === "top" || s === "bottom" || s === "center" ? s : "center";
};

const clampInt = (v: unknown, min: number, max: number, fallback: number): number => {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
};

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;

  try {
    let settings = await prisma.siteSettings.findFirst();
    if (!settings) {
      settings = await prisma.siteSettings.create({
        data: {
          brandName: DEFAULT_SETTINGS.brandName,
          brandNameAr: DEFAULT_SETTINGS.brandNameAr,
          brandTagline: DEFAULT_SETTINGS.brandTagline,
          brandTaglineAr: DEFAULT_SETTINGS.brandTaglineAr,
          heroImage: DEFAULT_SETTINGS.heroImage,
          welcomeImage: DEFAULT_SETTINGS.welcomeImage,
          aboutImage: DEFAULT_SETTINGS.aboutImage,
          aboutContent: DEFAULT_ABOUT_EN,
          aboutContentAr: DEFAULT_ABOUT_AR,
        },
      });
    }
    return NextResponse.json(settings);
  } catch (error) {
    console.error("Admin settings GET error:", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const denied = await adminGuard();
  if (denied) return denied;

  try {
    const body = await req.json();
    const whatsappNumber = String(body.whatsappNumber ?? "").replace(/[^\d]/g, "");
    if (whatsappNumber.length < 8) {
      return NextResponse.json(
        { error: "WhatsApp number must be digits with country code, e.g. 201227840123" },
        { status: 400 }
      );
    }

    const data = {
      brandName: String(body.brandName ?? "").trim() || DEFAULT_SETTINGS.brandName,
      brandNameAr: String(body.brandNameAr ?? "").trim() || DEFAULT_SETTINGS.brandNameAr,
      brandTagline: String(body.brandTagline ?? "").trim() || DEFAULT_SETTINGS.brandTagline,
      brandTaglineAr: String(body.brandTaglineAr ?? "").trim() || DEFAULT_SETTINGS.brandTaglineAr,
      whatsappNumber,
      facebookUrl: cleanNullable(body.facebookUrl),
      instagramUrl: cleanNullable(body.instagramUrl),
      contactEmail: cleanNullable(body.contactEmail),
      topBarText: String(body.topBarText ?? "").trim(),
      topBarTextAr: String(body.topBarTextAr ?? "").trim(),
      heroTag: String(body.heroTag ?? "").trim(),
      heroTagAr: String(body.heroTagAr ?? "").trim(),
      heroTitle: String(body.heroTitle ?? "").trim() || DEFAULT_SETTINGS.heroTitle,
      heroTitleAr: String(body.heroTitleAr ?? "").trim() || DEFAULT_SETTINGS.heroTitleAr,
      heroSubtitle: String(body.heroSubtitle ?? "").trim(),
      heroSubtitleAr: String(body.heroSubtitleAr ?? "").trim(),
      heroDescription: String(body.heroDescription ?? "").trim(),
      heroDescriptionAr: String(body.heroDescriptionAr ?? "").trim(),
      heroButtonText: String(body.heroButtonText ?? "").trim() || DEFAULT_SETTINGS.heroButtonText,
      heroButtonTextAr: String(body.heroButtonTextAr ?? "").trim() || DEFAULT_SETTINGS.heroButtonTextAr,
      heroImage: cleanNullable(body.heroImage),
      heroImagePosition: cleanPos(body.heroImagePosition),
      welcomeTitle: String(body.welcomeTitle ?? "").trim() || DEFAULT_SETTINGS.welcomeTitle,
      welcomeTitleAr: String(body.welcomeTitleAr ?? "").trim() || DEFAULT_SETTINGS.welcomeTitleAr,
      welcomeSubtitle: String(body.welcomeSubtitle ?? "").trim(),
      welcomeSubtitleAr: String(body.welcomeSubtitleAr ?? "").trim(),
      welcomeButtonText: String(body.welcomeButtonText ?? "").trim() || DEFAULT_SETTINGS.welcomeButtonText,
      welcomeButtonTextAr: String(body.welcomeButtonTextAr ?? "").trim() || DEFAULT_SETTINGS.welcomeButtonTextAr,
      welcomeImage: cleanNullable(body.welcomeImage),
      welcomeImagePosition: cleanPos(body.welcomeImagePosition),
      aboutEnabled: typeof body.aboutEnabled === "boolean" ? body.aboutEnabled : true,
      aboutTitle: String(body.aboutTitle ?? "").trim(),
      aboutTitleAr: String(body.aboutTitleAr ?? "").trim(),
      aboutContent: String(body.aboutContent ?? "").trim(),
      aboutContentAr: String(body.aboutContentAr ?? "").trim(),
      aboutImage: String(body.aboutImage ?? "").trim(),
      aboutImagePosition: cleanPos(body.aboutImagePosition),
      sizeChart: cleanNullable(body.sizeChart),
      conciergeEnabled: typeof body.conciergeEnabled === "boolean" ? body.conciergeEnabled : true,
      conciergeTitle: String(body.conciergeTitle ?? "").trim() || DEFAULT_SETTINGS.conciergeTitle,
      conciergeTitleAr: String(body.conciergeTitleAr ?? "").trim() || DEFAULT_SETTINGS.conciergeTitleAr,
      conciergeSubtitle: String(body.conciergeSubtitle ?? "").trim() || DEFAULT_SETTINGS.conciergeSubtitle,
      conciergeSubtitleAr: String(body.conciergeSubtitleAr ?? "").trim() || DEFAULT_SETTINGS.conciergeSubtitleAr,
      conciergeButtonLabel: String(body.conciergeButtonLabel ?? "").trim() || DEFAULT_SETTINGS.conciergeButtonLabel,
      conciergeButtonLabelAr: String(body.conciergeButtonLabelAr ?? "").trim() || DEFAULT_SETTINGS.conciergeButtonLabelAr,
      conciergeDefaultHeight: clampInt(body.conciergeDefaultHeight, 135, 205, 165),
      conciergeDefaultWeight: clampInt(body.conciergeDefaultWeight, 35, 160, 60),
      conciergeMaxResults: clampInt(body.conciergeMaxResults, 2, 8, 4),
      conciergeFeaturedBoost: clampInt(body.conciergeFeaturedBoost, 0, 50, 15),
      conciergeOccasionsJson: cleanNullable(body.conciergeOccasionsJson),
      techBannerEnabled: typeof body.techBannerEnabled === "boolean" ? body.techBannerEnabled : true,
      marqueeEnabled: typeof body.marqueeEnabled === "boolean" ? body.marqueeEnabled : true,
      fitFinderEnabled: typeof body.fitFinderEnabled === "boolean" ? body.fitFinderEnabled : true,
      cmsOverrides: cleanNullable(body.cmsOverrides),
      atelierShowcaseEnabled: typeof body.atelierShowcaseEnabled === "boolean" ? body.atelierShowcaseEnabled : true,
      atelierTag: String(body.atelierTag ?? "").trim() || DEFAULT_SETTINGS.atelierTag,
      atelierTagAr: String(body.atelierTagAr ?? "").trim() || DEFAULT_SETTINGS.atelierTagAr,
      atelierTitle: String(body.atelierTitle ?? "").trim() || DEFAULT_SETTINGS.atelierTitle,
      atelierTitleAr: String(body.atelierTitleAr ?? "").trim() || DEFAULT_SETTINGS.atelierTitleAr,
      atelierDesc: String(body.atelierDesc ?? "").trim() || DEFAULT_SETTINGS.atelierDesc,
      atelierDescAr: String(body.atelierDescAr ?? "").trim() || DEFAULT_SETTINGS.atelierDescAr,
      atelierButtonText: String(body.atelierButtonText ?? "").trim() || DEFAULT_SETTINGS.atelierButtonText,
      atelierButtonTextAr: String(body.atelierButtonTextAr ?? "").trim() || DEFAULT_SETTINGS.atelierButtonTextAr,
      atelierImage: cleanNullable(body.atelierImage),
      atelierImagePosition: cleanPos(body.atelierImagePosition),
      atelierPillarsJson: cleanNullable(body.atelierPillarsJson),
    };

    const existing = await prisma.siteSettings.findFirst();
    const saved = existing
      ? await prisma.siteSettings.update({ where: { id: existing.id }, data })
      : await prisma.siteSettings.create({ data });

    return NextResponse.json(saved);
  } catch (error) {
    console.error("Admin settings PUT error:", error);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
