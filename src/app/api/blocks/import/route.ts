import { NextRequest, NextResponse } from "next/server";
import { readChromeBlocks, writeChromeBlocks } from "@/lib/storage";
import { extractDataFieldsFromHtml } from "@/lib/translate";
import { ChromeBlockImport, LocalizedText } from "@/lib/types";

function corsHeaders() {
  const origin = process.env.CHROME_IMPORT_CORS_ORIGIN || "*";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
  };
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(),
  });
}

export async function GET() {
  const blocks = await readChromeBlocks();
  return NextResponse.json({ blocks }, { headers: corsHeaders() });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: string;
      html?: string;
      css?: string;
      designPrompt?: string;
      sourceUrl?: string;
      autoTranslate?: boolean;
      fields?: Record<string, string | LocalizedText>;
    };

    if (!body.html || typeof body.html !== "string") {
      return NextResponse.json(
        { error: "Missing required 'html' field" },
        { status: 400, headers: corsHeaders() }
      );
    }

    const autoTranslate = Boolean(body.autoTranslate);
    const extractedFields = extractDataFieldsFromHtml(
      body.html,
      autoTranslate,
      body.fields
    );

    const newImport: ChromeBlockImport = {
      id: `chr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name: (body.name || "Chrome Block").trim(),
      html: body.html,
      css: body.css || "",
      designPrompt: body.designPrompt || "",
      sourceUrl: body.sourceUrl || "",
      fields: extractedFields,
      createdAt: new Date().toISOString(),
    };

    const existing = await readChromeBlocks();
    const updated = [newImport, ...existing];
    await writeChromeBlocks(updated);

    return NextResponse.json(
      { ok: true, block: newImport },
      { status: 201, headers: corsHeaders() }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to import block" },
      { status: 500, headers: corsHeaders() }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400, headers: corsHeaders() });
  }
  const existing = await readChromeBlocks();
  const next = existing.filter((b) => b.id !== id);
  await writeChromeBlocks(next);
  return NextResponse.json({ ok: true, blocks: next }, { headers: corsHeaders() });
}
