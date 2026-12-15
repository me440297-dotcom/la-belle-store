import TopBar from "../components/TopBar";
import Hero from "../components/Hero";
import AtelierRunwayShowcase from "../components/AtelierRunwayShowcase";
import LuxuryTechBanner from "../components/LuxuryTechBanner";
import ShopTheLook, { LookbookCategory } from "../components/ShopTheLook";
import Link from "next/link";
import { prisma } from "@/app/lib/prisma";
import ProductCard from "../components/ProductCard";
import SmartImage from "../components/SmartImage";
import { getServerLocale } from "@/app/lib/locale-server";
import { pickLocalized } from "@/app/lib/i18n";
import { getServerDictionary, getSettings } from "@/app/lib/settings";

const DEFAULT_CATEGORIES = [
  {
    id: "dresses",
    titleEn: "Dresses",
    titleAr: "فساتين",
    descEn: "Flowing evening gowns and sculpted silhouettes for unforgettable moments.",
    descAr: "فساتين سهرة انسيابية وقصّات راقية لإطلالات لا تُنسى.",
    image: "/images/cat-dresses.jpg",
    imagePosition: "top",
  },
  {
    id: "tops",
    titleEn: "Tops & Blouses",
    titleAr: "بلوزات وتوب",
    descEn: "Mulberry silk drapes and refined tailoring for effortless sophistication.",
    descAr: "بلوزات حريرية وتصاميم ناعمة تجمع بين البساطة والفخامة.",
    image: "/images/cat-tops.jpg",
    imagePosition: "top",
  },
  {
    id: "coats",
    titleEn: "Coats & Blazers",
    titleAr: "معاطف وبليزرات",
    descEn: "Structured wool coats and architectural blazers tailored for modern poise.",
    descAr: "معاطف صوف وبليزرات مصممة بخطوط دقيقة لإطلالة واثقة.",
    image: "/images/cat-coats.jpg",
    imagePosition: "top",
  },
  {
    id: "skirts",
    titleEn: "Skirts & Tailored Pants",
    titleAr: "جيبات وبنطلونات",
    descEn: "Pleated satin midis and fluid wide-leg trousers crafted for graceful movement.",
    descAr: "جيبات بليسيه وبنطلونات واسعة من أرقى الأقمشة لحركة مريحة وأنيقة.",
    image: "/images/cat-skirts.jpg",
    imagePosition: "center",
  },
];

export default async function Home() {
  const [locale, settings] = await Promise.all([getServerLocale(), getSettings()]);
  const t = getServerDictionary(locale, settings);
  const isRtl = locale === "ar";

  const latest = await prisma.product
    .findMany({
      include: {
        category: { select: { name: true, nameAr: true } },
        images: { orderBy: { position: "asc" } },
        variants: { select: { stock: true, color: true, colorHex: true, size: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    })
    .catch(() => []);

  const dbCategories = await prisma.category
    .findMany({
      orderBy: { createdAt: "asc" },
      include: {
        _count: { select: { products: true } },
        products: {
          orderBy: { createdAt: "desc" },
          take: 1,
          include: {
            images: { orderBy: { position: "asc" } },
            variants: { select: { color: true, size: true, stock: true } },
          },
        },
      },
    })
    .catch(() => []);

  const lookbookCategories: LookbookCategory[] = dbCategories.map((c) => ({
    id: c.id,
    name: c.name,
    nameAr: c.nameAr,
    description: c.description,
    descriptionAr: c.descriptionAr,
    image: c.image,
    imagePosition: c.imagePosition,
    productCount: c._count.products,
    featuredProduct: c.products[0] ?? null,
  }));

  const cards = dbCategories.length
    ? dbCategories.map((c, idx) => {
        const fallback =
          DEFAULT_CATEGORIES.find((d) => c.name.toLowerCase().includes(d.id)) ??
          DEFAULT_CATEGORIES[idx % DEFAULT_CATEGORIES.length];
        return {
          id: c.id,
          queryName: c.name,
          title: pickLocalized(locale, c.name, c.nameAr),
          description: pickLocalized(
            locale,
            c.description ?? fallback.descEn,
            c.descriptionAr ?? (c.description ? null : fallback.descAr)
          ),
          image: c.image || fallback.image,
          imagePosition: c.imagePosition || fallback.imagePosition,
        };
      })
    : DEFAULT_CATEGORIES.map((c) => ({
        id: c.id,
        queryName: c.titleEn,
        title: pickLocalized(locale, c.titleEn, c.titleAr),
        description: pickLocalized(locale, c.descEn, c.descAr),
        image: c.image,
        imagePosition: c.imagePosition,
      }));

  return (
    <>
      <TopBar />
      <Hero />
      <LuxuryTechBanner products={latest} />
      <ShopTheLook categories={lookbookCategories} />

      {latest.length > 0 && (
        <section className="container mx-auto px-4 md:px-8 pt-14">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif">{t.home.newArrivals}</h2>
              <p className="text-sm text-gray-500 mt-1">{t.home.curatedSubtitle}</p>
            </div>
            <Link
              href="/shop"
              className="text-xs font-bold uppercase tracking-widest border-b border-black pb-1 hover:text-gray-600 transition"
            >
              {t.home.viewAll}
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-6">
            {latest.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-8">
        <AtelierRunwayShowcase settings={settings} />
      </div>

      <section className="container mx-auto px-4 md:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl md:text-4xl font-serif mb-2">{t.home.collectionsHeading}</h2>
          <p className="text-sm text-gray-500">{t.home.collectionsSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {cards.map((category, idx) => (
            <div
              key={category.id}
              className={`bg-brand-beige-light rounded-xl overflow-hidden flex flex-col ${
                idx % 2 === 1 ? "md:flex-row-reverse" : "md:flex-row"
              } items-stretch group border border-brand-beige-dark/60`}
            >
              <div className="p-8 md:p-14 md:w-1/2 flex flex-col justify-center">
                <h3 className="text-3xl md:text-4xl font-serif mb-3 text-brand-black">
                  {category.title}
                </h3>
                {category.description && (
                  <p className="text-gray-600 mb-7 text-sm md:text-base leading-relaxed">
                    {category.description}
                  </p>
                )}
                <Link
                  href={`/shop?category=${encodeURIComponent(category.queryName)}`}
                  className="bg-brand-black text-brand-white px-7 py-3 text-xs font-bold uppercase tracking-[0.2em] hover:bg-gray-800 transition w-fit inline-flex items-center gap-2 rounded-sm"
                >
                  <span>{t.home.shopNow}</span>
                  <span>{isRtl ? "←" : "→"}</span>
                </Link>
              </div>
              <div className="md:w-1/2 h-64 md:h-80 w-full overflow-hidden relative">
                <SmartImage
                  src={category.image}
                  alt={category.title}
                  focalPoint={category.imagePosition}
                  fitMode="cover"
                  fallbackSrc="/images/cat-dresses.jpg"
                  containerClassName="w-full h-full"
                  className="group-hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
