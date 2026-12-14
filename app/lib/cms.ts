import { Dictionary, Locale, translations } from "@/app/lib/i18n";

export type CmsTextMap = Record<string, string>;

export interface CmsOverridesPayload {
  en?: CmsTextMap;
  ar?: CmsTextMap;
}

export interface OccasionRule {
  keywords: string[];
}

export interface ConciergeOccasionsConfig {
  evening: string[];
  work: string[];
  casual: string[];
}

export const DEFAULT_CONCIERGE_OCCASIONS: ConciergeOccasionsConfig = {
  evening: ["dress", "gown", "silk", "satin", "evening", "cocktail", "فستان", "سهرة", "حرير"],
  work: ["blazer", "coat", "jacket", "trouser", "pant", "shirt", "blouse", "بليزر", "معطف", "قميص", "بنطلون"],
  casual: ["top", "skirt", "denim", "jean", "knit", "cotton", "توب", "جيبة", "جينز", "كاجوال"],
};

export function parseOccasionsConfig(raw?: string | null): ConciergeOccasionsConfig {
  if (!raw || !raw.trim()) return DEFAULT_CONCIERGE_OCCASIONS;
  try {
    const parsed = JSON.parse(raw) as Partial<ConciergeOccasionsConfig>;
    return {
      evening: Array.isArray(parsed.evening) && parsed.evening.length ? parsed.evening : DEFAULT_CONCIERGE_OCCASIONS.evening,
      work: Array.isArray(parsed.work) && parsed.work.length ? parsed.work : DEFAULT_CONCIERGE_OCCASIONS.work,
      casual: Array.isArray(parsed.casual) && parsed.casual.length ? parsed.casual : DEFAULT_CONCIERGE_OCCASIONS.casual,
    };
  } catch {
    return DEFAULT_CONCIERGE_OCCASIONS;
  }
}

export function parseCmsOverrides(raw?: string | null): CmsOverridesPayload {
  if (!raw || !raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw) as CmsOverridesPayload;
    return {
      en: parsed.en && typeof parsed.en === "object" ? parsed.en : {},
      ar: parsed.ar && typeof parsed.ar === "object" ? parsed.ar : {},
    };
  } catch {
    return {};
  }
}

export interface CmsFieldDef {
  key: string;
  section: string;
  label: string;
  isList?: boolean;
}

