export interface AtelierPillar {
  metricEn: string;
  metricAr: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  score: number;
}

export const DEFAULT_ATELIER_PILLARS: AtelierPillar[] = [
  {
    metricEn: "100% Noble Fibers",
    metricAr: "١٠٠٪ خامات طبيعية",
    titleEn: "Artisanal Silk & Wool",
    titleAr: "حرير وصوف فاخر",
    descEn: "Mulberry silk, double-faced virgin wool, and breathable linings selected for drape and longevity.",
    descAr: "حرير طبيعي وصوف فاخر وبطانات مريحة منتقاة بعناية لضمان انسيابية القطعة وعمرها الطويل.",
    score: 100,
  },
  {
    metricEn: "98% Fit Precision",
    metricAr: "٩٨٪ دقة المقاس",
    titleEn: "Anthropometric AI Sizing",
    titleAr: "معايرة ذكية للمقاس",
    descEn: "Real-time Height, Weight & Cut calibration predicts your ideal size across international standards.",
    descAr: "خوارزمية ذكية تحلل الطول والوزن وتفضيل القَصّة لترشيح المقاس الأدق لكِ فوراً.",
    score: 98,
  },
  {
    metricEn: "360° Interactive Styling",
    metricAr: "تنسيق تفاعلي متكامل",
    titleEn: "Curated Outfit Architecture",
    titleAr: "هندسة الإطلالة الكاملة",
    descEn: "Combine pieces from our Virtual Dressing Room and AI Stylist into one cohesive look.",
    descAr: "نسّقي إطلالتك الكاملة بين الفساتين والشنط والأحذية من غرفة الدريسينج بضغطة واحدة.",
    score: 96,
  },
];

export function parseAtelierPillars(raw?: string | null): AtelierPillar[] {
  if (!raw || !raw.trim()) return DEFAULT_ATELIER_PILLARS;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_ATELIER_PILLARS;
    return DEFAULT_ATELIER_PILLARS.map((def, idx) => {
      const p = (parsed[idx] ?? {}) as Partial<AtelierPillar>;
      const score = Number(p.score);
      return {
        metricEn: String(p.metricEn ?? def.metricEn),
        metricAr: String(p.metricAr ?? def.metricAr),
        titleEn: String(p.titleEn ?? def.titleEn),
        titleAr: String(p.titleAr ?? def.titleAr),
        descEn: String(p.descEn ?? def.descEn),
        descAr: String(p.descAr ?? def.descAr),
        score: Number.isFinite(score) ? Math.max(50, Math.min(100, Math.round(score))) : def.score,
      };
    });
  } catch {
    return DEFAULT_ATELIER_PILLARS;
  }
}
