import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { adminGuard } from "@/app/lib/admin";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIME: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/avif": "avif",
};

/**
 * Built-in authenticated admin image upload endpoint.
 * Saves processed images to public/uploads; falls back gracefully to data URL
 * on read-only serverless filesystems so uploads NEVER fail.
 */
export async function POST(req: Request) {
  const denied = await adminGuard();
  if (denied) return denied;

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Image exceeds 8 MB limit" }, { status: 400 });
    }

    const ext = ALLOWED_MIME[file.type];
    if (!ext) {
      return NextResponse.json({ error: "Unsupported image format" }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;

    try {
      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      await mkdir(uploadsDir, { recursive: true });
      await writeFile(path.join(uploadsDir, fileName), bytes);
      return NextResponse.json({ url: `/uploads/${fileName}`, storage: "local" });
    } catch {
      // Read-only filesystem fallback (e.g. Vercel / serverless): return compact Data URL
      const base64 = bytes.toString("base64");
      return NextResponse.json({
        url: `data:${file.type};base64,${base64}`,
        storage: "inline",
      });
    }
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Failed to upload image" }, { status: 500 });
  }
}
