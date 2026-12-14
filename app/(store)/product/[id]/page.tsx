import { prisma } from "@/app/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductClientDetails from "./ProductClientDetails";
import ProductCard from "@/app/components/ProductCard";
import { getServerDictionary, getSettings } from "@/app/lib/settings";
import { getServerLocale } from "@/app/lib/locale-server";
import { pickLocalized } from "@/app/lib/i18n";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;

  const product = await prisma.product.findUnique({
    where: { id: resolvedParams.id },
    include: {
      category: true,
      images: { orderBy: { position: "asc" } },
      variants: true,
      reviews: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!product) {
    notFound();
  }

  const [settings, locale] = await Promise.all([getSettings(), getServerLocale()]);
  const t = getServerDictionary(locale, settings);

  const related = await prisma.product.findMany({
    where: { categoryId: product.categoryId, id: { not: product.id } },
    include: {
      images: { orderBy: { position: "asc" } },
      variants: { select: { stock: true, color: true, colorHex: true, size: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 4,
  });

  const productTitle = pickLocalized(locale, product.name, product.nameAr);

  return (
    <div className="container mx-auto px-4 md:px-8 py-10 md:py-14">
      <div className="text-xs md:text-sm text-gray-500 mb-8 flex flex-wrap gap-2 items-center">
        <Link href="/" className="hover:text-black">
          {t.nav.home}
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-black">
          {t.nav.shop}
        </Link>
        <span>/</span>
        <span className="text-black font-semibold">{productTitle}</span>
      </div>

      <ProductClientDetails
        product={product}
        sizeChart={settings.sizeChart}
        whatsappNumber={settings.whatsappNumber}
        fitFinderEnabled={settings.fitFinderEnabled}
        defaultHeight={settings.conciergeDefaultHeight}
        defaultWeight={settings.conciergeDefaultWeight}
      />

      {related.length > 0 && (
        <section className="mt-20 pt-12 border-t border-gray-100">
          <h2 className="text-2xl md:text-3xl font-serif mb-6">{t.product.youMayLike}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 md:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
