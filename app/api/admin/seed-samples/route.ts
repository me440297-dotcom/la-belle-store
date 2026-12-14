import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { adminGuard } from "@/app/lib/admin";

const SAMPLES = [
  {
    name: "Champagne Satin Evening Gown",
    nameAr: "فستان سهرة ستان شامبين",
    description: "Flowing floor-length satin silhouette designed for effortless movement and timeless evening elegance.",
    descriptionAr: "فستان سهرة طويل من الستان الفاخر بقصة انسيابية تمنحك إطلالة ساحرة في المناسبات.",
    material: "100% Silk-touch Satin • Dry clean only",
    materialAr: "١٠٠٪ ستان حريري فاخر • تنظيف جاف",
    fitType: "REGULAR",
    featured: true,
    price: 2850,
    oldPrice: 3400,
    categoryName: "Dresses",
    categoryNameAr: "فساتين",
    categoryDesc: "Flowing evening gowns and sculpted silhouettes.",
    categoryDescAr: "فساتين سهرة انسيابية وقصات راقية.",
    categoryImage: "/images/cat-dresses.jpg",
    image: "/images/cat-dresses.jpg",
    colors: [
      { name: "Champagne", hex: "#E8D5B7" },
      { name: "Black", hex: "#111111" },
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
  },
  {
    name: "Parisian Ivory Silk Blouse",
    nameAr: "بلوزة حرير أوف وايت باريسية",
    description: "Draped ivory silk blouse tailored with delicate cuffs for sophisticated day-to-night styling.",
    descriptionAr: "بلوزة حريرية راقية بلون أوف وايت مصممة بعناية لتناسب إطلالات العمل والمساء.",
    material: "100% Mulberry Silk",
    materialAr: "١٠٠٪ حرير طبيعي",
    fitType: "RELAXED",
    featured: true,
    price: 1450,
    oldPrice: null,
    categoryName: "Tops & Blouses",
    categoryNameAr: "بلوزات وتوب",
    categoryDesc: "Mulberry silk drapes and refined tailoring.",
    categoryDescAr: "بلوزات حريرية وتصاميم ناعمة.",
    categoryImage: "/images/cat-tops.jpg",
    image: "/images/cat-tops.jpg",
    colors: [
      { name: "Ivory", hex: "#FAF6EE" },
      { name: "Rose", hex: "#E8B4B8" },
    ],
    sizes: ["S", "M", "L", "XL"],
  },
  {
    name: "Tailored Camel & Obsidian Wool Coat",
    nameAr: "معطف صوف كلاسيك كاميل وأسود",
    description: "Architectural double-faced wool coat with structured lapels for crisp winter poise.",
    descriptionAr: "معطف صوف فاخر بقصة معمارية دقيقة يمنحك دفئاً وأناقة كلاسيكية.",
    material: "85% Virgin Wool, 15% Cashmere",
    materialAr: "٨٥٪ صوف طبيعي، ١٥٪ كشمير",
    fitType: "REGULAR",
    featured: true,
    price: 3900,
    oldPrice: 4600,
    categoryName: "Coats & Blazers",
    categoryNameAr: "معاطف وبليزرات",
    categoryDesc: "Structured wool coats and architectural blazers.",
    categoryDescAr: "معاطف صوف وبليزرات مصممة بدقة.",
    categoryImage: "/images/cat-coats.jpg",
    image: "/images/cat-coats.jpg",
    colors: [
      { name: "Camel", hex: "#C19A6B" },
      { name: "Black", hex: "#111111" },
    ],
    sizes: ["S", "M", "L", "XL"],
  },
  {
    name: "Pleated Satin Midi Skirt",
    nameAr: "جيبة ميدي بليسيه ستان",
    description: "High-waisted sunray pleated midi skirt in luminous champagne tone.",
    descriptionAr: "جيبة ميدي بليسيه عالية الخصر بلون شامبين أنيق تناسب الإطلالات اليومية والمناسبات.",
    material: "Premium Pleated Satin",
    materialAr: "ستان بليسيه فاخر",
    fitType: "REGULAR",
    featured: false,
    price: 1350,
    oldPrice: null,
    categoryName: "Skirts & Tailored Pants",
    categoryNameAr: "جيبات وبنطلونات",
    categoryDesc: "Pleated satin midis and fluid wide-leg trousers.",
    categoryDescAr: "جيبات بليسيه وبنطلونات واسعة.",
    categoryImage: "/images/cat-skirts.jpg",
    image: "/images/cat-skirts.jpg",
    colors: [
      { name: "Champagne", hex: "#E8D5B7" },
      { name: "Beige", hex: "#E5D7C6" },
    ],
    sizes: ["XS", "S", "M", "L"],
  },
];

export async function POST() {
  const denied = await adminGuard();
  if (denied) return denied;

  try {
    let created = 0;

    for (const s of SAMPLES) {
      let cat = await prisma.category.findFirst({ where: { name: s.categoryName } });
      if (!cat) {
        cat = await prisma.category.create({
          data: {
            name: s.categoryName,
            nameAr: s.categoryNameAr,
            description: s.categoryDesc,
            descriptionAr: s.categoryDescAr,
            image: s.categoryImage,
            imagePosition: "top",
          },
        });
      }

      const exists = await prisma.product.findFirst({ where: { name: s.name } });
      if (exists) continue;

      await prisma.product.create({
        data: {
          name: s.name,
          nameAr: s.nameAr,
          description: s.description,
          descriptionAr: s.descriptionAr,
          material: s.material,
          materialAr: s.materialAr,
          fitType: s.fitType,
          featured: s.featured,
          price: s.price,
          oldPrice: s.oldPrice,
          categoryId: cat.id,
          images: {
            create: [{ url: s.image, color: null, position: 0, focalPoint: "top", fitMode: "cover" }],
          },
          variants: {
            create: s.colors.flatMap((c) =>
              s.sizes.map((size) => ({
                color: c.name,
                colorHex: c.hex,
                size,
                stock: 10,
              }))
            ),
          },
        },
      });
      created += 1;
    }

    return NextResponse.json({ created });
  } catch (error) {
    console.error("Seed samples error:", error);
    return NextResponse.json({ error: "Failed to import sample products" }, { status: 500 });
  }
}
