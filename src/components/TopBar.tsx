"use client";

import React from "react";
import {
  Database,
  Download,
  Layers,
  Monitor,
  Redo2,
  Smartphone,
  Tablet,
  Undo2,
} from "lucide-react";
import { STARTER_TEMPLATES } from "@/lib/templates";
import { Breakpoint, Lang, TemplateId } from "@/lib/types";

interface TopBarProps {
  mode: "editor" | "cms";
  onModeChange: (mode: "editor" | "cms") => void;
  templateId: TemplateId;
  onSelectTemplate: (id: TemplateId) => void;
  breakpoint: Breakpoint;
  onBreakpointChange: (bp: Breakpoint) => void;
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onExportZip: () => void;
  isExporting: boolean;
  saveStatus: "saved" | "saving" | "idle";
}

export function TopBar({
  mode,
  onModeChange,
  templateId,
  onSelectTemplate,
  breakpoint,
  onBreakpointChange,
  lang,
  onLangChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onExportZip,
  isExporting,
  saveStatus,
}: TopBarProps) {
  return (
    <header className="h-12 shrink-0 bg-[#14161A] border-b border-[#262A33] px-3 flex items-center justify-between gap-2 select-none z-30">
      {/* Left: Brand + Mode Switch */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2 pr-2 border-r border-[#262A33]">
          <div className="w-6 h-6 rounded bg-[#E85D2A] flex items-center justify-center shrink-0">
            <span className="text-[11px] font-extrabold text-white tracking-tight">F</span>
          </div>
          <span className="text-[13px] font-bold tracking-tight text-[#F3F4F6] hidden sm:inline">
            Forma Studio
          </span>
        </div>

        <nav className="flex items-center bg-[#0E1013] p-0.5 rounded-md border border-[#262A33]">
          <button
            type="button"
            data-testid="mode-editor"
            onClick={() => onModeChange("editor")}
            className={`px-2.5 py-1 rounded text-[12px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              mode === "editor"
                ? "bg-[#22262E] text-white"
                : "text-[#9CA3AF] hover:text-white"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Редактор</span>
          </button>
          <button
            type="button"
            data-testid="mode-cms"
            onClick={() => onModeChange("cms")}
            className={`px-2.5 py-1 rounded text-[12px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              mode === "cms"
                ? "bg-[#22262E] text-white"
                : "text-[#9CA3AF] hover:text-white"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Мини-CMS</span>
          </button>
        </nav>

        {/* Template Selector */}
        {mode === "editor" && (
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-[#6B7280] hidden lg:inline">Шаблон:</span>
            <select
              aria-label="Выбор шаблона"
              data-testid="template-select"
              value={templateId}
              onChange={(e) => onSelectTemplate(e.target.value as TemplateId)}
              className="bg-[#1A1D23] border border-[#262A33] hover:border-[#343A46] text-[#F3F4F6] text-[12px] font-medium rounded px-2 py-1 outline-none cursor-pointer"
            >
              {(Object.keys(STARTER_TEMPLATES) as TemplateId[]).map((id) => (
                <option key={id} value={id} className="bg-[#14161A]">
                  {STARTER_TEMPLATES[id].name.ru}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Center: Breakpoint Switcher */}
      {mode === "editor" && (
        <div
          className="flex items-center bg-[#0E1013] p-0.5 rounded-md border border-[#262A33]"
          role="group"
          aria-label="Брейкпоинт"
        >
          {(
            [
              { id: "desktop", label: "1280", icon: Monitor },
              { id: "tablet", label: "768", icon: Tablet },
              { id: "mobile", label: "390", icon: Smartphone },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = breakpoint === id;
            return (
              <button
                key={id}
                type="button"
                data-testid={`bp-${id}`}
                onClick={() => onBreakpointChange(id)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono-num flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? "bg-[#E85D2A] text-white font-semibold"
                    : "text-[#9CA3AF] hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{label}px</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Right: RU/UZ, Undo/Redo, Export ZIP */}
      <div className="flex items-center gap-2">
        {/* Language Switcher */}
        <div className="flex items-center bg-[#0E1013] p-0.5 rounded-md border border-[#262A33]">
          <button
            type="button"
            data-testid="lang-ru"
            onClick={() => onLangChange("ru")}
            className={`px-2 py-1 rounded text-[11px] font-mono-num font-semibold transition-colors cursor-pointer ${
              lang === "ru"
                ? "bg-[#22262E] text-white"
                : "text-[#9CA3AF] hover:text-white"
            }`}
          >
            RU
          </button>
          <button
            type="button"
            data-testid="lang-uz"
            onClick={() => onLangChange("uz")}
            className={`px-2 py-1 rounded text-[11px] font-mono-num font-semibold transition-colors cursor-pointer ${
              lang === "uz"
                ? "bg-[#22262E] text-white"
                : "text-[#9CA3AF] hover:text-white"
            }`}
          >
            UZ
          </button>
        </div>

        {/* Undo / Redo */}
        {mode === "editor" && (
          <div className="flex items-center gap-0.5 border-l border-[#262A33] pl-2">
            <button
              type="button"
              data-testid="btn-undo"
              title="Отменить (Ctrl+Z)"
              disabled={!canUndo}
              onClick={onUndo}
              className="p-1.5 rounded text-[#9CA3AF] hover:text-white hover:bg-[#22262E] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              data-testid="btn-redo"
              title="Повторить (Ctrl+Shift+Z)"
              disabled={!canRedo}
              onClick={onRedo}
              className="p-1.5 rounded text-[#9CA3AF] hover:text-white hover:bg-[#22262E] disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <span className="text-[11px] text-[#6B7280] font-mono-num hidden xl:inline">
          {saveStatus === "saving" ? "Сохранение…" : saveStatus === "saved" ? "Сохранено" : ""}
        </span>

        {/* Export ZIP */}
        <button
          type="button"
          data-testid="btn-export-zip"
          disabled={isExporting}
          onClick={onExportZip}
          className="px-3 py-1.5 rounded-md bg-[#E85D2A] hover:bg-[#F26B3A] disabled:opacity-50 text-white text-[12px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isExporting ? "Сборка…" : "Экспорт ZIP"}</span>
        </button>
      </div>
    </header>
  );
}
