import { prisma } from "@/app/lib/prisma";
import { Dictionary, Locale, pickLocalized } from "@/app/lib/i18n";
import { buildDictionary } from "@/app/lib/cms";

export type PublicSettings = {
  brandName: string;
  brandNameAr: string;
  brandTagline: string;
  brandTaglineAr: string;
  whatsappNumber: string;
  facebookUrl: string | null;
  instagramUrl: string | null;
  contactEmail: string | null;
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
  heroImage: string | null;
  heroImagePosition: string;
  welcomeTitle: string;
  welcomeTitleAr: string;
  welcomeSubtitle: string;
  welcomeSubtitleAr: string;
  welcomeButtonText: string;
  welcomeButtonTextAr: string;
  welcomeImage: string | null;
  welcomeImagePosition: string;
  aboutEnabled: boolean;
  aboutTitle: string;
  aboutTitleAr: string;
  aboutContent: string;
  aboutContentAr: string;
  aboutImage: string | null;
  aboutImagePosition: string;
  sizeChart: string | null;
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
  conciergeOccasionsJson: string | null;
  techBannerEnabled: boolean;
  marqueeEnabled: boolean;
  fitFinderEnabled: boolean;
  cmsOverrides: string | null;
};

export const DEFAULT_ABOUT_EN = `Welcome to our boutique, your destination for refined, timeless women's fashion. Founded with a deep devotion to craftsmanship and silhouette, we believe every woman deserves pieces that move effortlessly with her confidence.

From sculpted tailoring and fluid silk separates to statement evening silhouettes, each collection balances contemporary elegance with enduring quality.`;

export const DEFAULT_ABOUT_AR = `أهلاً بكِ في دار الأزياء الخاصة بنا، وجهتكِ الأولى للأناقة النسائية الراقية والتصاميم الخالدة. تأسس متجرنا بشغف حقيقي بالتفاصيل الدقيقة وجودة الخامات، لنمنح كل امرأة إطلالة تعبّر عن ثقتها وتفرّدها.

ننتقي تشكيلاتنا بعناية لنجمع بين القصّات العصرية واللمسات الكلاسيكية التي تبقى متألقة في كل موسم ومناسبة.`;

export const DEFAULT_HERO_IMAGE = "/images/hero-luxury.jpg";
export const DEFAULT_WELCOME_IMAGE = "/images/welcome-atelier.jpg";
export const DEFAULT_ABOUT_IMAGE = "/images/about-atelier.jpg";

export const DEFAULT_SETTINGS: PublicSettings = {
  brandName: "La Béllé",
  brandNameAr: "لابيل",
  brandTagline: "Women's Fashion Boutique",
  brandTaglineAr: "بوتيك أزياء نسائية راقية",
  whatsappNumber: "201227840123",
  facebookUrl: null,
  instagramUrl: null,
  contactEmail: null,
  topBarText: "New Arrivals Every Day • Smart AI Size Guide",
  topBarTextAr: "إصدارات جديدة يومياً • دليل المقاسات الذكي",
  heroTag: "New Collection",
  heroTagAr: "تشكيلة الموسم",
  heroTitle: "Layered Style",
  heroTitleAr: "أناقة متفردة",
  heroSubtitle: "Effortless Elegance",
  heroSubtitleAr: "فخامة بكل بساطة",
  heroDescription: "Curated luxury silhouettes crafted for modern grace",
  heroDescriptionAr: "تصاميم راقية صُممت لتبرز أنوثتك بأسلوب عصري متفرد",
  heroButtonText: "Shop Now",
  heroButtonTextAr: "تسوقي الآن",
  heroImage: DEFAULT_HERO_IMAGE,
  heroImagePosition: "center",
  welcomeTitle: "Discover a world of elegance and beauty",
  welcomeTitleAr: "اكتشفي عالماً من الأناقة والجمال",
  welcomeSubtitle: "The Atelier Collection",
  welcomeSubtitleAr: "تشكيلة الأتيليه الراقية",
  welcomeButtonText: "Explore Now",
  welcomeButtonTextAr: "استكشفي التشكيلة",
  welcomeImage: DEFAULT_WELCOME_IMAGE,
  welcomeImagePosition: "center",
  aboutEnabled: true,
  aboutTitle: "Our Story",
  aboutTitleAr: "قصتنا",
  aboutContent: DEFAULT_ABOUT_EN,
  aboutContentAr: DEFAULT_ABOUT_AR,
  aboutImage: DEFAULT_ABOUT_IMAGE,
  aboutImagePosition: "center",
  sizeChart: null,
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
  conciergeOccasionsJson: null,
  techBannerEnabled: true,
  marqueeEnabled: true,
  fitFinderEnabled: true,
  cmsOverrides: null,
};

