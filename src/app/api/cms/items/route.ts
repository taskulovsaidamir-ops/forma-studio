import { NextRequest, NextResponse } from "next/server";
import { readCmsDb, writeCmsDb } from "@/lib/storage";
import { CmsItem } from "@/lib/types";

function slugifyAscii(input: string): string {
  const translit: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh", з: "z",
    и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r",
    с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "sch",
    ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  };
  const converted = input
    .toLowerCase()
    .split("")
    .map((ch) => (ch in translit ? translit[ch] : ch))
    .join("");
  return (
    converted
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 56) || `item-${Date.now().toString(36)}`
  );
}

export async function GET() {
  const db = await readCmsDb();
  return NextResponse.json({ items: db.items, categories: db.categories });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as Partial<CmsItem>;
  if (!body.title?.ru || !body.categoryId) {
    return NextResponse.json(
      { error: "Title (RU) and categoryId are required" },
      { status: 400 }
    );
  }
  const db = await readCmsDb();
  const baseSlug = slugifyAscii(body.slug || body.title.uz || body.title.ru);
  const uniqueSlug = db.items.some((i) => i.slug === baseSlug)
    ? `${baseSlug}-${Date.now().toString(36).slice(-4)}`
    : baseSlug;

  const item: CmsItem = {
    id: `item-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    slug: uniqueSlug,
    categoryId: body.categoryId,
    status: body.status || "published",
    title: {
      ru: body.title.ru.trim(),
      uz: (body.title.uz || body.title.ru).trim(),
    },
    summary: {
      ru: (body.summary?.ru || "").trim(),
      uz: (body.summary?.uz || body.summary?.ru || "").trim(),
    },
    body: {
      ru: (body.body?.ru || body.summary?.ru || "").trim(),
      uz: (body.body?.uz || body.summary?.uz || body.body?.ru || "").trim(),
    },
    priceUzs: typeof body.priceUzs === "number" ? body.priceUzs : undefined,
    image: body.image || undefined,
    badge: body.badge,
    createdAt: new Date().toISOString(),
  };

  db.items.unshift(item);
  await writeCmsDb(db);
  return NextResponse.json({ item, items: db.items }, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const body = (await request.json()) as CmsItem;
  if (!body.id) {
    return NextResponse.json({ error: "Missing item id" }, { status: 400 });
  }
  const db = await readCmsDb();
  db.items = db.items.map((item) => (item.id === body.id ? { ...item, ...body } : item));
  await writeCmsDb(db);
  return NextResponse.json({ items: db.items });
}

export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  const db = await readCmsDb();
  db.items = db.items.filter((item) => item.id !== id);
  await writeCmsDb(db);
  return NextResponse.json({ items: db.items });
}
