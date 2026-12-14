"use client";

import { useState } from "react";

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
}

const POSITION_CLASS: Record<string, string> = {
  top: "object-top",
  center: "object-center",
  bottom: "object-bottom",
};

/**
 * Smart editorial image component:
 * - Graceful shimmer skeleton while loading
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
  loading = "lazy",
}: SmartImageProps) {
  const cleanSrc = src?.trim() || fallbackSrc;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  const activeSrc = failedSrc === cleanSrc ? fallbackSrc : cleanSrc;
  const isLoaded = loadedSrc === activeSrc || activeSrc.startsWith("data:");

  const posClass = POSITION_CLASS[focalPoint || "top"] || "object-top";
  const fitClass = fitMode === "contain" ? "object-contain bg-brand-ivory" : "object-cover";

  return (
    <div className={`relative overflow-hidden ${containerClassName}`}>
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-brand-beige-light via-brand-ivory to-brand-beige-dark/40 animate-pulse"
        />
      )}
      <img
        src={activeSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        onLoad={() => setLoadedSrc(activeSrc)}
        onError={() => {
          if (failedSrc !== cleanSrc) {
            setFailedSrc(cleanSrc);
          }
        }}
        className={`w-full h-full ${fitClass} ${posClass} transition-opacity duration-300 ${
          isLoaded ? "opacity-100" : "opacity-0"
        } ${className}`}
      />
    </div>
  );
}
