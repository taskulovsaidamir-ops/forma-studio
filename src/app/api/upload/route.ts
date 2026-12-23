import fs from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { ensureUploadsDir } from "@/lib/storage";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const inputBuffer = Buffer.from(arrayBuffer);

    const webpBuffer = await sharp(inputBuffer)
      .rotate()
      .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();

    const meta = await sharp(webpBuffer).metadata();
    const uploadsDir = await ensureUploadsDir();
    const baseName = file.name
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .slice(0, 32) || "image";
    const filename = `${baseName}-${Date.now().toString(36)}.webp`;
    const filePath = path.join(uploadsDir, filename);

    await fs.writeFile(filePath, webpBuffer);

    return NextResponse.json({
      url: `/api/uploads/${filename}`,
      filename,
      width: meta.width ?? 0,
      height: meta.height ?? 0,
      size: webpBuffer.length,
      format: "webp",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to process image" },
      { status: 500 }
    );
  }
}
