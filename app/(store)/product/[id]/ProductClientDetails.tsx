"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Heart,
  Star,
  X,
  Ruler,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Check,
  MessageCircle,
  Scan,
} from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/app/store/useCartStore";
import { useWishlistStore } from "@/app/store/useWishlistStore";
import { discountPercent } from "@/app/lib/pricing";
import { parseSizeChart } from "@/app/lib/sizeChart";
import { useLanguage } from "@/app/components/LanguageProvider";
import { formatPrice, pickLocalized, resolveColorHex } from "@/app/lib/i18n";
import { FitPreference, recommendSize } from "@/app/lib/sizeRecommender";
import SmartImage from "@/app/components/SmartImage";

type Variant = { id: string; color: string; colorHex?: string | null; size: string; stock: number };
type ReviewT = { id: string; name: string; rating: number; comment: string; createdAt: string | Date };
type ProductImageT = { url: string; color: string | null; focalPoint?: string | null; fitMode?: string | null };

export interface ProductDetail {
  id: string;
  name: string;
  nameAr?: string | null;
  description?: string | null;
  descriptionAr?: string | null;
  material?: string | null;
  materialAr?: string | null;
  fitType?: string | null;
  price: number;
  oldPrice?: number | null;
  variants?: Variant[];
  reviews?: ReviewT[];
  images?: ProductImageT[];
}

