export type FitPreference = "SLIM" | "REGULAR" | "RELAXED";

export interface SizeRecommendationInput {
  heightCm: number;
  weightKg: number;
  fitPreference?: FitPreference;
  productFitType?: string | null;
  availableSizes: string[];
  inStockSizes?: string[];
}

export interface SizeRecommendationResult {
  recommendedSize: string;
  idealSize: string;
  isIdealAvailable: boolean;
  confidence: number;
  bmi: number;
  fitNoteEn: string;
  fitNoteAr: string;
}

const ALPHA_SCALE = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"] as const;

const ALPHA_ALIASES: Record<string, string> = {
  "2XS": "XXS",
  "EXTRA SMALL": "XS",
  SMALL: "S",
  MEDIUM: "M",
  LARGE: "L",
  "EXTRA LARGE": "XL",
  "2XL": "XXL",
  "3XL": "XXXL",
  "4XL": "XXXL",
};

const EU_SCALE = ["32", "34", "36", "38", "40", "42", "44", "46", "48", "50"];
const US_SCALE = ["0", "2", "4", "6", "8", "10", "12", "14", "16", "18"];

function normalizeSizeToken(size: string): string {
  const upper = size.trim().toUpperCase();
  return ALPHA_ALIASES[upper] ?? upper;
}

/**
 * Computes a women's apparel size index (0..7 mapping XXS..XXXL)
 * using weight, height frame adjustment, BMI, and fit preferences.
 */
export function recommendSize(input: SizeRecommendationInput): SizeRecommendationResult | null {
  const height = Number(input.heightCm);
  const weight = Number(input.weightKg);

  if (!Number.isFinite(height) || !Number.isFinite(weight) || height < 130 || height > 210 || weight < 32 || weight > 170) {
    return null;
  }

  const sizes = input.availableSizes.filter(Boolean);
  if (sizes.length === 0) return null;

  // Handle One Size / Free Size directly
  const oneSize = sizes.find((s) => /one|free|فري|موحد/i.test(s));
  if (sizes.length === 1 && oneSize) {
    const hM = height / 100;
    return {
      recommendedSize: oneSize,
      idealSize: oneSize,
      isIdealAvailable: true,
      confidence: 96,
      bmi: Math.round((weight / (hM * hM)) * 10) / 10,
      fitNoteEn: "Designed as a versatile tailored free size that drapes comfortably.",
      fitNoteAr: "مقاس موحد مرن مصمم ليناسب مختلف القوام بأناقة وراحة.",
    };
  }

  const heightMeters = height / 100;
  const bmi = Math.round((weight / (heightMeters * heightMeters)) * 10) / 10;

  // Frame score combines weight (primary for garment circumference) + height offset
  // Baseline calibrated for women's international sizing:
  // ~45kg/158cm -> XS, ~54kg/163cm -> S, ~62kg/166cm -> M, ~71kg/168cm -> L, ~82kg/170cm -> XL, ~94kg -> XXL
  const heightAdj = (height - 164) * 0.22;
  const effectiveWeight = weight - heightAdj;

  let index = 2; // S default
  if (effectiveWeight < 44) index = 0; // XXS
  else if (effectiveWeight < 51) index = 1; // XS
  else if (effectiveWeight < 59) index = 2; // S
  else if (effectiveWeight < 68) index = 3; // M
  else if (effectiveWeight < 78) index = 4; // L
  else if (effectiveWeight < 89) index = 5; // XL
  else if (effectiveWeight < 102) index = 6; // XXL
  else index = 7; // XXXL

  // Tall silhouette safeguard so length/shoulders don't feel short
  if (height >= 176 && index < 3) index += 1;

  // User fit preference
  if (input.fitPreference === "SLIM") index = Math.max(0, index - 0.45);
  if (input.fitPreference === "RELAXED") index = Math.min(7, index + 0.55);

  // Product's inherent cut
  const prodCut = (input.productFitType ?? "REGULAR").toUpperCase();
  if (prodCut === "SLIM") index = Math.min(7, index + 0.35);
  if (prodCut === "RELAXED") index = Math.max(0, index - 0.35);

  const roundedIndex = Math.max(0, Math.min(ALPHA_SCALE.length - 1, Math.round(index)));
  const idealAlpha = ALPHA_SCALE[roundedIndex];

  // Determine which scale the product uses
  const normalizedMap = sizes.map((raw) => ({
    raw,
    norm: normalizeSizeToken(raw),
  }));

  const pool = input.inStockSizes && input.inStockSizes.length > 0 ? input.inStockSizes : sizes;
  const poolSet = new Set(pool);

  const scoreCandidate = (norm: string): number | null => {
    const alphaIdx = ALPHA_SCALE.indexOf(norm as (typeof ALPHA_SCALE)[number]);
    if (alphaIdx !== -1) return alphaIdx;

    const euIdx = EU_SCALE.indexOf(norm);
    if (euIdx !== -1) return Math.min(7, Math.max(0, euIdx - 1));

    const usIdx = US_SCALE.indexOf(norm);
    if (usIdx !== -1) return Math.min(7, Math.max(0, usIdx));

    const num = Number(norm);
    if (Number.isFinite(num)) {
      if (num >= 32 && num <= 52) return Math.min(7, Math.max(0, (num - 34) / 2));
      if (num >= 0 && num <= 22) return Math.min(7, Math.max(0, num / 2));
    }
    return null;
  };

  // Find ideal among all product sizes
  let bestOverall = normalizedMap[0].raw;
  let bestOverallDist = Infinity;
  for (const item of normalizedMap) {
    const sIdx = scoreCandidate(item.norm);
    if (sIdx === null) continue;
    const dist = Math.abs(sIdx - index);
    if (dist < bestOverallDist) {
      bestOverallDist = dist;
      bestOverall = item.raw;
    }
  }

  // Find closest in-stock size
  const inStockList = normalizedMap.filter((item) => poolSet.has(item.raw));
  let bestInStock = bestOverall;
  let bestInStockDist = Infinity;
  for (const item of inStockList) {
    const sIdx = scoreCandidate(item.norm);
    if (sIdx === null) continue;
    const dist = Math.abs(sIdx - index);
    if (dist < bestInStockDist) {
      bestInStockDist = dist;
      bestInStock = item.raw;
    }
  }

  const isIdealAvailable = poolSet.has(bestOverall);
  const chosen = isIdealAvailable ? bestOverall : bestInStock || bestOverall;
  const confidence = Math.max(82, Math.min(98, Math.round(97 - bestInStockDist * 5)));

  const fitPrefLabelEn =
    input.fitPreference === "SLIM" ? "tailored fitted" : input.fitPreference === "RELAXED" ? "relaxed draped" : "balanced regular";
  const fitPrefLabelAr =
    input.fitPreference === "SLIM" ? "المحدد الأنيق" : input.fitPreference === "RELAXED" ? "الواسع المريح" : "المظبوط المتوازن";

  return {
    recommendedSize: chosen,
    idealSize: bestOverall || idealAlpha,
    isIdealAvailable,
    confidence,
    bmi,
    fitNoteEn: `Calibrated for ${height} cm & ${weight} kg with a ${fitPrefLabelEn} silhouette.`,
    fitNoteAr: `مُعاير بدقة لطول ${height} سم ووزن ${weight} كجم بقصّة ${fitPrefLabelAr}.`,
  };
}
