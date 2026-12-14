import { NextResponse } from "next/server";
import { prisma } from "@/app/lib/prisma";
import { adminGuard } from "@/app/lib/admin";

const clean = (v: unknown) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
};

const cleanPos = (v: unknown) => {
  const s = String(v ?? "center").trim();
  return s === "top" || s === "bottom" || s === "center" ? s : "center";
};

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;

  try {
    const categories = await prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: "asc" },
    });
    return NextResponse.json(categories);
  } catch (error) {
    console.error("Admin categories GET error:", error);
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const denied = await adminGuard();
  if (denied) return denied;

  try {
    const body = await req.json();
    const rawEn = String(body.name ?? "").trim();
    const rawAr = String(body.nameAr ?? "").trim();
    const name = rawEn || rawAr;

    if (!name) {
      return NextResponse.json(
        { error: "Please enter a category name (English or Arabic)" },
        { status: 400 }
      );
    }

    const exists = await prisma.category.findFirst({
      where: { name: { equals: name, mode: "insensitive" } },
    });
    if (exists) {
      return NextResponse.json({ error: "Category already exists" }, { status: 409 });
    }

    const category = await prisma.category.create({
      data: {
        name,
        nameAr: rawAr || null,
        description: clean(body.description),
        descriptionAr: clean(body.descriptionAr),
        image: clean(body.image),
        imagePosition: cleanPos(body.imagePosition),
      },
    });
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error("Admin categories POST error:", error);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const denied = await adminGuard();
  if (denied) return denied;

  try {
    const body = await req.json();
    const id = String(body.id ?? "");
    const rawEn = String(body.name ?? "").trim();
    const rawAr = String(body.nameAr ?? "").trim();
    const name = rawEn || rawAr;

    if (!id || !name) {
      return NextResponse.json({ error: "ID and category name are required" }, { status: 400 });
    }

    const clash = await prisma.category.findFirst({
      where: { name: { equals: name, mode: "insensitive" }, NOT: { id } },
    });
    if (clash) {
      return NextResponse.json({ error: "Another category already has this name" }, { status: 409 });
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        name,
        ...("nameAr" in body ? { nameAr: clean(body.nameAr) } : {}),
        ...("description" in body ? { description: clean(body.description) } : {}),
        ...("descriptionAr" in body ? { descriptionAr: clean(body.descriptionAr) } : {}),
        ...("image" in body ? { image: clean(body.image) } : {}),
        ...("imagePosition" in body ? { imagePosition: cleanPos(body.imagePosition) } : {}),
      },
    });
    return NextResponse.json(category);
  } catch (error) {
    console.error("Admin categories PUT error:", error);
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const denied = await adminGuard();
  if (denied) return denied;

  try {
    const id = new URL(req.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Category ID is required" }, { status: 400 });
    }
    const count = await prisma.product.count({ where: { categoryId: id } });
    if (count > 0) {
      return NextResponse.json(
        { error: `This category has ${count} product(s). Move or delete them first.` },
        { status: 409 }
      );
    }
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ message: "Category deleted" });
  } catch (error) {
    console.error("Admin categories DELETE error:", error);
    return NextResponse.json({ error: "Failed to delete category" }, { status: 500 });
  }
}