export default function ProductClientDetails({
  product,
  sizeChart,
  whatsappNumber = "201227840123",
  fitFinderEnabled = true,
  defaultHeight = 165,
  defaultWeight = 60,
}: {
  product: ProductDetail;
  sizeChart?: string | null;
  whatsappNumber?: string;
  fitFinderEnabled?: boolean;
  defaultHeight?: number;
  defaultWeight?: number;
}) {
  const { locale, isRtl, t } = useLanguage();
  const chart = parseSizeChart(sizeChart);
  const router = useRouter();
  const variants = useMemo(() => product.variants ?? [], [product.variants]);
  const reviews = useMemo(() => product.reviews ?? [], [product.reviews]);

  const title = pickLocalized(locale, product.name, product.nameAr);
  const description = pickLocalized(locale, product.description, product.descriptionAr);
  const material = pickLocalized(locale, product.material, product.materialAr);

  const colorList = useMemo(() => {
    const map = new Map<string, string>();
    variants.forEach((v) => {
      if (!map.has(v.color)) {
        map.set(v.color, resolveColorHex(v.color, v.colorHex));
      }
    });
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [variants]);

  const allSizes = useMemo(() => Array.from(new Set(variants.map((v) => v.size))), [variants]);

  const [selectedColor, setSelectedColor] = useState<string>(colorList[0]?.name || "");
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [forceContain, setForceContain] = useState(false);

  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isFitFinderOpen, setIsFitFinderOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);

  // Height & Weight Smart Fit Finder
  const [fitHeight, setFitHeight] = useState(String(defaultHeight || 165));
  const [fitWeight, setFitWeight] = useState(String(defaultWeight || 60));
  const [fitPref, setFitPref] = useState<FitPreference>("REGULAR");

  // New Review
  const [reviewName, setReviewName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const { addItem, toggleCart, items: cartItems } = useCartStore();
  const wished = useWishlistStore((s) => s.items.some((i) => i.id === product.id));
  const toggleWish = useWishlistStore((s) => s.toggle);

  const galleryImages: ProductImageT[] = useMemo(() => {
    const all: ProductImageT[] = product.images ?? [];
    const specific = all.filter((i) => i.color === selectedColor);
    const shared = all.filter((i) => !i.color);
    const list = [...specific, ...shared];
    return list.length ? list : all;
  }, [product.images, selectedColor]);

  const safeIdx = Math.min(activeIdx, Math.max(galleryImages.length - 1, 0));
  const activeImg = galleryImages[safeIdx];
  const mainImage = activeImg?.url ?? "";
  const cartImage = galleryImages[0]?.url ?? "";
  const goTo = (delta: number) =>
    setActiveIdx((safeIdx + delta + galleryImages.length) % galleryImages.length);

  function stockFor(color: string, size: string) {
    return variants.find((v) => v.color === color && v.size === size)?.stock ?? 0;
  }

  const off = discountPercent(product.price, product.oldPrice);
  const selectedStock = selectedSize ? stockFor(selectedColor, selectedSize) : null;

  const inCart = (color: string, size: string) =>
    cartItems.find((i) => i.id === product.id && i.color === color && i.size === size)?.quantity ?? 0;

  const inStockSizesForColor = useMemo(
    () => allSizes.filter((s) => stockFor(selectedColor, s) > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allSizes, selectedColor, variants]
  );

  const fitResult = useMemo(() => {
    const h = parseFloat(fitHeight);
    const w = parseFloat(fitWeight);
    return recommendSize({
      heightCm: h,
      weightKg: w,
      fitPreference: fitPref,
      productFitType: product.fitType,
      availableSizes: allSizes,
      inStockSizes: inStockSizesForColor,
    });
  }, [fitHeight, fitWeight, fitPref, product.fitType, allSizes, inStockSizesForColor]);

  const average = reviews.length
    ? Math.round((reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length) * 10) / 10
    : 0;

  const handleAdd = () => {
    if (!selectedSize) {
      toast.error(t.product.selectSizeFirst);
      return;
    }
    const stock = stockFor(selectedColor, selectedSize);
    if (stock <= 0) {
      toast.error(t.product.outOfStockMsg);
      return;
    }
    if (inCart(selectedColor, selectedSize) >= stock) {
      toast.error(t.product.maxStockMsg.replace("{count}", String(stock)));
      return;
    }
    addItem({
      id: product.id,
      name: title,
      price: product.price,
      image: cartImage,
      size: selectedSize,
      color: selectedColor,
      quantity: 1,
    });
    toggleCart();
    toast.success(t.product.addedToBag);
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError("");
    setReviewBusy(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          name: reviewName,
          comment: reviewText,
          rating: reviewRating,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setReviewError(data.error || "Could not submit your review.");
        return;
      }
      setReviewName("");
      setReviewText("");
      setReviewRating(5);
      setIsReviewModalOpen(false);
      router.refresh();
    } catch {
      setReviewError("Network error. Please try again.");
    } finally {
      setReviewBusy(false);
    }
  };

  const whatsappInquiry = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    locale === "ar"
      ? `مرحباً، أستفسر عن "${title}" (اللون: ${selectedColor}${selectedSize ? `، المقاس: ${selectedSize}` : ""})`
      : `Hello, I have a question about "${title}" (Color: ${selectedColor}${selectedSize ? `, Size: ${selectedSize}` : ""})`
  )}`;

  return (
    <div className="flex flex-col md:flex-row gap-8 md:gap-14">
      {/* Gallery */}
      <div className="w-full md:w-1/2">
        <div className="bg-brand-beige-light aspect-[4/5] relative mb-4 group overflow-hidden rounded-lg">
          {off > 0 && (
            <span className="absolute bottom-4 start-4 z-10 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded">
              -{off}%
            </span>
          )}

          <div className="absolute top-4 start-4 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsFullScreen(true)}
              className="p-2 bg-white/95 rounded-full shadow-sm hover:scale-110 transition"
              aria-label={t.product.fullScreen}
            >
              <Maximize2 className="w-4 h-4 text-gray-700" />
            </button>
            <button
              type="button"
              onClick={() => setForceContain(!forceContain)}
              className={`px-2.5 py-1.5 rounded-full shadow-sm text-[11px] font-semibold inline-flex items-center gap-1 transition ${
                forceContain ? "bg-black text-white" : "bg-white/95 text-gray-700 hover:bg-white"
              }`}
            >
              <Scan className="w-3.5 h-3.5" />
              {forceContain ? t.product.coverView : t.product.uncroppedView}
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              toggleWish({ id: product.id, name: title, price: product.price, image: cartImage })
            }
            className="absolute top-4 end-4 z-10 p-2 bg-white/95 rounded-full shadow-sm hover:scale-110 transition"
            aria-label={t.nav.wishlist}
          >
            <Heart
              className={`w-5 h-5 ${wished ? "fill-red-500 text-red-500" : "text-gray-600 hover:text-red-500"}`}
            />
          </button>

          {galleryImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => goTo(isRtl ? 1 : -1)}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/85 rounded-full shadow-sm hover:bg-white"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => goTo(isRtl ? -1 : 1)}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/85 rounded-full shadow-sm hover:bg-white"
                aria-label="Next image"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <SmartImage
            src={mainImage}
            alt={title}
            focalPoint={activeImg?.focalPoint || "top"}
            fitMode={forceContain ? "contain" : activeImg?.fitMode || "cover"}
            loading="eager"
            containerClassName="w-full h-full"
          />
        </div>

        {galleryImages.length > 1 && (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {galleryImages.map((img, i) => (
              <button
                type="button"
                key={`${img.url}-${i}`}
                onClick={() => setActiveIdx(i)}
                className={`shrink-0 w-16 h-20 border-2 rounded overflow-hidden transition ${
                  i === safeIdx ? "border-brand-black" : "border-transparent opacity-65 hover:opacity-100"
                }`}
                aria-label={`Image ${i + 1}`}
              >
                <SmartImage
                  src={img.url}
                  alt=""
                  focalPoint={img.focalPoint || "top"}
                  containerClassName="w-full h-full"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="w-full md:w-1/2 flex flex-col">
        <h1 className="text-3xl md:text-4xl font-serif text-brand-black mb-2">{title}</h1>

        <p className="mb-5 flex items-center gap-3 flex-wrap">
          <span className={`text-2xl font-bold ${off > 0 ? "text-red-600" : "text-gray-900"}`}>
            {formatPrice(product.price, locale)}
          </span>
          {off > 0 && product.oldPrice != null && (
            <>
              <span className="text-lg text-gray-400 line-through">
                {formatPrice(product.oldPrice, locale)}
              </span>
              <span className="bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded">
                {t.product.save} {off}%
              </span>
            </>
          )}
        </p>

        {description && (
          <p className="text-sm text-gray-600 mb-5 leading-relaxed whitespace-pre-line">{description}</p>
        )}

        {material && (
          <div className="mb-6 text-xs bg-brand-ivory border border-brand-beige-dark rounded-lg px-3.5 py-2.5 text-gray-700">
            <span className="font-semibold text-black">{t.product.material}: </span>
            {material}
          </div>
        )}

        {/* Colors */}
        {colorList.length > 0 && (
          <div className="mb-6">
            <span className="text-xs font-semibold uppercase tracking-wider block mb-3">
              {t.product.color}: <span className="text-gray-500 font-normal">{selectedColor}</span>
            </span>
            <div className="flex flex-wrap gap-3">
              {colorList.map((color) => (
                <button
                  type="button"
                  key={color.name}
                  onClick={() => {
                    setSelectedColor(color.name);
                    setActiveIdx(0);
                    if (selectedSize && stockFor(color.name, selectedSize) <= 0) setSelectedSize("");
                  }}
                  aria-label={color.name}
                  title={color.name}
                  className={`w-9 h-9 rounded-full border-2 transition-all duration-200 ${
                    selectedColor === color.name
                      ? "border-brand-black scale-110 shadow-md ring-2 ring-offset-2 ring-brand-black/20"
                      : "border-gray-200 hover:scale-105"
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Sizes + Smart Fit Finder */}
        <div className="mb-6">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">{t.product.size}</span>
            <div className="flex items-center gap-3">
              {fitFinderEnabled && (
                <button
                  type="button"
                  onClick={() => setIsFitFinderOpen(!isFitFinderOpen)}
                  className="text-xs font-semibold text-brand-black bg-brand-ivory border border-brand-gold/50 px-3 py-1 rounded-full hover:bg-brand-beige-light transition inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
                  {t.product.findMySize}
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsSizeGuideOpen(true)}
                className="text-xs text-gray-500 underline hover:text-black flex items-center gap-1 cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" /> {t.product.sizeGuide}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {allSizes.map((size) => {
              const soldOut = stockFor(selectedColor, size) <= 0;
              const isRec = isFitFinderOpen && fitResult?.recommendedSize === size;
              return (
                <button
                  type="button"
                  key={size}
                  disabled={soldOut}
                  onClick={() => setSelectedSize(size)}
                  className={`relative min-w-[52px] px-3 py-3 text-sm font-medium border rounded-md transition ${
                    soldOut
                      ? "border-gray-200 text-gray-300 line-through cursor-not-allowed"
                      : selectedSize === size
                      ? "border-brand-black bg-brand-black text-white shadow-sm"
                      : isRec
                      ? "border-brand-gold bg-brand-ivory text-brand-black ring-1 ring-brand-gold"
                      : "border-gray-300 hover:border-brand-black"
                  }`}
                >
                  {size}
                  {isRec && !soldOut && (
                    <span className="absolute -top-2 -end-1.5 bg-brand-gold text-black text-[9px] font-bold px-1.5 py-0.2 rounded-full">
                      AI
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Interactive Height & Weight Smart Fit Finder Panel */}
          {isFitFinderOpen && (
            <div className="mt-4 bg-brand-ivory border border-brand-gold/40 rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
                  {t.product.findMySize}
                </span>
                <button
                  type="button"
                  onClick={() => setIsFitFinderOpen(false)}
                  className="text-gray-400 hover:text-black"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                    {t.product.heightCm}
                  </label>
                  <input
                    type="number"
                    min={135}
                    max={205}
                    value={fitHeight}
                    onChange={(e) => setFitHeight(e.target.value)}
                    className="w-full border border-gray-200 bg-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                    {t.product.weightKg}
                  </label>
                  <input
                    type="number"
                    min={35}
                    max={160}
                    value={fitWeight}
                    onChange={(e) => setFitWeight(e.target.value)}
                    className="w-full border border-gray-200 bg-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                    {t.product.fitPref}
                  </label>
                  <select
                    value={fitPref}
                    onChange={(e) => setFitPref(e.target.value as FitPreference)}
                    className="w-full border border-gray-200 bg-white rounded-lg px-2.5 py-2 text-sm focus:outline-none focus:border-black"
                  >
                    <option value="SLIM">{t.product.fitSlim}</option>
                    <option value="REGULAR">{t.product.fitRegular}</option>
                    <option value="RELAXED">{t.product.fitRelaxed}</option>
                  </select>
                </div>
              </div>

              {fitResult && (
                <div className="bg-white rounded-lg border border-brand-beige-dark p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">{t.product.recommendedSize}:</span>
                      <span className="text-base font-bold text-black px-2.5 py-0.5 bg-brand-beige-light rounded">
                        {fitResult.recommendedSize}
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        {t.product.fitConfidence.replace("{score}", String(fitResult.confidence))}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500">
                      {fitResult.isIdealAvailable
                        ? locale === "ar"
                          ? fitResult.fitNoteAr
                          : fitResult.fitNoteEn
                        : t.product.idealUnavailable
                            .replace("{ideal}", fitResult.idealSize)
                            .replace("{size}", fitResult.recommendedSize)}
                    </p>
                  </div>

                  {stockFor(selectedColor, fitResult.recommendedSize) > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSize(fitResult.recommendedSize);
                        toast.success(t.product.applySize.replace("{size}", fitResult.recommendedSize));
                      }}
                      className="inline-flex items-center gap-1.5 bg-brand-black text-white px-4 py-2 rounded-lg text-xs font-semibold hover:bg-gray-800 transition cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {t.product.applySize.replace("{size}", fitResult.recommendedSize)}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {selectedStock !== null && selectedStock > 0 && selectedStock <= 5 && (
          <p className="text-xs text-red-600 font-semibold mb-4">
            {t.product.onlyLeft.replace("{count}", String(selectedStock))}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <button
            type="button"
            onClick={handleAdd}
            className="flex-1 bg-brand-black text-white py-4 px-6 font-semibold text-xs uppercase tracking-[0.2em] hover:bg-gray-800 transition rounded-md cursor-pointer"
          >
            {t.product.addToBag}
          </button>
          <a
            href={whatsappInquiry}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 border border-gray-300 px-5 py-4 text-xs font-semibold uppercase tracking-wider rounded-md hover:border-black transition"
          >
            <MessageCircle className="w-4 h-4 text-[#25D366]" />
            {t.product.askWhatsapp}
          </a>
        </div>

        {/* Reviews */}
        <div className="border-t border-gray-200 pt-8">
          <h3 className="text-xl font-serif mb-4">{t.product.reviews}</h3>
          {reviews.length === 0 ? (
            <p className="text-sm text-gray-500 mb-4">{t.product.noReviews}</p>
          ) : (
            <>
              <div className="flex items-center gap-4 mb-6">
                <span className="text-4xl font-bold">{average}</span>
                <div>
                  <div className="flex text-yellow-400 mb-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-5 h-5 ${n <= Math.round(average) ? "fill-current" : "text-gray-300"}`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-500">
                    {t.product.basedOn.replace("{count}", String(reviews.length))}
                  </span>
                </div>
              </div>
              <ul className="space-y-4 mb-4">
                {reviews.map((r) => (
                  <li key={r.id} className="border-b pb-4">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-semibold text-sm">{r.name}</span>
                      <span className="flex text-yellow-400">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`w-3 h-3 ${n <= r.rating ? "fill-current" : "text-gray-300"}`}
                          />
                        ))}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{r.comment}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
          <button
            type="button"
            onClick={() => setIsReviewModalOpen(true)}
            className="text-sm underline mt-2 hover:text-gray-600"
          >
            {t.product.writeReview}
          </button>
        </div>
      </div>

      {/* Modals */}
      {isSizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl p-6 md:p-8 max-w-md w-full relative">
            <button onClick={() => setIsSizeGuideOpen(false)} className="absolute top-4 end-4">
              <X className="w-5 h-5 text-gray-500 hover:text-black" />
            </button>
            <h3 className="text-2xl font-serif mb-6">{t.product.sizeGuide}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-sm border-collapse">
                <thead>
                  <tr className="border-b">
                    {chart.header.map((h, i) => (
                      <th key={i} className="py-2 pe-3 font-semibold whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {chart.rows.map((row, i) => (
                    <tr key={i} className="border-b last:border-0">
                      {row.map((cell, j) => (
                        <td key={j} className="py-2 pe-3 whitespace-nowrap">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {isFullScreen && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4">
          <button
            onClick={() => setIsFullScreen(false)}
            className="absolute top-6 end-6 text-white hover:text-gray-300"
          >
            <X className="w-8 h-8" />
          </button>
          <img src={mainImage} alt={title} className="max-w-full max-h-full object-contain" />
        </div>
      )}

      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl p-6 md:p-8 max-w-md w-full relative">
            <button onClick={() => setIsReviewModalOpen(false)} className="absolute top-4 end-4">
              <X className="w-5 h-5 text-gray-500 hover:text-black" />
            </button>
            <h3 className="text-2xl font-serif mb-6">{t.product.writeReview}</h3>
            <form className="space-y-4" onSubmit={submitReview}>
              <div>
                <label className="block text-sm mb-1">{t.product.yourName}</label>
                <input
                  type="text"
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  className="w-full border p-2.5 rounded-lg"
                  required
                  maxLength={60}
                />
              </div>
              <div>
                <label className="block text-sm mb-1">{t.product.rating}</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => setReviewRating(n)}
                      aria-label={`${n} stars`}
                    >
                      <Star
                        className={`w-7 h-7 ${
                          n <= reviewRating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm mb-1">{t.product.reviewText}</label>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="w-full border p-2.5 rounded-lg h-24"
                  required
                  maxLength={1000}
                />
              </div>
              {reviewError && <p className="text-sm text-red-600">{reviewError}</p>}
              <button
                type="submit"
                disabled={reviewBusy}
                className="w-full bg-brand-black text-white py-3 rounded-lg font-semibold hover:bg-gray-800 disabled:opacity-60"
              >
                {reviewBusy ? t.product.submitting : t.product.submitReview}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
