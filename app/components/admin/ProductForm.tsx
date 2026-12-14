"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Sparkles, Check } from "lucide-react";
import ProductImagesEditor, { EditableImage } from "@/app/components/ProductImagesEditor";
import { discountPercent } from "@/app/lib/pricing";
import { resolveColorHex } from "@/app/lib/i18n";

type ColorItem = { name: string; hex: string };
type VariantRow = { color: string; colorHex: string; size: string; stock: number };

const COLOR_PRESETS: ColorItem[] = [
  { name: "Black", hex: "#111111" },
  { name: "Ivory", hex: "#FAF6EE" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Beige", hex: "#E5D7C6" },
  { name: "Camel", hex: "#C19A6B" },
  { name: "Rose", hex: "#E8B4B8" },
  { name: "Burgundy", hex: "#722F37" },
  { name: "Navy", hex: "#0F1E3A" },
  { name: "Olive", hex: "#556B2F" },
  { name: "Gold", hex: "#C6A87C" },
];

const SIZE_PRESETS = ["XS", "S", "M", "L", "XL", "XXL", "36", "38", "40", "42", "44", "One Size"];

export interface InitialProduct {
  id?: string;
  name?: string;
  nameAr?: string | null;
  description?: string | null;
  descriptionAr?: string | null;
  material?: string | null;
  materialAr?: string | null;
  fitType?: string | null;
  featured?: boolean;
  price?: number;
  oldPrice?: number | null;
  category?: { name: string; nameAr?: string | null } | null;
  images?: { url: string; color?: string | null; focalPoint?: string | null; fitMode?: string | null }[];
  variants?: { color: string; colorHex?: string | null; size: string; stock: number }[];
}

interface Props {
  mode: "create" | "edit";
  productId?: string;
  initial?: InitialProduct | null;
}

export default function ProductForm({ mode, productId, initial }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<{ id: string; name: string; nameAr?: string | null }[]>([]);
  const [creatingCat, setCreatingCat] = useState(false);

  const [name, setName] = useState(initial?.name || "");
  const [nameAr, setNameAr] = useState(initial?.nameAr || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [descriptionAr, setDescriptionAr] = useState(initial?.descriptionAr || "");
  const [material, setMaterial] = useState(initial?.material || "");
  const [materialAr, setMaterialAr] = useState(initial?.materialAr || "");
  const [fitType, setFitType] = useState(initial?.fitType || "REGULAR");
  const [featured, setFeatured] = useState(Boolean(initial?.featured));
  const [price, setPrice] = useState(initial?.price != null ? String(initial.price) : "");
  const [oldPrice, setOldPrice] = useState(initial?.oldPrice != null ? String(initial.oldPrice) : "");
  const [categoryName, setCategoryName] = useState(initial?.category?.name || "");
  const [categoryNameAr, setCategoryNameAr] = useState(initial?.category?.nameAr || "");

  // Colors & Sizes state
  const initColors: ColorItem[] = useMemo(() => {
    const map = new Map<string, string>();
    (initial?.variants ?? []).forEach((v) => {
      if (!map.has(v.color)) map.set(v.color, resolveColorHex(v.color, v.colorHex));
    });
    if (map.size === 0) {
      return [
        { name: "Black", hex: "#111111" },
        { name: "Ivory", hex: "#FAF6EE" },
      ];
    }
    return Array.from(map.entries()).map(([n, hex]) => ({ name: n, hex }));
  }, [initial]);

  const initSizes: string[] = useMemo(() => {
    const list = Array.from(new Set((initial?.variants ?? []).map((v) => v.size)));
    return list.length ? list : ["S", "M", "L", "XL"];
  }, [initial]);

  const [colors, setColors] = useState<ColorItem[]>(initColors);
  const [sizes, setSizes] = useState<string[]>(initSizes);
  const [stockMap, setStockMap] = useState<Record<string, number>>(() => {
    const m: Record<string, number> = {};
    (initial?.variants ?? []).forEach((v) => {
      m[`${v.color}|${v.size}`] = v.stock;
    });
    return m;
  });

  const [newColorName, setNewColorName] = useState("");
  const [newColorHex, setNewColorHex] = useState("#C6A87C");
  const [newSizeInput, setNewSizeInput] = useState("");
  const [bulkStock, setBulkStock] = useState("10");

  const [images, setImages] = useState<EditableImage[]>(() => {
    const imgs = (initial?.images ?? []).map((i) => ({
      url: i.url,
      color: i.color || "",
      focalPoint: (i.focalPoint as "top" | "center" | "bottom") || "top",
      fitMode: (i.fitMode as "cover" | "contain") || "cover",
    }));
    return imgs.length ? imgs : [{ url: "", color: "", focalPoint: "top", fitMode: "cover" }];
  });

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => Array.isArray(data) && setCategories(data))
      .catch(() => {});
  }, []);

  const addColor = (item: ColorItem) => {
    const clean = item.name.trim();
    if (!clean) return;
    if (colors.some((c) => c.name.toLowerCase() === clean.toLowerCase())) return;
    setColors([...colors, { name: clean, hex: item.hex }]);
  };

  const removeColor = (colorName: string) => {
    if (colors.length <= 1) return;
    setColors(colors.filter((c) => c.name !== colorName));
  };

  const updateColorHex = (colorName: string, hex: string) => {
    setColors(colors.map((c) => (c.name === colorName ? { ...c, hex } : c)));
  };

  const toggleSize = (size: string) => {
    const clean = size.trim();
    if (!clean) return;
    if (sizes.includes(clean)) {
      if (sizes.length <= 1) return;
      setSizes(sizes.filter((s) => s !== clean));
    } else {
      setSizes([...sizes, clean]);
    }
  };

  const getStock = (color: string, size: string): number => {
    const key = `${color}|${size}`;
    return stockMap[key] !== undefined ? stockMap[key] : 10;
  };

  const setVariantStock = (color: string, size: string, value: number) => {
    const n = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0));
    setStockMap((prev) => ({ ...prev, [`${color}|${size}`]: n }));
  };

  const applyBulkStock = () => {
    const n = Math.max(0, Math.floor(Number(bulkStock) || 0));
    const next: Record<string, number> = { ...stockMap };
    colors.forEach((c) => {
      sizes.forEach((s) => {
        next[`${c.name}|${s}`] = n;
      });
    });
    setStockMap(next);
  };

  const parsedPrice = parseFloat(price);
  const parsedOld = parseFloat(oldPrice);
  const discount = Number.isFinite(parsedPrice) && Number.isFinite(parsedOld)
    ? discountPercent(parsedPrice, parsedOld)
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanImages = images.filter((i) => i.url.trim());
    if (cleanImages.length === 0) {
      alert("Please add at least one product image.");
      return;
    }
    if (!categoryName.trim() && !categoryNameAr.trim()) {
      alert("Please select or enter a category.");
      return;
    }
    if (colors.length === 0 || sizes.length === 0) {
      alert("Please add at least one color and one size.");
      return;
    }

    const variants: VariantRow[] = colors.flatMap((c) =>
      sizes.map((s) => ({
        color: c.name,
        colorHex: c.hex,
        size: s,
        stock: getStock(c.name, s),
      }))
    );

    setSaving(true);
    try {
      const payload = {
        ...(mode === "edit" && productId ? { id: productId } : {}),
        name: name.trim(),
        nameAr: nameAr.trim() || null,
        description: description.trim() || null,
        descriptionAr: descriptionAr.trim() || null,
        material: material.trim() || null,
        materialAr: materialAr.trim() || null,
        fitType,
        featured,
        price: parseFloat(price),
        oldPrice: oldPrice ? parseFloat(oldPrice) : null,
        categoryName: categoryName.trim() || categoryNameAr.trim(),
        categoryNameAr: categoryNameAr.trim() || null,
        images: cleanImages,
        variants,
      };

      const res = await fetch("/api/admin/products", {
        method: mode === "edit" ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.push("/admin/products");
        router.refresh();
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Failed to save product");
      }
    } catch {
      alert("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Section 1: Identity & Bilingual Copy */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
          <h2 className="text-lg font-serif font-semibold">1. Product Identity & Bilingual Copy</h2>
          <label className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="accent-black"
            />
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            Featured Atelier Pick
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Product Name (English) *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Silk Draped Midi Dress"
              className="w-full border border-gray-200 p-2.5 rounded-lg text-sm focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Product Name (Arabic)
            </label>
            <input
              type="text"
              dir="rtl"
              value={nameAr}
              onChange={(e) => setNameAr(e.target.value)}
              placeholder="مثال: فستان ميدي حرير انسيابي"
              className="w-full border border-gray-200 p-2.5 rounded-lg text-sm focus:outline-none focus:border-black"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Description (English)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Cut from fluid mulberry silk with an asymmetric drape..."
              className="w-full border border-gray-200 p-2.5 rounded-lg text-sm focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Description (Arabic)
            </label>
            <textarea
              dir="rtl"
              value={descriptionAr}
              onChange={(e) => setDescriptionAr(e.target.value)}
              rows={3}
              placeholder="مصنوع من الحرير الطبيعي الفاخر بقصة انسيابية أنيقة..."
              className="w-full border border-gray-200 p-2.5 rounded-lg text-sm focus:outline-none focus:border-black"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Fabric / Material (English)
            </label>
            <input
              type="text"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              placeholder="e.g. 100% Mulberry Silk • Dry clean"
              className="w-full border border-gray-200 p-2.5 rounded-lg text-sm focus:outline-none focus:border-black"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Fabric / Material (Arabic)
            </label>
            <input
              type="text"
              dir="rtl"
              value={materialAr}
              onChange={(e) => setMaterialAr(e.target.value)}
              placeholder="مثال: ١٠٠٪ حرير طبيعي • تنظيف جاف"
              className="w-full border border-gray-200 p-2.5 rounded-lg text-sm focus:outline-none focus:border-black"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Pricing, Category & Fit Calibration */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
        <h2 className="text-lg font-serif font-semibold border-b pb-3">2. Pricing, Category & Fit Calibration</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Current Price (EGP) *
            </label>
            <input
              type="number"
              required
              min={0}
              step="any"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full border border-gray-200 p-2.5 rounded-lg text-sm focus:outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Compare-at Old Price
            </label>
            <input
              type="number"
              min={0}
              step="any"
              value={oldPrice}
              onChange={(e) => setOldPrice(e.target.value)}
              placeholder="Optional"
              className="w-full border border-gray-200 p-2.5 rounded-lg text-sm focus:outline-none focus:border-black"
            />
          </div>

          <div className="flex items-end">
            <div className="w-full p-2.5 rounded-lg bg-brand-beige-light text-xs flex items-center justify-between">
              <span className="text-gray-600">Discount Badge:</span>
              {discount > 0 ? (
                <span className="bg-red-600 text-white font-bold px-2 py-0.5 rounded">-{discount}% OFF</span>
              ) : (
                <span className="text-gray-400">None</span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Category *
              </label>
              <button
                type="button"
                onClick={() => setCreatingCat(!creatingCat)}
                className="text-xs text-blue-600 hover:underline"
              >
                {creatingCat ? "Choose existing" : "+ New category"}
              </button>
            </div>

            {!creatingCat && categories.length > 0 ? (
              <select
                required
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                className="w-full border border-gray-200 p-2.5 rounded-lg text-sm bg-white focus:outline-none focus:border-black"
              >
                <option value="">Select category...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} {c.nameAr ? `(${c.nameAr})` : ""}
                  </option>
                ))}
                {categoryName && !categories.some((c) => c.name === categoryName) && (
                  <option value={categoryName}>{categoryName}</option>
                )}
              </select>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="Category (EN)"
                  className="w-full border border-gray-200 p-2.5 rounded-lg text-sm"
                />
                <input
                  type="text"
                  dir="rtl"
                  value={categoryNameAr}
                  onChange={(e) => setCategoryNameAr(e.target.value)}
                  placeholder="القسم (عربي)"
                  className="w-full border border-gray-200 p-2.5 rounded-lg text-sm"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
              Garment Cut (Used by Smart Size Finder)
            </label>
            <select
              value={fitType}
              onChange={(e) => setFitType(e.target.value)}
              className="w-full border border-gray-200 p-2.5 rounded-lg text-sm bg-white focus:outline-none focus:border-black"
            >
              <option value="SLIM">Fitted / Tailored Slim Cut</option>
              <option value="REGULAR">Regular / True to Size</option>
              <option value="RELAXED">Relaxed / Oversized Drape</option>
            </select>
          </div>
        </div>
      </section>

      {/* Section 3: Colors, Sizes & Stock Matrix */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-5">
        <h2 className="text-lg font-serif font-semibold border-b pb-3">3. Colors, Sizes & Per-Variant Inventory</h2>

        {/* Colors */}
        <div className="space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
            Colors (with visual swatch)
          </label>

          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <div
                key={c.name}
                className="inline-flex items-center gap-2 border border-gray-200 rounded-full pl-2 pr-3 py-1 bg-gray-50 text-xs"
              >
                <input
                  type="color"
                  value={c.hex}
                  onChange={(e) => updateColorHex(c.name, e.target.value)}
                  title="Change swatch color"
                  className="w-5 h-5 rounded-full border-0 bg-transparent cursor-pointer p-0"
                />
                <span className="font-medium">{c.name}</span>
                {colors.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeColor(c.name)}
                    className="text-gray-400 hover:text-red-600"
                    aria-label={`Remove ${c.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] text-gray-400 mr-1">Quick add:</span>
            {COLOR_PRESETS.filter((p) => !colors.some((c) => c.name.toLowerCase() === p.name.toLowerCase())).map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => addColor(p)}
                className="inline-flex items-center gap-1.5 text-[11px] border border-gray-200 rounded-full px-2.5 py-1 hover:border-black transition"
              >
                <span className="w-3 h-3 rounded-full border border-gray-300" style={{ backgroundColor: p.hex }} />
                {p.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <input
              type="color"
              value={newColorHex}
              onChange={(e) => setNewColorHex(e.target.value)}
              className="w-9 h-9 border rounded cursor-pointer p-0.5"
            />
            <input
              type="text"
              value={newColorName}
              onChange={(e) => setNewColorName(e.target.value)}
              placeholder="Custom color name (e.g. Emerald / نبيتي)"
              className="border border-gray-200 px-3 py-2 rounded-lg text-xs flex-1 min-w-[200px]"
            />
            <button
              type="button"
              onClick={() => {
                if (newColorName.trim()) {
                  addColor({ name: newColorName, hex: newColorHex });
                  setNewColorName("");
                }
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold bg-gray-900 text-white px-3 py-2 rounded-lg hover:bg-black"
            >
              <Plus className="w-3.5 h-3.5" /> Add Color
            </button>
          </div>
        </div>

        {/* Sizes */}
        <div className="space-y-3 pt-2 border-t">
          <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600">
            Sizes
          </label>
          <div className="flex flex-wrap gap-2">
            {SIZE_PRESETS.map((s) => {
              const active = sizes.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSize(s)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition inline-flex items-center gap-1 ${
                    active ? "bg-black text-white border-black" : "bg-white text-gray-600 border-gray-200 hover:border-black"
                  }`}
                >
                  {active && <Check className="w-3 h-3" />} {s}
                </button>
              );
            })}
            {sizes
              .filter((s) => !SIZE_PRESETS.includes(s))
              .map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSize(s)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-md border bg-black text-white border-black inline-flex items-center gap-1"
                >
                  <Check className="w-3 h-3" /> {s}
                </button>
              ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newSizeInput}
              onChange={(e) => setNewSizeInput(e.target.value)}
              placeholder="Custom size (e.g. 46, Petite, Tall)"
              className="border border-gray-200 px-3 py-2 rounded-lg text-xs flex-1"
            />
            <button
              type="button"
              onClick={() => {
                if (newSizeInput.trim()) {
                  toggleSize(newSizeInput);
                  setNewSizeInput("");
                }
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold bg-gray-900 text-white px-3 py-2 rounded-lg hover:bg-black"
            >
              <Plus className="w-3.5 h-3.5" /> Add Size
            </button>
          </div>
        </div>

        {/* Stock Matrix */}
        <div className="space-y-3 pt-2 border-t">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-gray-600">
              Stock Matrix (Qty per Color × Size)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                value={bulkStock}
                onChange={(e) => setBulkStock(e.target.value)}
                className="w-20 border border-gray-200 px-2 py-1 rounded text-xs"
              />
              <button
                type="button"
                onClick={applyBulkStock}
                className="text-xs font-medium bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded transition"
              >
                Set All Stock
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-gray-200 rounded-lg">
            <table className="w-full text-xs border-collapse">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="p-2.5 text-left font-semibold text-gray-600">Color \ Size</th>
                  {sizes.map((s) => (
                    <th key={s} className="p-2.5 text-center font-semibold text-gray-600">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {colors.map((c) => (
                  <tr key={c.name} className="border-b last:border-0">
                    <td className="p-2.5 font-medium whitespace-nowrap">
                      <span className="inline-flex items-center gap-2">
                        <span className="w-3.5 h-3.5 rounded-full border border-gray-300" style={{ backgroundColor: c.hex }} />
                        {c.name}
                      </span>
                    </td>
                    {sizes.map((s) => (
                      <td key={s} className="p-2 text-center">
                        <input
                          type="number"
                          min={0}
                          value={getStock(c.name, s)}
                          onChange={(e) => setVariantStock(c.name, s, parseInt(e.target.value, 10))}
                          className="w-16 border border-gray-200 rounded px-2 py-1 text-center focus:outline-none focus:border-black"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Section 4: Product Media */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
        <h2 className="text-lg font-serif font-semibold border-b pb-3">4. Product Images & Smart Framing</h2>
        <ProductImagesEditor
          images={images}
          colors={colors.map((c) => c.name)}
          onChange={setImages}
        />
      </section>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="px-6 py-3.5 rounded-lg border border-gray-300 text-sm font-semibold hover:bg-gray-50 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="flex-1 bg-black text-white py-3.5 rounded-lg font-semibold text-sm uppercase tracking-widest hover:bg-gray-800 disabled:opacity-60 transition"
        >
          {saving ? "Saving Product..." : mode === "edit" ? "Save Product Changes" : "Publish Product"}
        </button>
      </div>
    </form>
  );
}
