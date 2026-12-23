import { NextRequest, NextResponse } from "next/server";
import { readCmsDb, writeCmsDb } from "@/lib/storage";
import { CmsCategory } from "@/lib/types";

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9а-яё]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || `cat-${Date.now().toString(36)}`
  );
}

export async function GET() {
  const db = await readCmsDb();
  return NextResponse.json({ categories: db.categories });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as Partial<CmsCategory>;
  if (!body.name?.ru) {
    return NextResponse.json({ error: "Category RU name is required" }, { status: 400 });
  }
  const db = await readCmsDb();
  const category: CmsCategory = {
    id: `cat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    slug: body.slug ? slugify(body.slug) : slugify(body.name.uz || body.name.ru),
    name: {
      ru: body.name.ru.trim(),
      uz: (body.name.uz || body.name.ru).trim(),
    },
    kind: body.kind || "product",
  };
  db.categories.push(category);
  await writeCmsDb(db);
  return NextResponse.json({ category, categories: db.categories }, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const body = (await request.json()) as CmsCategory;
  if (!body.id) {
    return NextResponse.json({ error: "Missing category id" }, { status: 400 });
  }
  const db = await readCmsDb();
  db.categories = db.categories.map((c) => (c.id === body.id ? { ...c, ...body } : c));
  await writeCmsDb(db);
  return NextResponse.json({ categories: db.categories });
}

export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  const db = await readCmsDb();
  db.categories = db.categories.filter((c) => c.id !== id);
  db.items = db.items.filter((i) => i.categoryId !== id);
  await writeCmsDb(db);
  return NextResponse.json({ categories: db.categories, items: db.items });
}
