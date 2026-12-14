export type ImagePreset = "hero" | "banner" | "product" | "category" | "about";

const PRESET_BOUNDS: Record<ImagePreset, { maxWidth: number; maxHeight: number; quality: number }> = {
  hero: { maxWidth: 1920, maxHeight: 1200, quality: 0.9 },
  banner: { maxWidth: 1800, maxHeight: 1100, quality: 0.88 },
  product: { maxWidth: 1400, maxHeight: 1750, quality: 0.88 },
  category: { maxWidth: 1400, maxHeight: 1000, quality: 0.88 },
  about: { maxWidth: 1400, maxHeight: 1600, quality: 0.88 },
};

export interface ProcessedImage {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
  originalBytes: number;
  processedBytes: number;
  mimeType: string;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not decode image"));
    img.src = src;
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not encode image"));
    reader.readAsDataURL(blob);
  });
}

/**
 * Optimizes & resizes any uploaded image cleanly in the browser while preserving
 * exact original aspect ratio (never stretching or cropping content).
 */
export async function processImageFile(file: File, preset: ImagePreset = "product"): Promise<ProcessedImage> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file.");
  }

  const bounds = PRESET_BOUNDS[preset];
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImage(objectUrl);
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;

    const scale = Math.min(1, bounds.maxWidth / srcW, bounds.maxHeight / srcH);
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas image processor unavailable.");
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Try WebP first for superior quality-to-size ratio; fallback to JPEG
    const mimeType = "image/webp";
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (b) return resolve(b);
          canvas.toBlob(
            (jb) => (jb ? resolve(jb) : reject(new Error("Failed to export processed image"))),
            "image/jpeg",
            bounds.quality
          );
        },
        mimeType,
        bounds.quality
      );
    });

    const dataUrl = await blobToDataUrl(blob);

    return {
      blob,
      dataUrl,
      width: targetW,
      height: targetH,
      originalBytes: file.size,
      processedBytes: blob.size,
      mimeType: blob.type || mimeType,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
