import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { adminGuard } from "@/app/lib/admin";
import { resolveColorHex } from "@/app/lib/i18n";

const cleanList = (v: unknown): string[] =>
  Array.from(
    new Set(
      (Array.isArray(v) ? v : [])
        .map((x) => String(x).trim())
        .filter(Boolean)
    )
  );

const cleanNullable = (v: unknown): string | null => {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
};

type ImgIn = { url: string; color: string | null; focalPoint: string; fitMode: string };

function parseImages(body: Record<string, unknown>): ImgIn[] {
  const raw: unknown[] = Array.isArray(body.images)
    ? body.images
    : body.imageUrl
    ? [{ url: body.imageUrl }]
    : [];

  return raw
    .map((item) => {
      const i = (item ?? {}) as Record<string, unknown>;
      const focal = String(i.focalPoint ?? "top");
      const fit = String(i.fitMode ?? "cover");
      return {
        url: String(i.url ?? "").trim(),
        color: i.color ? String(i.color).trim() : null,
        focalPoint: focal === "center" || focal === "bottom" || focal === "top" ? focal : "top",
        fitMode: fit === "contain" ? "contain" : "cover",
      };
    })
    .filter((i) => i.url);
}

type VariantIn = { color: string; colorHex: string; size: string; stock: number };

function parseVariants(body: Record<string, unknown>): VariantIn[] {
  if (Array.isArray(body.variants) && body.variants.length > 0) {
    const map = new Map<string, VariantIn>();
    for (const raw of body.variants) {
      const v = (raw ?? {}) as Record<string, unknown>;
      const color = String(v.color ?? "").trim();
      const size = String(v.size ?? "").trim();
      if (!color || !size) continue;
      const stockNum = Math.max(0, Math.floor(Number(v.stock ?? 0) || 0));
      const colorHex = resolveColorHex(color, typeof v.colorHex === "string" ? v.colorHex : null);
      map.set(`${color}|${size}`, { color, colorHex, size, stock: stockNum });
    }
    return Array.from(map.values());
  }

  const sizes = cleanList(body.sizes);
  const colors = cleanList(body.colors);
  const defaultStock = Number.isFinite(Number(body.stock)) ? Math.max(0, Math.floor(Number(body.stock))) : 10;
  const colorHexMap = (body.colorHexMap ?? {}) as Record<string, string>;

  return colors.flatMap((color) =>
    sizes.map((size) => ({
      color,
      colorHex: resolveColorHex(color, colorHexMap[color]),
      size,
      stock: defaultStock,
    }))
  );
}

function parseOldPrice(body: Record<string, unknown>, price: number): number | null {
  const n = Number(body.oldPrice);
  return body.oldPrice != null && body.oldPrice !== "" && Number.isFinite(n) && n > price ? n : null;
}

function parseFitType(v: unknown): string {
  const s = String(v ?? "REGULAR").toUpperCase();
  return s === "SLIM" || s === "RELAXED" ? s : "REGULAR";
}