export function getBrandName(settings: Pick<PublicSettings, "brandName" | "brandNameAr">, locale: Locale): string {
  return pickLocalized(locale, settings.brandName, settings.brandNameAr) || "La Béllé";
}

export function getServerDictionary(locale: Locale, settings: PublicSettings): Dictionary {
  return buildDictionary(locale, settings.cmsOverrides, settings);
}

export async function getSettings(): Promise<PublicSettings> {
  try {
    const s = await prisma.siteSettings.findFirst();
    if (!s) return DEFAULT_SETTINGS;

    const aboutContent = s.aboutContent === null ? DEFAULT_ABOUT_EN : s.aboutContent;
    const aboutContentAr = s.aboutContentAr === null ? DEFAULT_ABOUT_AR : s.aboutContentAr;

    return {
      brandName: s.brandName || DEFAULT_SETTINGS.brandName,
      brandNameAr: s.brandNameAr || DEFAULT_SETTINGS.brandNameAr,
      brandTagline: s.brandTagline || DEFAULT_SETTINGS.brandTagline,
      brandTaglineAr: s.brandTaglineAr || DEFAULT_SETTINGS.brandTaglineAr,
      whatsappNumber: s.whatsappNumber,
      facebookUrl: s.facebookUrl,
      instagramUrl: s.instagramUrl,
      contactEmail: s.contactEmail,
      topBarText: s.topBarText,
      topBarTextAr: s.topBarTextAr,
      heroTag: s.heroTag,
      heroTagAr: s.heroTagAr,
      heroTitle: s.heroTitle,
      heroTitleAr: s.heroTitleAr,
      heroSubtitle: s.heroSubtitle,
      heroSubtitleAr: s.heroSubtitleAr,
      heroDescription: s.heroDescription,
      heroDescriptionAr: s.heroDescriptionAr,
      heroButtonText: s.heroButtonText,
      heroButtonTextAr: s.heroButtonTextAr,
      heroImage: s.heroImage || DEFAULT_HERO_IMAGE,
      heroImagePosition: s.heroImagePosition || "center",
      welcomeTitle: s.welcomeTitle,
      welcomeTitleAr: s.welcomeTitleAr,
      welcomeSubtitle: s.welcomeSubtitle,
      welcomeSubtitleAr: s.welcomeSubtitleAr,
      welcomeButtonText: s.welcomeButtonText,
      welcomeButtonTextAr: s.welcomeButtonTextAr,
      welcomeImage: s.welcomeImage || DEFAULT_WELCOME_IMAGE,
      welcomeImagePosition: s.welcomeImagePosition || "center",
      aboutEnabled: s.aboutEnabled,
      aboutTitle: s.aboutTitle,
      aboutTitleAr: s.aboutTitleAr,
      aboutContent,
      aboutContentAr,
      aboutImage: s.aboutImage === null ? DEFAULT_ABOUT_IMAGE : s.aboutImage || null,
      aboutImagePosition: s.aboutImagePosition || "center",
      sizeChart: s.sizeChart,
      conciergeEnabled: s.conciergeEnabled,
      conciergeTitle: s.conciergeTitle || DEFAULT_SETTINGS.conciergeTitle,
      conciergeTitleAr: s.conciergeTitleAr || DEFAULT_SETTINGS.conciergeTitleAr,
      conciergeSubtitle: s.conciergeSubtitle || DEFAULT_SETTINGS.conciergeSubtitle,
      conciergeSubtitleAr: s.conciergeSubtitleAr || DEFAULT_SETTINGS.conciergeSubtitleAr,
      conciergeButtonLabel: s.conciergeButtonLabel || DEFAULT_SETTINGS.conciergeButtonLabel,
      conciergeButtonLabelAr: s.conciergeButtonLabelAr || DEFAULT_SETTINGS.conciergeButtonLabelAr,
      conciergeDefaultHeight: s.conciergeDefaultHeight || 165,
      conciergeDefaultWeight: s.conciergeDefaultWeight || 60,
      conciergeMaxResults: s.conciergeMaxResults || 4,
      conciergeFeaturedBoost: s.conciergeFeaturedBoost ?? 15,
      conciergeOccasionsJson: s.conciergeOccasionsJson,
      techBannerEnabled: s.techBannerEnabled,
      marqueeEnabled: s.marqueeEnabled,
      fitFinderEnabled: s.fitFinderEnabled,
      cmsOverrides: s.cmsOverrides,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}
