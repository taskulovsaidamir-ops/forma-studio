"use client";

import React, { useMemo, useState } from "react";
import {
  FolderPlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { formatUzs } from "@/lib/styles";
import { CmsCategory, CmsDatabase, CmsItem, Lang } from "@/lib/types";

interface MiniCmsViewProps {
  cms: CmsDatabase;
  lang: Lang;
  onCmsChange: (next: CmsDatabase) => void;
}

export function MiniCmsView({ cms, lang, onCmsChange }: MiniCmsViewProps) {
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [showCatForm, setShowCatForm] = useState(false);
  const [catRu, setCatRu] = useState("");
  const [catUz, setCatUz] = useState("");
  const [catKind, setCatKind] = useState<CmsCategory["kind"]>("product");

  // Slide-over drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleRu, setTitleRu] = useState("");
  const [titleUz, setTitleUz] = useState("");
  const [summaryRu, setSummaryRu] = useState("");
  const [summaryUz, setSummaryUz] = useState("");
  const [bodyRu, setBodyRu] = useState("");
  const [bodyUz, setBodyUz] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [priceUzs, setPriceUzs] = useState("");
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [image, setImage] = useState("");
  const [uploading, setUploading] = useState(false);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cms.items.filter((item) => {
      if (selectedCat !== "all" && item.categoryId !== selectedCat) return false;
      if (!q) return true;
      return (
        item.title.ru.toLowerCase().includes(q) ||
        item.title.uz.toLowerCase().includes(q) ||
        item.summary.ru.toLowerCase().includes(q)
      );
    });
  }, [cms.items, search, selectedCat]);

  const openCreateDrawer = () => {
    setEditingId(null);
    setTitleRu("");
    setTitleUz("");
    setSummaryRu("");
    setSummaryUz("");
    setBodyRu("");
    setBodyUz("");
    setCategoryId(
      selectedCat !== "all" ? selectedCat : cms.categories[0]?.id ?? ""
    );
    setPriceUzs("");
    setStatus("published");
    setImage("");
    setDrawerOpen(true);
  };

  const openEditDrawer = (item: CmsItem) => {
    setEditingId(item.id);
    setTitleRu(item.title.ru);
    setTitleUz(item.title.uz);
    setSummaryRu(item.summary.ru);
    setSummaryUz(item.summary.uz);
    setBodyRu(item.body.ru);
    setBodyUz(item.body.uz);
    setCategoryId(item.categoryId);
    setPriceUzs(typeof item.priceUzs === "number" ? String(item.priceUzs) : "");
    setStatus(item.status);
    setImage(item.image || "");
    setDrawerOpen(true);
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catRu.trim()) return;
    const res = await fetch("/api/cms/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: { ru: catRu.trim(), uz: (catUz || catRu).trim() },
        kind: catKind,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        category: CmsCategory;
        categories: CmsCategory[];
      };
      onCmsChange({ ...cms, categories: data.categories });
      setSelectedCat(data.category.id);
      setCatRu("");
      setCatUz("");
      setShowCatForm(false);
    }
  };

  const handleUploadImage = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string };
      if (res.ok && data.url) {
        setImage(data.url);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleRu.trim() || !categoryId) return;
    const parsedPrice = priceUzs.trim() ? Number(priceUzs.replace(/\s+/g, "")) : undefined;
    const payload = {
      id: editingId ?? undefined,
      categoryId,
      status,
      title: { ru: titleRu.trim(), uz: (titleUz || titleRu).trim() },
      summary: { ru: summaryRu.trim(), uz: (summaryUz || summaryRu).trim() },
      body: { ru: (bodyRu || summaryRu).trim(), uz: (bodyUz || summaryUz || bodyRu).trim() },
      priceUzs: parsedPrice !== undefined && !Number.isNaN(parsedPrice) ? parsedPrice : undefined,
      image: image || undefined,
    };

    const res = await fetch("/api/cms/items", {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as { items: CmsItem[] };
      onCmsChange({ ...cms, items: data.items });
      setDrawerOpen(false);
    }
  };

  const handleToggleStatus = async (item: CmsItem) => {
    const nextItem: CmsItem = {
      ...item,
      status: item.status === "published" ? "draft" : "published",
    };
    const res = await fetch("/api/cms/items", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nextItem),
    });
    if (res.ok) {
      const data = (await res.json()) as { items: CmsItem[] };
      onCmsChange({ ...cms, items: data.items });
    }
  };

  const handleDeleteItem = async (id: string) => {
    const res = await fetch(`/api/cms/items?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const data = (await res.json()) as { items: CmsItem[] };
      onCmsChange({ ...cms, items: data.items });
    }
  };

  const catNameMap = useMemo(() => {
    const map = new Map<string, CmsCategory>();
    for (const c of cms.categories) map.set(c.id, c);
    return map;
  }, [cms.categories]);

  return (
    <div className="flex-1 min-h-0 flex bg-[#0E1013] relative">
      {/* Main Editorial Registry */}
      <div className="flex-1 min-w-0 flex flex-col min-h-0">
        {/* Toolbar */}
        <div className="px-6 py-4 border-b border-[#262A33] bg-[#14161A] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <h1 className="text-[16px] font-bold text-white tracking-tight">
              Мини-CMS — Категории, товары (UZS) и публикации
            </h1>
            <p className="text-[12px] text-[#9CA3AF]">
              Опубликованные записи синхронизируются с витриной на холсте и выгружаются в{" "}
              <span className="font-mono-num text-[#E85D2A]">items/*.html</span>.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="cms-new-category-btn"
              onClick={() => setShowCatForm((v) => !v)}
              className="px-3 py-1.5 rounded-md bg-[#1A1D23] hover:bg-[#22262E] border border-[#262A33] text-[12px] font-semibold text-[#D1D5DB] flex items-center gap-1.5 cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5 text-[#E85D2A]" />
              <span>Новая категория</span>
            </button>
            <button
              type="button"
              data-testid="cms-new-item-btn"
              onClick={openCreateDrawer}
              className="px-3 py-1.5 rounded-md bg-[#E85D2A] hover:bg-[#F26B3A] text-white text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Новый товар / запись</span>
            </button>
          </div>
        </div>

        {/* Inline Category Creator */}
        {showCatForm && (
          <form
            onSubmit={handleCreateCategory}
            data-testid="cms-category-form"
            className="px-6 py-3 bg-[#1A1D23] border-b border-[#262A33] flex flex-wrap items-end gap-3 shrink-0"
          >
            <div className="space-y-1">
              <label className="block text-[11px] text-[#9CA3AF]">Название (RU)</label>
              <input
                type="text"
                data-testid="cms-cat-ru"
                required
                value={catRu}
                onChange={(e) => setCatRu(e.target.value)}
                placeholder="Например: Электроника"
                className="bg-[#0E1013] border border-[#262A33] focus:border-[#E85D2A] rounded px-2.5 py-1.5 text-[12px] text-white outline-none w-52"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] text-[#9CA3AF]">Название (UZ)</label>
              <input
                type="text"
                data-testid="cms-cat-uz"
                value={catUz}
                onChange={(e) => setCatUz(e.target.value)}
                placeholder="Masalan: Elektronika"
                className="bg-[#0E1013] border border-[#262A33] focus:border-[#E85D2A] rounded px-2.5 py-1.5 text-[12px] text-white outline-none w-52"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] text-[#9CA3AF]">Тип</label>
              <select
                data-testid="cms-cat-kind"
                value={catKind}
                onChange={(e) => setCatKind(e.target.value as CmsCategory["kind"])}
                className="bg-[#0E1013] border border-[#262A33] rounded px-2.5 py-1.5 text-[12px] text-white outline-none"
              >
                <option value="product">Товары (UZS)</option>
                <option value="news">Новости / Статьи</option>
                <option value="service">Услуги</option>
              </select>
            </div>
            <button
              type="submit"
              data-testid="cms-cat-submit"
              className="px-3.5 py-1.5 rounded bg-[#E85D2A] hover:bg-[#F26B3A] text-white text-[12px] font-semibold cursor-pointer"
            >
              Создать
            </button>
          </form>
        )}

        {/* Filters Row */}
        <div className="px-6 py-3 border-b border-[#262A33] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCat("all")}
              className={`px-2.5 py-1 rounded-md text-[12px] font-medium cursor-pointer transition-colors ${
                selectedCat === "all"
                  ? "bg-[#E85D2A] text-white"
                  : "bg-[#1A1D23] text-[#9CA3AF] hover:text-white border border-[#262A33]"
              }`}
            >
              Все ({cms.items.length})
            </button>
            {cms.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                data-testid={`cms-filter-${cat.slug}`}
                onClick={() => setSelectedCat(cat.id)}
                className={`px-2.5 py-1 rounded-md text-[12px] font-medium cursor-pointer transition-colors ${
                  selectedCat === cat.id
                    ? "bg-[#E85D2A] text-white"
                    : "bg-[#1A1D23] text-[#9CA3AF] hover:text-white border border-[#262A33]"
                }`}
              >
                {cat.name[lang] || cat.name.ru}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по названию…"
              className="bg-[#14161A] border border-[#262A33] focus:border-[#E85D2A] rounded-md pl-8 pr-3 py-1.5 text-[12px] text-white outline-none w-60"
            />
          </div>
        </div>

        {/* Table Registry */}
        <div className="flex-1 min-h-0 studio-scroll px-6 py-4">
          <div className="rounded-lg border border-[#262A33] bg-[#14161A] overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#262A33] text-[10px] uppercase tracking-wider text-[#6B7280] bg-[#1A1D23]">
                  <th className="py-2.5 px-4 font-semibold">Запись / Товар</th>
                  <th className="py-2.5 px-4 font-semibold">Категория</th>
                  <th className="py-2.5 px-4 font-semibold">Цена (UZS)</th>
                  <th className="py-2.5 px-4 font-semibold">Статус</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Действия</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262A33] text-[13px]">
                {filteredItems.map((item) => {
                  const cat = catNameMap.get(item.categoryId);
                  return (
                    <tr
                      key={item.id}
                      data-testid={`cms-row-${item.slug}`}
                      className="hover:bg-[#1A1D23]/70 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title.ru}
                              className="w-11 h-8 rounded object-cover border border-[#262A33] shrink-0"
                            />
                          ) : (
                            <div className="w-11 h-8 rounded bg-[#0E1013] border border-[#262A33] shrink-0" />
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold text-[#F3F4F6] truncate">
                              {item.title[lang] || item.title.ru}
                            </div>
                            <div className="text-[11px] font-mono-num text-[#6B7280]">
                              items/{item.slug}.html
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[12px] text-[#9CA3AF]">
                        {cat ? cat.name[lang] || cat.name.ru : "—"}
                      </td>
                      <td className="py-3 px-4 font-mono-num text-[12px] font-semibold text-[#F3F4F6]">
                        {typeof item.priceUzs === "number" ? formatUzs(item.priceUzs) : "—"}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(item)}
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                            item.status === "published"
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                              : "bg-[#262A33] text-[#9CA3AF] border border-[#343A46]"
                          }`}
                        >
                          {item.status === "published" ? "Опубликовано" : "Черновик"}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditDrawer(item)}
                            className="p-1.5 rounded text-[#9CA3AF] hover:text-white hover:bg-[#22262E] cursor-pointer"
                            title="Редактировать"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item.id)}
                            className="p-1.5 rounded text-[#9CA3AF] hover:text-red-400 hover:bg-[#22262E] cursor-pointer"
                            title="Удалить"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Right Slide-Over Drawer */}
      {drawerOpen && (
        <div
          data-testid="cms-item-drawer"
          className="w-[420px] shrink-0 bg-[#14161A] border-l border-[#343A46] flex flex-col min-h-0 shadow-2xl"
        >
          <div className="px-4 py-3 border-b border-[#262A33] flex items-center justify-between shrink-0">
            <h2 className="text-[14px] font-bold text-white">
              {editingId ? "Редактировать запись" : "Новый товар / запись"}
            </h2>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="p-1 text-[#9CA3AF] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSaveItem} className="flex-1 min-h-0 studio-scroll p-4 space-y-3">
            <div className="space-y-1">
              <label className="text-[11px] text-[#9CA3AF]">Категория</label>
              <select
                data-testid="cms-item-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="w-full bg-[#0E1013] border border-[#262A33] rounded px-2.5 py-2 text-[12px] text-white outline-none"
              >
                {cms.categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name.ru} ({cat.kind})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] text-[#9CA3AF]">Название (RU) *</label>
                <input
                  type="text"
                  data-testid="cms-item-title-ru"
                  required
                  value={titleRu}
                  onChange={(e) => setTitleRu(e.target.value)}
                  className="w-full bg-[#0E1013] border border-[#262A33] focus:border-[#E85D2A] rounded px-2.5 py-1.5 text-[12px] text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-[#9CA3AF]">Название (UZ)</label>
                <input
                  type="text"
                  data-testid="cms-item-title-uz"
                  value={titleUz}
                  onChange={(e) => setTitleUz(e.target.value)}
                  className="w-full bg-[#0E1013] border border-[#262A33] focus:border-[#E85D2A] rounded px-2.5 py-1.5 text-[12px] text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] text-[#9CA3AF]">Цена в UZS</label>
                <input
                  type="number"
                  data-testid="cms-item-price"
                  value={priceUzs}
                  onChange={(e) => setPriceUzs(e.target.value)}
                  placeholder="1450000"
                  className="w-full bg-[#0E1013] border border-[#262A33] focus:border-[#E85D2A] rounded px-2.5 py-1.5 text-[12px] font-mono-num text-white outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-[#9CA3AF]">Статус</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "published" | "draft")}
                  className="w-full bg-[#0E1013] border border-[#262A33] rounded px-2.5 py-1.5 text-[12px] text-white outline-none"
                >
                  <option value="published">Опубликовано</option>
                  <option value="draft">Черновик</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] text-[#9CA3AF]">Краткое описание (RU)</label>
              <textarea
                rows={2}
                data-testid="cms-item-summary-ru"
                value={summaryRu}
                onChange={(e) => setSummaryRu(e.target.value)}
                className="w-full bg-[#0E1013] border border-[#262A33] focus:border-[#E85D2A] rounded px-2.5 py-1.5 text-[12px] text-white outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] text-[#9CA3AF]">Краткое описание (UZ)</label>
              <textarea
                rows={2}
                data-testid="cms-item-summary-uz"
                value={summaryUz}
                onChange={(e) => setSummaryUz(e.target.value)}
                className="w-full bg-[#0E1013] border border-[#262A33] focus:border-[#E85D2A] rounded px-2.5 py-1.5 text-[12px] text-white outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] text-[#9CA3AF]">Фото (авто-сжатие в WebP)</label>
              {image && (
                <img
                  src={image}
                  alt="Preview"
                  className="w-full h-32 object-cover rounded border border-[#262A33]"
                />
              )}
              <label className="flex items-center justify-center gap-2 py-2 px-3 rounded bg-[#1A1D23] hover:bg-[#22262E] border border-[#262A33] text-[12px] text-white cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#E85D2A]" />
                <span>{uploading ? "Сжатие в WebP…" : "Загрузить изображение"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadImage(f);
                  }}
                />
              </label>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="px-3 py-1.5 rounded bg-[#1A1D23] text-[12px] text-[#D1D5DB] cursor-pointer"
              >
                Отмена
              </button>
              <button
                type="submit"
                data-testid="cms-item-save"
                className="px-4 py-1.5 rounded bg-[#E85D2A] hover:bg-[#F26B3A] text-white text-[12px] font-semibold cursor-pointer"
              >
                Сохранить
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
