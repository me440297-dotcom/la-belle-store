"use client";

import { useRef, useState } from "react";
import { Plus, Trash2, ArrowUp, ArrowDown, Star, UploadCloud } from "lucide-react";
import ImageUploader, { uploadProcessedFile } from "@/app/components/ImageUploader";

export type EditableImage = {
  url: string;
  color: string;
  focalPoint?: "top" | "center" | "bottom";
  fitMode?: "cover" | "contain";
};

type Props = {
  images: EditableImage[];
  colors: string[];
  onChange: (images: EditableImage[]) => void;
};

export default function ProductImagesEditor({ images, colors, onChange }: Props) {
  const batchRef = useRef<HTMLInputElement | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);

  const update = (i: number, patch: Partial<EditableImage>) =>
    onChange(images.map((img, idx) => (idx === i ? { ...img, ...patch } : img)));

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const makeMain = (i: number) => {
    if (i === 0) return;
    const next = [...images];
    const [item] = next.splice(i, 1);
    next.unshift(item);
    onChange(next);
  };

  const handleBatchUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBatchBusy(true);
    try {
      const uploaded: EditableImage[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) continue;
        const res = await uploadProcessedFile(file, "product");
        uploaded.push({ url: res.url, color: "", focalPoint: "top", fitMode: "cover" });
      }
      if (uploaded.length > 0) {
        const cleanedExisting = images.filter((i) => i.url.trim() !== "");
        onChange([...cleanedExisting, ...uploaded]);
      }
    } catch (e) {
      alert(e instanceof Error ? e.message : "Batch upload failed");
    } finally {
      setBatchBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Multi-file quick dropzone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleBatchUpload(e.dataTransfer.files);
        }}
        className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center bg-gray-50/70 hover:border-black transition"
      >
        <UploadCloud className="w-6 h-6 mx-auto text-gray-500 mb-1" />
        <p className="text-xs text-gray-600 mb-2">
          Drag & drop multiple product photos here, or select files from your device (auto-optimized to crisp WebP)
        </p>
        <button
          type="button"
          disabled={batchBusy}
          onClick={() => batchRef.current?.click()}
          className="text-xs font-semibold bg-white border border-gray-300 px-3 py-1.5 rounded hover:bg-gray-100 disabled:opacity-50"
        >
          {batchBusy ? "Processing & Uploading..." : "Select Multiple Photos"}
        </button>
        <input
          ref={batchRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            handleBatchUpload(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {images.map((img, i) => (
        <div key={i} className="border border-gray-200 rounded-lg p-4 bg-gray-50 space-y-3">
          <div className="flex items-center justify-between text-xs text-gray-600">
            <div className="flex items-center gap-2">
              <span className={`font-semibold ${i === 0 ? "text-black" : "text-gray-500"}`}>
                {i === 0 ? "★ Main Cover Image" : `Gallery Image #${i + 1}`}
              </span>
              {i > 0 && (
                <button
                  type="button"
                  onClick={() => makeMain(i)}
                  className="inline-flex items-center gap-1 text-[11px] text-amber-700 hover:underline"
                >
                  <Star className="w-3 h-3" /> Set as Main
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                aria-label="Move up"
                className="p-1 rounded hover:bg-gray-200 disabled:opacity-30"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === images.length - 1}
                aria-label="Move down"
                className="p-1 rounded hover:bg-gray-200 disabled:opacity-30"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={() => onChange(images.filter((_, idx) => idx !== i))}
                  aria-label="Remove image"
                  className="p-1 rounded text-red-500 hover:bg-red-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <ImageUploader
            value={img.url}
            preset="product"
            allowClear={false}
            focalPoint={img.focalPoint || "top"}
            onFocalPointChange={(focalPoint) => update(i, { focalPoint })}
            onChange={(url) => update(i, { url })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-gray-500 mb-1">Linked Color</label>
              <select
                value={img.color}
                onChange={(e) => update(i, { color: e.target.value })}
                className="w-full border border-gray-200 p-2 rounded text-xs bg-white"
              >
                <option value="">All colors (Shared)</option>
                {colors.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
                {img.color && !colors.includes(img.color) && (
                  <option value={img.color}>{img.color} (custom)</option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-gray-500 mb-1">Display Framing</label>
              <select
                value={img.fitMode || "cover"}
                onChange={(e) => update(i, { fitMode: e.target.value as "cover" | "contain" })}
                className="w-full border border-gray-200 p-2 rounded text-xs bg-white"
              >
                <option value="cover">Editorial Fill (Smart Crop)</option>
                <option value="contain">Show 100% Full Image (No Crop)</option>
              </select>
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...images, { url: "", color: "", focalPoint: "top", fitMode: "cover" }])}
        className="flex items-center gap-2 text-xs font-semibold border border-dashed border-gray-300 rounded-lg px-4 py-2.5 hover:bg-gray-50 hover:border-black transition"
      >
        <Plus className="w-4 h-4" /> Add another image slot
      </button>
    </div>
  );
}