/** Registry of all customizable storefront texts exposed in Admin CMS Editor. */
export const CMS_FIELD_REGISTRY: CmsFieldDef[] = [
  // Navigation
  { key: "nav.home", section: "Navigation", label: "Home Link" },
  { key: "nav.shop", section: "Navigation", label: "Shop Link" },
  { key: "nav.about", section: "Navigation", label: "About Link" },
  { key: "nav.track", section: "Navigation", label: "Track Order Link" },
  { key: "nav.search", section: "Navigation", label: "Search Label" },
  { key: "nav.wishlist", section: "Navigation", label: "Wishlist Label" },
  { key: "nav.login", section: "Navigation", label: "Sign In Label" },

  // Homepage Sections
  { key: "home.newArrivals", section: "Homepage", label: "New Arrivals Heading" },
  { key: "home.curatedSubtitle", section: "Homepage", label: "New Arrivals Subtitle" },
  { key: "home.viewAll", section: "Homepage", label: "View All Link" },
  { key: "home.collectionsHeading", section: "Homepage", label: "Collections Heading" },
  { key: "home.collectionsSubtitle", section: "Homepage", label: "Collections Subtitle" },
  { key: "home.shopNow", section: "Homepage", label: "Category Button Text" },
  { key: "home.featured", section: "Homepage", label: "Featured Badge Label" },
  { key: "home.marquee", section: "Homepage", label: "Moving Ticker Items (comma separated)", isList: true },
  { key: "home.techBannerTag", section: "Fashion-Tech Banner", label: "Tech Banner Tag" },
  { key: "home.techBannerTitle", section: "Fashion-Tech Banner", label: "Tech Banner Title" },
  { key: "home.techBannerBody", section: "Fashion-Tech Banner", label: "Tech Banner Description" },
  { key: "home.techTryConcierge", section: "Fashion-Tech Banner", label: "Tech Banner Primary Button" },
  { key: "home.techExploreShop", section: "Fashion-Tech Banner", label: "Tech Banner Secondary Button" },
  { key: "home.lookbookTag", section: "Dressing Room", label: "Dressing Room Tag" },
  { key: "home.lookbookTitle", section: "Dressing Room", label: "Dressing Room Title" },
  { key: "home.lookbookSubtitle", section: "Dressing Room", label: "Dressing Room Subtitle" },

  // Product Page & Fit Finder
  { key: "product.addToBag", section: "Product Page", label: "Add to Basket Button" },
  { key: "product.quickView", section: "Product Page", label: "Quick View Button" },
  { key: "product.soldOut", section: "Product Page", label: "Sold Out Badge" },
  { key: "product.findMySize", section: "Product Page", label: "Smart Fit Finder Button/Title" },
  { key: "product.sizeGuide", section: "Product Page", label: "Size Guide Button" },
  { key: "product.askWhatsapp", section: "Product Page", label: "Ask Stylist on WhatsApp" },
  { key: "product.reviews", section: "Product Page", label: "Customer Reviews Heading" },
  { key: "product.noReviews", section: "Product Page", label: "No Reviews Text" },
  { key: "product.writeReview", section: "Product Page", label: "Write a Review Button" },
  { key: "product.youMayLike", section: "Product Page", label: "Related Products Heading" },

  // Shop & Search & Wishlist
  { key: "shop.title", section: "Shop & Search", label: "Shop Page Title" },
  { key: "shop.subtitle", section: "Shop & Search", label: "Shop Page Subtitle" },
  { key: "shop.categories", section: "Shop & Search", label: "Categories Filter Title" },
  { key: "shop.sortBy", section: "Shop & Search", label: "Sort By Title" },
  { key: "search.placeholder", section: "Shop & Search", label: "Search Placeholder" },
  { key: "wishlist.title", section: "Shop & Search", label: "Wishlist Title" },
  { key: "wishlist.empty", section: "Shop & Search", label: "Wishlist Empty Text" },

  // Cart & Track
  { key: "cart.pageTitle", section: "Cart & Tracking", label: "Cart Page Title" },
  { key: "cart.emptyTitle", section: "Cart & Tracking", label: "Empty Cart Title" },
  { key: "cart.orderSummary", section: "Cart & Tracking", label: "Order Summary Heading" },
  { key: "cart.shippingNote", section: "Cart & Tracking", label: "Shipping Note" },
  { key: "cart.placeOrder", section: "Cart & Tracking", label: "Place Order Button" },
  { key: "cart.thankYou", section: "Cart & Tracking", label: "Order Confirmation Heading" },
  { key: "cart.orderSaved", section: "Cart & Tracking", label: "Order Confirmation Subtitle" },
  { key: "cart.sendWhatsapp", section: "Cart & Tracking", label: "Send on WhatsApp Button" },
  { key: "track.title", section: "Cart & Tracking", label: "Track Order Heading" },
  { key: "track.subtitle", section: "Cart & Tracking", label: "Track Order Subtitle" },

  // AI Stylist Internal Labels
  { key: "concierge.occasion", section: "AI Stylist", label: "Occasion Field Label" },
  { key: "concierge.occasions.all", section: "AI Stylist", label: "Occasion: All" },
  { key: "concierge.occasions.evening", section: "AI Stylist", label: "Occasion: Evening" },
  { key: "concierge.occasions.work", section: "AI Stylist", label: "Occasion: Work" },
  { key: "concierge.occasions.casual", section: "AI Stylist", label: "Occasion: Casual" },
  { key: "concierge.height", section: "AI Stylist", label: "Height Label" },
  { key: "concierge.weight", section: "AI Stylist", label: "Weight Label" },
  { key: "concierge.budget", section: "AI Stylist", label: "Budget Label" },
  { key: "concierge.yourSize", section: "AI Stylist", label: "Calculated Size Label" },
  { key: "concierge.matches", section: "AI Stylist", label: "Recommendations Heading" },
  { key: "concierge.openProduct", section: "AI Stylist", label: "Open Product Link" },

  // Footer
  { key: "footer.shopTitle", section: "Footer", label: "Footer Shop Column Title" },
  { key: "footer.serviceTitle", section: "Footer", label: "Footer Service Column Title" },
  { key: "footer.followTitle", section: "Footer", label: "Footer Follow Column Title" },
  { key: "footer.contactWa", section: "Footer", label: "Footer WhatsApp Link Text" },
  { key: "footer.rights", section: "Footer", label: "Copyright Suffix" },
  { key: "footer.craftedBy", section: "Footer", label: "Developer Credit Line" },
];

