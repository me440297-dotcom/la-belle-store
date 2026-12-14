"use client";

import { useRef, useState } from "react";
import { Upload, X, Sparkles, Link2 } from "lucide-react";
import { formatBytes, ImagePreset, processImageFile } from "@/app/lib/imageProcessor";

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

type Props = {
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  preset?: ImagePreset;
  allowClear?: boolean;
  focalPoint?: string;
  onFocalPointChange?: (pos: "top" | "center" | "bottom") => void;
};

export async function uploadProcessedFile(
  file: File,
  preset: ImagePreset = "product"
): Promise<{ url: string; meta: string }> {
  const processed = await processImageFile(file, preset);
  const uploadFile = new File([processed.blob], `img-${Date.now()}.webp`, {
    type: processed.mimeType,
  });

  if (CLOUD && PRESET) {
    const fd = new FormData();
    fd.append("file", uploadFile);
    fd.append("upload_preset", PRESET);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    if (!res.ok || !data.secure_url) {
      throw new Error(data?.error?.message || "Cloudinary upload failed");
    }
    return {
      url: data.secure_url,
      meta: `${processed.width}×${processed.height} • ${formatBytes(processed.originalBytes)} → ${formatBytes(processed.processedBytes)}`,
    };
  }

  const fd = new FormData();
  fd.append("file", uploadFile);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) {
    throw new Error(data?.error || "Upload failed");
  }
  return {
    url: data.url,
    meta: `${processed.width}×${processed.height} • ${formatBytes(processed.originalBytes)} → ${formatBytes(processed.processedBytes)}`,
  };
}

export default function ImageUploader({
  value,
  onChange,
  placeholder = "https://... or /images/...",
  preset = "product",
  allowClear = true,
  focalPoint,
  onFocalPointChange,
}: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [meta, setMeta] = useState("");
  const [error, setError] = useState("");

  const handleFile = async (file: File) => {
    setError("");
    setMeta("");
    if (!file.type.startsWith("image/")) {
      setError("Please choose a valid image file.");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setError("Source image is larger than 20 MB.");
      return;
    }

    setUploading(true);
    try {
      const result = await uploadProcessedFile(file, preset);
      onChange(result.url);
      setMeta(result.meta);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f) handleFile(f);
        }}
        className={`flex flex-col sm:flex-row gap-3 items-start p-3 rounded-lg border transition ${
          dragging ? "border-black bg-amber-50/40" : "border-gray-200 bg-white"
        }`}
      >
        <div className="relative w-20 h-24 rounded-md border bg-brand-beige-light overflow-hidden shrink-0">
          {value ? (
            <>
              <img
                src={value}
                alt="Preview"
                className={`w-full h-full object-cover ${
                  focalPoint === "top" ? "object-top" : focalPoint === "bottom" ? "object-bottom" : "object-center"
                }`}
              />
              {allowClear && (
                <button
                  type="button"
                  onClick={() => {
                    onChange("");
                    setMeta("");
                  }}
                  title="Remove image"
                  className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-0.5 hover:bg-black"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-300 text-[10px] text-center px-1">
              No image
            </div>
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <div className="relative">
            <Link2 className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              dir="ltr"
              className="w-full border border-gray-200 pl-8 pr-2 py-2 rounded-md text-xs font-mono focus:outline-none focus:border-black"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 text-xs font-medium bg-black text-white rounded-md px-3 py-1.5 hover:bg-gray-800 disabled:opacity-60 transition"
            >
              <Upload className="w-3.5 h-3.5" />
              {uploading ? "Optimizing & Uploading..." : "Upload / Drop Image"}
            </button>

            <span className="inline-flex items-center gap-1 text-[11px] text-gray-500">
              <Sparkles className="w-3 h-3 text-amber-600" />
              Auto-optimized WebP
            </span>

            {onFocalPointChange && (
              <select
                value={focalPoint || "center"}
                onChange={(e) => onFocalPointChange(e.target.value as "top" | "center" | "bottom")}
                className="text-xs border border-gray-200 rounded-md px-2 py-1 bg-white ml-auto"
                title="Image framing focus"
              >
                <option value="top">Focus: Top (Faces/Heads)</option>
                <option value="center">Focus: Center</option>
                <option value="bottom">Focus: Bottom</option>
              </select>
            )}
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = "";
            }}
          />

          {meta && <p className="text-[11px] text-emerald-700 font-medium">{meta}</p>}
          {error && <p className="text-[11px] text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
