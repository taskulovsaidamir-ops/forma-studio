"use client";

import React, { useState } from "react";
import {
  Chrome,
  Eye,
  EyeOff,
  Layers,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { BlockType, ChromeBlockImport, Lang, SiteBlock } from "@/lib/types";

interface LeftSidebarProps {
  blocks: SiteBlock[];
  selectedBlockId: string | null;
  onSelectBlock: (id: string) => void;
  onAddStandardBlock: (type: BlockType) => void;
  onToggleHidden: (id: string) => void;
  chromeImports: ChromeBlockImport[];
  onRefreshChromeImports: () => void;
  onAddChromeBlock: (imp: ChromeBlockImport) => void;
  onDeleteChromeImport: (id: string) => void;
  lang: Lang;
}

const STANDARD_LIBRARY: {
  type: BlockType;
  title: string;
  subtitle: string;
  svg: React.ReactNode;
}[] = [
  {
    type: "hero",
    title: "Обложка (Hero)",
    subtitle: "Заголовок, CTA и медиа",
    svg: (
      <svg viewBox="0 0 80 42" className="w-full h-10">
        <rect x="4" y="6" width="32" height="5" rx="1" fill="#E85D2A" />
        <rect x="4" y="15" width="38" height="3" rx="1" fill="#6B7280" />
        <rect x="4" y="21" width="28" height="3" rx="1" fill="#4B5563" />
        <rect x="4" y="29" width="18" height="6" rx="2" fill="#9CA3AF" />
        <rect x="48" y="6" width="28" height="30" rx="3" fill="#262A33" stroke="#343A46" />
      </svg>
    ),
  },
  {
    type: "features",
    title: "Преимущества",
    subtitle: "Сетка карточек 1–4 кол.",
    svg: (
      <svg viewBox="0 0 80 42" className="w-full h-10">
        <rect x="4" y="5" width="26" height="4" rx="1" fill="#9CA3AF" />
        <rect x="4" y="14" width="22" height="22" rx="2" fill="#262A33" stroke="#343A46" />
        <rect x="29" y="14" width="22" height="22" rx="2" fill="#262A33" stroke="#343A46" />
        <rect x="54" y="14" width="22" height="22" rx="2" fill="#262A33" stroke="#343A46" />
      </svg>
    ),
  },
  {
    type: "catalog",
    title: "Каталог (UZS)",
    subtitle: "Товары из Мини-CMS",
    svg: (
      <svg viewBox="0 0 80 42" className="w-full h-10">
        <rect x="4" y="6" width="22" height="16" rx="2" fill="#262A33" stroke="#343A46" />
        <rect x="4" y="25" width="14" height="3" rx="1" fill="#E85D2A" />
        <rect x="29" y="6" width="22" height="16" rx="2" fill="#262A33" stroke="#343A46" />
        <rect x="29" y="25" width="14" height="3" rx="1" fill="#E85D2A" />
        <rect x="54" y="6" width="22" height="16" rx="2" fill="#262A33" stroke="#343A46" />
        <rect x="54" y="25" width="14" height="3" rx="1" fill="#E85D2A" />
      </svg>
    ),
  },
  {
    type: "news",
    title: "Лента новостей",
    subtitle: "Статьи из Мини-CMS",
    svg: (
      <svg viewBox="0 0 80 42" className="w-full h-10">
        <rect x="4" y="6" width="34" height="16" rx="2" fill="#262A33" stroke="#343A46" />
        <rect x="4" y="26" width="30" height="3" rx="1" fill="#9CA3AF" />
        <rect x="42" y="6" width="34" height="16" rx="2" fill="#262A33" stroke="#343A46" />
        <rect x="42" y="26" width="30" height="3" rx="1" fill="#9CA3AF" />
      </svg>
    ),
  },
  {
    type: "text-media",
    title: "Текст + Медиа",
    subtitle: "2 колонки / смена сторон",
    svg: (
      <svg viewBox="0 0 80 42" className="w-full h-10">
        <rect x="4" y="6" width="30" height="30" rx="3" fill="#262A33" stroke="#343A46" />
        <rect x="40" y="9" width="34" height="4" rx="1" fill="#9CA3AF" />
        <rect x="40" y="17" width="36" height="3" rx="1" fill="#4B5563" />
        <rect x="40" y="23" width="28" height="3" rx="1" fill="#4B5563" />
      </svg>
    ),
  },
  {
    type: "stats",
    title: "Цифры / Метрики",
    subtitle: "Ключевые показатели",
    svg: (
      <svg viewBox="0 0 80 42" className="w-full h-10">
        <rect x="4" y="10" width="22" height="22" rx="2" fill="#1A1D23" stroke="#343A46" />
        <rect x="8" y="15" width="12" height="5" rx="1" fill="#E85D2A" />
        <rect x="29" y="10" width="22" height="22" rx="2" fill="#1A1D23" stroke="#343A46" />
        <rect x="33" y="15" width="12" height="5" rx="1" fill="#E85D2A" />
        <rect x="54" y="10" width="22" height="22" rx="2" fill="#1A1D23" stroke="#343A46" />
        <rect x="58" y="15" width="12" height="5" rx="1" fill="#E85D2A" />
      </svg>
    ),
  },
  {
    type: "cta",
    title: "Призыв (CTA)",
    subtitle: "Конверсионный баннер",
    svg: (
      <svg viewBox="0 0 80 42" className="w-full h-10">
        <rect x="6" y="6" width="68" height="30" rx="4" fill="#262A33" stroke="#E85D2A" />
        <rect x="20" y="13" width="40" height="4" rx="1" fill="#F3F4F6" />
        <rect x="28" y="23" width="24" height="6" rx="2" fill="#E85D2A" />
      </svg>
    ),
  },
  {
    type: "footer",
    title: "Подвал (Footer)",
    subtitle: "Копирайт и реквизиты",
    svg: (
      <svg viewBox="0 0 80 42" className="w-full h-10">
        <line x1="4" y1="16" x2="76" y2="16" stroke="#343A46" strokeWidth="1" />
        <rect x="4" y="23" width="38" height="3" rx="1" fill="#6B7280" />
        <rect x="60" y="23" width="16" height="3" rx="1" fill="#4B5563" />
      </svg>
    ),
  },
];

export function LeftSidebar({
  blocks,
  selectedBlockId,
  onSelectBlock,
  onAddStandardBlock,
  onToggleHidden,
  chromeImports,
  onRefreshChromeImports,
  onAddChromeBlock,
  onDeleteChromeImport,
  lang,
}: LeftSidebarProps) {
  const [tab, setTab] = useState<"library" | "layers" | "chrome">("library");
  const [promptPreview, setPromptPreview] = useState<ChromeBlockImport | null>(null);

  return (
    <aside className="w-[264px] shrink-0 bg-[#14161A] border-r border-[#262A33] flex flex-col min-h-0">
      {/* Sidebar Tabs */}
      <div className="p-2 border-b border-[#262A33] shrink-0">
        <div className="grid grid-cols-3 bg-[#0E1013] p-0.5 rounded-md border border-[#262A33] text-[11px] font-semibold">
          <button
            type="button"
            data-testid="left-tab-library"
            onClick={() => setTab("library")}
            className={`py-1.5 rounded transition-colors cursor-pointer ${
              tab === "library" ? "bg-[#22262E] text-white" : "text-[#9CA3AF] hover:text-white"
            }`}
          >
            Блоки
          </button>
          <button
            type="button"
            data-testid="left-tab-layers"
            onClick={() => setTab("layers")}
            className={`py-1.5 rounded transition-colors cursor-pointer flex items-center justify-center gap-1 ${
              tab === "layers" ? "bg-[#22262E] text-white" : "text-[#9CA3AF] hover:text-white"
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>Слои</span>
          </button>
          <button
            type="button"
            data-testid="left-tab-chrome"
            onClick={() => {
              setTab("chrome");
              onRefreshChromeImports();
            }}
            className={`py-1.5 rounded transition-colors cursor-pointer flex items-center justify-center gap-1 ${
              tab === "chrome" ? "bg-[#22262E] text-white" : "text-[#9CA3AF] hover:text-white"
            }`}
          >
            <Chrome className="w-3 h-3" />
            <span>Chrome</span>
            {chromeImports.length > 0 && (
              <span className="ml-0.5 px-1 rounded bg-[#E85D2A] text-white text-[10px] font-mono-num">
                {chromeImports.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Independent scrollable content */}
      <div className="flex-1 min-h-0 studio-scroll p-2.5" data-testid="left-scroll">
        {tab === "library" && (
          <div className="space-y-2">
            <div className="text-[10px] uppercase tracking-wider font-semibold text-[#6B7280] px-1">
              Стандартные секции
            </div>
            <div className="grid grid-cols-1 gap-2">
              {STANDARD_LIBRARY.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  data-testid={`add-block-${item.type}`}
                  onClick={() => onAddStandardBlock(item.type)}
                  className="group text-left bg-[#1A1D23] hover:bg-[#22262E] border border-[#262A33] hover:border-[#E85D2A]/70 rounded-lg p-2.5 transition-colors cursor-pointer"
                >
                  <div className="bg-[#0E1013] rounded border border-[#262A33] p-1.5 mb-2">
                    {item.svg}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[12px] font-semibold text-[#F3F4F6]">{item.title}</div>
                      <div className="text-[11px] text-[#6B7280]">{item.subtitle}</div>
                    </div>
                    <Plus className="w-3.5 h-3.5 text-[#6B7280] group-hover:text-[#E85D2A] shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === "layers" && (
          <div className="space-y-1">
            <div className="text-[10px] uppercase tracking-wider font-semibold text-[#6B7280] px-1 mb-2">
              Структура страницы ({blocks.length})
            </div>
            {blocks.map((block, idx) => {
              const selected = block.id === selectedBlockId;
              return (
                <div
                  key={block.id}
                  onClick={() => onSelectBlock(block.id)}
                  className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-md border text-[12px] cursor-pointer transition-colors ${
                    selected
                      ? "bg-[#E85D2A]/15 border-[#E85D2A] text-white"
                      : "bg-[#1A1D23] border-[#262A33] text-[#D1D5DB] hover:border-[#343A46]"
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-2">
                    <span className="font-mono-num text-[10px] text-[#6B7280]">{idx + 1}</span>
                    <span className={`truncate font-medium ${block.hidden ? "opacity-45 line-through" : ""}`}>
                      {block.label[lang] || block.label.ru}
                    </span>
                  </div>
                  <button
                    type="button"
                    title={block.hidden ? "Показать" : "Скрыть"}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleHidden(block.id);
                    }}
                    className="p-1 text-[#9CA3AF] hover:text-white cursor-pointer"
                  >
                    {block.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {tab === "chrome" && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-[#6B7280]">
                Импорт из Chrome
              </span>
              <button
                type="button"
                data-testid="btn-refresh-chrome"
                onClick={onRefreshChromeImports}
                className="p-1 rounded text-[#9CA3AF] hover:text-white hover:bg-[#22262E] cursor-pointer"
                title="Обновить список"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-2.5 rounded-lg bg-[#0E1013] border border-[#262A33] text-[11px] text-[#9CA3AF] space-y-1">
              <div className="font-semibold text-[#F3F4F6]">Endpoint API (CORS *)</div>
              <code className="block font-mono-num text-[10px] text-[#E85D2A] break-all">
                POST /api/blocks/import
              </code>
              <div className="text-[10px] text-[#6B7280]">
                Поддерживает HTML/CSS, data-field, designPrompt и autoTranslate: true.
              </div>
            </div>

            {chromeImports.length === 0 ? (
              <div className="p-4 text-center rounded-lg border border-dashed border-[#262A33] text-[12px] text-[#6B7280]">
                Пока нет импортированных Chrome-блоков. Отправьте блок из расширения на{" "}
                <span className="font-mono-num text-[#9CA3AF]">/api/blocks/import</span>.
              </div>
            ) : (
              <div className="space-y-2">
                {chromeImports.map((imp) => (
                  <div
                    key={imp.id}
                    data-testid={`chrome-import-card-${imp.id}`}
                    className="bg-[#1A1D23] border border-[#262A33] rounded-lg p-2.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold text-white truncate">
                          {imp.name}
                        </div>
                        <div className="text-[10px] font-mono-num text-[#6B7280]">
                          Полей data-field: {Object.keys(imp.fields).length}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteChromeImport(imp.id)}
                        className="p-1 text-[#6B7280] hover:text-red-400 cursor-pointer"
                        title="Удалить из библиотеки"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-testid={`chrome-add-btn`}
                        onClick={() => onAddChromeBlock(imp)}
                        className="flex-1 py-1.5 px-2 rounded bg-[#E85D2A] hover:bg-[#F26B3A] text-white text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>На холст</span>
                      </button>
                      {imp.designPrompt && (
                        <button
                          type="button"
                          data-testid="chrome-view-prompt"
                          onClick={() => setPromptPreview(imp)}
                          className="py-1.5 px-2 rounded bg-[#22262E] hover:bg-[#2C313C] text-[#D1D5DB] text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                        >
                          <Sparkles className="w-3 h-3 text-[#E85D2A]" />
                          <span>Prompt</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Design Prompt Modal */}
      {promptPreview && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setPromptPreview(null)}
        >
          <div
            data-testid="design-prompt-modal"
            className="w-full max-w-lg bg-[#14161A] border border-[#343A46] rounded-xl p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#E85D2A]" />
                <h3 className="text-[14px] font-bold text-white">
                  Design Prompt — {promptPreview.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPromptPreview(null)}
                className="text-[12px] text-[#9CA3AF] hover:text-white cursor-pointer"
              >
                Закрыть
              </button>
            </div>
            <pre className="p-3 rounded-lg bg-[#0E1013] border border-[#262A33] text-[12px] text-[#E5E7EB] whitespace-pre-wrap font-mono-num max-h-80 overflow-y-auto">
              {promptPreview.designPrompt}
            </pre>
          </div>
        </div>
      )}
    </aside>
  );
}