export function getDefaultCmsValue(locale: Locale, dotKey: string): string {
  const parts = dotKey.split(".");
  let cur: unknown = translations[locale];
  for (const p of parts) {
    if (cur && typeof cur === "object" && p in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[p];
    } else {
      return "";
    }
  }
  if (Array.isArray(cur)) return cur.join(", ");
  return typeof cur === "string" ? cur : "";
}

function cloneDict(obj: unknown): Record<string, unknown> {
  return JSON.parse(JSON.stringify(obj)) as Record<string, unknown>;
}

function setNested(target: Record<string, unknown>, dotKey: string, value: unknown) {
  const parts = dotKey.split(".");
  let cur = target;
  for (let i = 0; i < parts.length - 1; i++) {
    const k = parts[i];
    if (!cur[k] || typeof cur[k] !== "object") cur[k] = {};
    cur = cur[k] as Record<string, unknown>;
  }
  cur[parts[parts.length - 1]] = value;
}

/** Merges base dictionary with admin CMS overrides + AI Stylist fields. */
export function buildDictionary(
  locale: Locale,
  cmsRaw?: string | null,
  conciergeFields?: {
    conciergeTitle?: string;
    conciergeTitleAr?: string;
    conciergeSubtitle?: string;
    conciergeSubtitleAr?: string;
    conciergeButtonLabel?: string;
    conciergeButtonLabelAr?: string;
  }
): Dictionary {
  const base = cloneDict(translations[locale]);
  const overrides = parseCmsOverrides(cmsRaw);
  const map = locale === "ar" ? overrides.ar : overrides.en;

  if (map) {
    for (const [dotKey, rawVal] of Object.entries(map)) {
      if (typeof rawVal !== "string") continue;
      const trimmed = rawVal.trim();
      if (!trimmed) continue;

      if (dotKey === "home.marquee") {
        const items = trimmed
          .split(/[,،\n]/)
          .map((x) => x.trim())
          .filter(Boolean);
        if (items.length > 0) setNested(base, dotKey, items);
      } else {
        setNested(base, dotKey, trimmed);
      }
    }
  }

  if (conciergeFields) {
    const title = locale === "ar" ? conciergeFields.conciergeTitleAr : conciergeFields.conciergeTitle;
    const sub = locale === "ar" ? conciergeFields.conciergeSubtitleAr : conciergeFields.conciergeSubtitle;
    const btn = locale === "ar" ? conciergeFields.conciergeButtonLabelAr : conciergeFields.conciergeButtonLabel;
    if (title?.trim()) setNested(base, "concierge.title", title.trim());
    if (sub?.trim()) setNested(base, "concierge.subtitle", sub.trim());
    if (btn?.trim()) setNested(base, "nav.concierge", btn.trim());
  }

  return base as Dictionary;
}