async function getOrCreateCategory(name: string, nameAr?: string | null) {
  const found = await prisma.category.findFirst({ where: { name } });
  if (found) return found;
  return prisma.category.create({ data: { name, nameAr: nameAr || null } });
}

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;

  try {
    const products = await prisma.product.findMany({
      include: { category: true, images: { orderBy: { position: "asc" } }, variants: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(products);
  } catch (error) {
    console.error("Admin products GET error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const denied = await adminGuard();
  if (denied) return denied;

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const name = String(body.name ?? "").trim();
    const price = Number(body.price);
    const categoryName = String(body.categoryName ?? "").trim();
    const images = parseImages(body);
    const variants = parseVariants(body);

    if (!name || !(price >= 0) || !categoryName || images.length === 0 || variants.length === 0) {
      return NextResponse.json(
        { error: "Name, price, category, at least one image, and one size/color variant are required" },
        { status: 400 }
      );
    }

    const category = await getOrCreateCategory(categoryName, cleanNullable(body.categoryNameAr));

    const product = await prisma.product.create({
      data: {
        name,
        nameAr: cleanNullable(body.nameAr),
        description: cleanNullable(body.description),
        descriptionAr: cleanNullable(body.descriptionAr),
        material: cleanNullable(body.material),
        materialAr: cleanNullable(body.materialAr),
        fitType: parseFitType(body.fitType),
        featured: Boolean(body.featured),
        price,
        oldPrice: parseOldPrice(body, price),
        categoryId: category.id,
        images: { create: images.map((img, position) => ({ ...img, position })) },
        variants: { create: variants },
      },
      include: { category: true, images: { orderBy: { position: "asc" } }, variants: true },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Admin products POST error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const denied = await adminGuard();
  if (denied) return denied;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (id) {
      await prisma.product.delete({ where: { id } });
      return NextResponse.json({ message: "Product deleted" });
    }

    const body = await req.json().catch(() => ({}));
    const ids = Array.isArray(body?.ids) ? body.ids.map((x: unknown) => String(x)).filter(Boolean) : [];
    if (ids.length === 0) {
      return NextResponse.json({ error: "Product ID(s) required" }, { status: 400 });
    }

    await prisma.product.deleteMany({ where: { id: { in: ids } } });
    return NextResponse.json({ message: "Products deleted", count: ids.length });
  } catch (error) {
    console.error("Admin products DELETE error:", error);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const denied = await adminGuard();
  if (denied) return denied;

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const id = String(body.id ?? "");
    const name = String(body.name ?? "").trim();
    const price = Number(body.price);
    const images = parseImages(body);
    const variants = parseVariants(body);

    if (!id) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
    }
    if (!name || !(price >= 0) || images.length === 0) {
      return NextResponse.json({ error: "Name, price and at least one image are required" }, { status: 400 });
    }

    const categoryName = body.categoryName ? String(body.categoryName).trim() : "";
    const category = categoryName
      ? await getOrCreateCategory(categoryName, cleanNullable(body.categoryNameAr))
      : null;

    const product = await prisma.$transaction(async (tx) => {
      if (variants.length > 0) {
        const existing = await tx.variant.findMany({ where: { productId: id } });
        const wantedMap = new Map(variants.map((v) => [`${v.color}|${v.size}`, v]));

        const toDelete = existing.filter((v) => !wantedMap.has(`${v.color}|${v.size}`));
        if (toDelete.length) {
          await tx.variant.deleteMany({ where: { id: { in: toDelete.map((v) => v.id) } } });
        }

        const existingMap = new Map(existing.map((v) => [`${v.color}|${v.size}`, v]));

        // Update existing variant stock & colorHex if explicit variants array was provided
        if (Array.isArray(body.variants)) {
          for (const v of variants) {
            const found = existingMap.get(`${v.color}|${v.size}`);
            if (found) {
              await tx.variant.update({
                where: { id: found.id },
                data: { stock: v.stock, colorHex: v.colorHex },
              });
            }
          }
        }

        const toCreate = variants
          .filter((v) => !existingMap.has(`${v.color}|${v.size}`))
          .map((v) => ({ productId: id, ...v }));
        if (toCreate.length) {
          await tx.variant.createMany({ data: toCreate });
        }
      }

      return tx.product.update({
        where: { id },
        data: {
          name,
          nameAr: cleanNullable(body.nameAr),
          description: cleanNullable(body.description),
          descriptionAr: cleanNullable(body.descriptionAr),
          material: cleanNullable(body.material),
          materialAr: cleanNullable(body.materialAr),
          ...(body.fitType !== undefined ? { fitType: parseFitType(body.fitType) } : {}),
          ...(typeof body.featured === "boolean" ? { featured: body.featured } : {}),
          price,
          oldPrice: parseOldPrice(body, price),
          ...(category ? { categoryId: category.id } : {}),
          images: {
            deleteMany: {},
            create: images.map((img, position) => ({ ...img, position })),
          },
        },
        include: { category: true, images: { orderBy: { position: "asc" } }, variants: true },
      });
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error("Admin products PUT error:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const denied = await adminGuard();
  if (denied) return denied;

  try {
    const body = await req.json();

    // Toggle featured status on a product
    if (body.productId && typeof body.featured === "boolean") {
      const updated = await prisma.product.update({
        where: { id: String(body.productId) },
        data: { featured: body.featured },
      });
      return NextResponse.json(updated);
    }

    // Update individual variant stock
    const variantId = body.variantId;
    const n = Math.floor(Number(body.stock));
    if (!variantId || !(n >= 0)) {
      return NextResponse.json({ error: "Invalid variant or stock" }, { status: 400 });
    }
    const variant = await prisma.variant.update({
      where: { id: String(variantId) },
      data: { stock: n },
    });
    return NextResponse.json(variant);
  } catch (error) {
    console.error("Admin products PATCH error:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}
