"use client";

import { useEffect, useRef, useState } from "react";

export type ImageFocalPoint = "top" | "center" | "bottom";
export type ImageFitMode = "cover" | "contain";

interface SmartImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  containerClassName?: string;
  focalPoint?: ImageFocalPoint | string | null;
  fitMode?: ImageFitMode | string | null;
  fallbackSrc?: string;
  loading?: "lazy" | "eager";
  priority?: boolean;
}

const POSITION_CLASS: Record<string, string> = {
  top: "object-top",
  center: "object-center",
  bottom: "object-bottom",
};

/**
 * Smart editorial image component:
 * - Renders immediately on frame 1 (no SSR onLoad opacity-0 race condition)
 * - Clean error fallback (never renders a broken browser icon)
 * - Focal point & fit mode support so portraits/dresses/banners never clip awkwardly
 */
export default function SmartImage({
  src,
  alt,
  className = "",
  containerClassName = "",
  focalPoint = "top",
  fitMode = "cover",
  fallbackSrc = "/images/cat-dresses.jpg",
  loading = "eager",
  priority = false,
}: SmartImageProps) {
  const cleanSrc = src?.trim() || fallbackSrc;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const activeSrc = failedSrc === cleanSrc ? fallbackSrc : cleanSrc;

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0 && failedSrc !== cleanSrc) {
      setFailedSrc(cleanSrc);
    }
  }, [cleanSrc, failedSrc]);

  const posClass = POSITION_CLASS[focalPoint || "top"] || "object-top";
  const fitClass = fitMode === "contain" ? "object-contain bg-brand-ivory" : "object-cover";

  return (
    <div className={`relative overflow-hidden bg-brand-beige-light ${containerClassName}`}>
      <img
        ref={imgRef}
        src={activeSrc}
        alt={alt}
        loading={priority ? "eager" : loading}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onError={() => {
          if (failedSrc !== cleanSrc) {
            setFailedSrc(cleanSrc);
          }
        }}
        className={`w-full h-full ${fitClass} ${posClass} ${className}`}
      />
    </div>
  );
}
