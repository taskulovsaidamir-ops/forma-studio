"use client";

import React, { useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ChevronDown,
  ChevronRight,
  Monitor,
  Palette,
  RotateCcw,
  Smartphone,
  Sparkles,
  Tablet,
  Upload,
} from "lucide-react";
import {
  createBlockStyle,
  hasResponsiveOverride,
  resolveStyleForBreakpoint,
  updateStyleField,
} from "@/lib/styles";
import {
  BlockLayoutMode,
  BlockStyle,
  BlockStyleBase,
  Breakpoint,
  HeadingFontChoice,
  Lang,
  LocalizedText,
  SectionTheme,
  ShadowPreset,
  SiteBlock,
} from "@/lib/types";

interface RightInspectorProps {
  block: SiteBlock | null;
  breakpoint: Breakpoint;
  onBreakpointChange: (bp: Breakpoint) => void;
  lang: Lang;
  onUpdateBlock: (updated: SiteBlock) => void;
}

function Accordion({
  title,
  defaultOpen = true,
  badge,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  badge?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#262A33]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-3 py-2.5 flex items-center justify-between text-left hover:bg-[#1A1D23] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-1.5">
          {open ? (
            <ChevronDown className="w-3.5 h-3.5 text-[#6B7280]" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-[#6B7280]" />
          )}
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#D1D5DB]">
            {title}
          </span>
        </div>
        {badge && (
          <span className="text-[10px] font-mono-num text-[#E85D2A]">{badge}</span>
        )}
      </button>
      {open && <div className="px-3 pb-3 pt-1 space-y-3">{children}</div>}
    </div>
  );
}

function SliderField({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "px",
  overridden,
  testId,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  overridden?: boolean;
  testId?: string;
  onChange: (val: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] text-[#9CA3AF] flex items-center gap-1.5">
          <span>{label}</span>
          {overridden && (
            <span
              title="Переопределено для текущего брейкпоинта"
              className="w-1.5 h-1.5 rounded-full bg-[#E85D2A]"
            />
          )}
        </label>
        <div className="flex items-center gap-1">
          <input
            type="number"
            data-testid={testId ? `${testId}-num` : undefined}
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (!Number.isNaN(n)) onChange(n);
            }}
            className="w-14 bg-[#0E1013] border border-[#262A33] rounded px-1.5 py-0.5 text-right text-[11px] font-mono-num text-[#F3F4F6] outline-none focus:border-[#E85D2A]"
          />
          {unit && <span className="text-[10px] font-mono-num text-[#6B7280] w-5">{unit}</span>}
        </div>
      </div>
      <input
        type="range"
        data-testid={testId}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="studio-slider"
      />
    </div>
  );
}

export function RightInspector({
  block,
  breakpoint,
  onBreakpointChange,
  lang,
  onUpdateBlock,
}: RightInspectorProps) {
  const [tab, setTab] = useState<"design" | "content">("design");
  const [uploadingField, setUploadingField] = useState<"content" | "bg" | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  if (!block) {
    return (
      <aside className="w-[312px] shrink-0 bg-[#14161A] border-l border-[#262A33] flex items-center justify-center p-6 text-center text-[12px] text-[#6B7280]">
        Выберите блок на холсте, чтобы настроить контент, стили и адаптивность.
      </aside>
    );
  }

  const s = resolveStyleForBreakpoint(block.style, breakpoint);
  const otherLang: Lang = lang === "ru" ? "uz" : "ru";

  const setStyle = <K extends keyof BlockStyleBase>(key: K, value: BlockStyleBase[K]) => {
    onUpdateBlock({
      ...block,
      style: updateStyleField(block.style, breakpoint, key, value),
    });
  };

  const applySpacingPreset = (preset: { pt: number; pb: number; px: number; mt: number; mb: number }) => {
    let next: BlockStyle = block.style;
    next = updateStyleField(next, breakpoint, "paddingTop", preset.pt);
    next = updateStyleField(next, breakpoint, "paddingBottom", preset.pb);
    next = updateStyleField(next, breakpoint, "paddingX", preset.px);
    next = updateStyleField(next, breakpoint, "marginTop", preset.mt);
    next = updateStyleField(next, breakpoint, "marginBottom", preset.mb);
    onUpdateBlock({ ...block, style: next });
  };

  const handleResetStyles = () => {
    if (breakpoint === "desktop") {
      onUpdateBlock({ ...block, style: createBlockStyle() });
    } else {
      onUpdateBlock({
        ...block,
        style: {
          ...block.style,
          responsive: {
            ...block.style.responsive,
            [breakpoint]: {},
          },
        },
      });
    }
  };

  const updateLocalizedContent = (
    key: "eyebrow" | "heading" | "body" | "buttonText" | "secondaryButtonText" | "copyright",
    value: string
  ) => {
    const prev = (block.content[key] as LocalizedText | undefined) ?? { ru: "", uz: "" };
    onUpdateBlock({
      ...block,
      content: {
        ...block.content,
        [key]: { ...prev, [lang]: value },
      },
    });
  };

  const updateChromeField = (fieldName: string, value: string) => {
    if (!block.chromeData) return;
    const prev = block.chromeData.fields[fieldName] ?? { ru: "", uz: "" };
    onUpdateBlock({
      ...block,
      chromeData: {
        ...block.chromeData,
        fields: {
          ...block.chromeData.fields,
          [fieldName]: { ...prev, [lang]: value },
        },
      },
    });
  };

  const handleImageUpload = async (file: File, target: "content" | "bg") => {
    setUploadingField(target);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Ошибка загрузки");
      }
      if (target === "content") {
        onUpdateBlock({
          ...block,
          content: { ...block.content, image: data.url },
        });
      } else {
        setStyle("bgImage", data.url);
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Ошибка загрузки");
    } finally {
      setUploadingField(null);
    }
  };

  const ov = <K extends keyof BlockStyleBase>(k: K) =>
    hasResponsiveOverride(block.style, breakpoint, k);

  return (
    <aside className="w-[312px] shrink-0 bg-[#14161A] border-l border-[#262A33] flex flex-col min-h-0">
      {/* Header + Breakpoint + Tabs */}
      <div className="p-2.5 border-b border-[#262A33] space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[12px] font-bold text-white truncate">
              {block.label[lang] || block.label.ru}
            </div>
            <div className="text-[10px] font-mono-num text-[#6B7280]">{block.type}</div>
          </div>

          {/* Breakpoint mini switcher in inspector */}
          <div className="flex items-center bg-[#0E1013] p-0.5 rounded border border-[#262A33]">
            {(
              [
                { id: "desktop", icon: Monitor },
                { id: "tablet", icon: Tablet },
                { id: "mobile", icon: Smartphone },
              ] as const
            ).map(({ id, icon: Icon }) => (
              <button
                key={id}
                type="button"
                data-testid={`inspector-bp-${id}`}
                onClick={() => onBreakpointChange(id)}
                className={`p-1 rounded cursor-pointer ${
                  breakpoint === id
                    ? "bg-[#E85D2A] text-white"
                    : "text-[#9CA3AF] hover:text-white"
                }`}
              >
                <Icon className="w-3 h-3" />
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 bg-[#0E1013] p-0.5 rounded-md border border-[#262A33] text-[11px] font-semibold">
          <button
            type="button"
            data-testid="inspector-tab-design"
            onClick={() => setTab("design")}
            className={`py-1.5 rounded transition-colors cursor-pointer ${
              tab === "design" ? "bg-[#22262E] text-white" : "text-[#9CA3AF] hover:text-white"
            }`}
          >
            Дизайн
          </button>
          <button
            type="button"
            data-testid="inspector-tab-content"
            onClick={() => setTab("content")}
            className={`py-1.5 rounded transition-colors cursor-pointer ${
              tab === "content" ? "bg-[#22262E] text-white" : "text-[#9CA3AF] hover:text-white"
            }`}
          >
            Контент ({lang.toUpperCase()})
          </button>
        </div>
      </div>

      {/* Independent Scrollable Body */}
      <div className="flex-1 min-h-0 studio-scroll" data-testid="right-scroll">
        {tab === "design" && (
          <div>
            {breakpoint !== "desktop" && (
              <div className="mx-3 mt-2.5 px-2.5 py-1.5 rounded bg-[#E85D2A]/12 border border-[#E85D2A]/40 text-[11px] text-[#F3F4F6] flex items-center justify-between">
                <span>
                  Режим:{" "}
                  <strong className="font-mono-num">
                    {breakpoint === "tablet" ? "Tablet <=1024px" : "Mobile <=768px"}
                  </strong>
                </span>
                <span className="w-2 h-2 rounded-full bg-[#E85D2A]" />
              </div>
            )}

            {/* 1. Макет и размеры */}
            <Accordion title="Макет и размеры" defaultOpen>
              <SliderField
                label="Ширина блока"
                value={s.widthPercent}
                min={40}
                max={100}
                unit="%"
                overridden={ov("widthPercent")}
                testId="slider-width"
                onChange={(v) => setStyle("widthPercent", v)}
              />
              <SliderField
                label="Ширина контейнера"
                value={s.containerWidth}
                min={640}
                max={1440}
                step={20}
                unit="px"
                overridden={ov("containerWidth")}
                testId="slider-container"
                onChange={(v) => setStyle("containerWidth", v)}
              />
              <SliderField
                label="Мин. высота"
                value={s.minHeight}
                min={0}
                max={800}
                step={10}
                unit="px"
                overridden={ov("minHeight")}
                testId="slider-minheight"
                onChange={(v) => setStyle("minHeight", v)}
              />

              {/* Horizontal & Vertical Align */}
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <span className="text-[11px] text-[#9CA3AF]">Горизонтально</span>
                  <div className="grid grid-cols-3 bg-[#0E1013] p-0.5 rounded border border-[#262A33]">
                    {(
                      [
                        { id: "left", icon: AlignLeft },
                        { id: "center", icon: AlignCenter },
                        { id: "right", icon: AlignRight },
                      ] as const
                    ).map(({ id, icon: Icon }) => (
                      <button
                        key={id}
                        type="button"
                        data-testid={`align-x-${id}`}
                        onClick={() => setStyle("alignX", id)}
                        className={`py-1 rounded flex justify-center cursor-pointer ${
                          s.alignX === id ? "bg-[#E85D2A] text-white" : "text-[#9CA3AF] hover:text-white"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] text-[#9CA3AF]">Вертикально</span>
                  <div className="grid grid-cols-3 bg-[#0E1013] p-0.5 rounded border border-[#262A33] text-[10px]">
                    {(["top", "center", "bottom"] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setStyle("alignY", v)}
                        className={`py-1 rounded capitalize cursor-pointer ${
                          s.alignY === v ? "bg-[#E85D2A] text-white" : "text-[#9CA3AF] hover:text-white"
                        }`}
                      >
                        {v === "top" ? "Верх" : v === "center" ? "Центр" : "Низ"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Layout Mode */}
              <div className="space-y-1">
                <span className="text-[11px] text-[#9CA3AF]">Расположение</span>
                <div className="grid grid-cols-3 bg-[#0E1013] p-0.5 rounded border border-[#262A33] text-[10px]">
                  {(
                    [
                      { id: "text-left", label: "Текст слева" },
                      { id: "media-left", label: "Медиа слева" },
                      { id: "stacked", label: "Столбцом" },
                    ] as { id: BlockLayoutMode; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStyle("layout", item.id)}
                      className={`py-1 px-1 rounded cursor-pointer ${
                        s.layout === item.id
                          ? "bg-[#22262E] text-white font-semibold"
                          : "text-[#9CA3AF] hover:text-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Columns & Gap */}
              <div className="grid grid-cols-2 gap-2 items-end">
                <div className="space-y-1">
                  <span className="text-[11px] text-[#9CA3AF]">Колонки (1–4)</span>
                  <div className="grid grid-cols-4 bg-[#0E1013] p-0.5 rounded border border-[#262A33] text-[11px] font-mono-num">
                    {([1, 2, 3, 4] as const).map((col) => (
                      <button
                        key={col}
                        type="button"
                        data-testid={`cols-${col}`}
                        onClick={() => setStyle("columns", col)}
                        className={`py-1 rounded cursor-pointer ${
                          s.columns === col ? "bg-[#E85D2A] text-white font-bold" : "text-[#9CA3AF]"
                        }`}
                      >
                        {col}
                      </button>
                    ))}
                  </div>
                </div>
                <SliderField
                  label="Gap"
                  value={s.gap}
                  min={8}
                  max={64}
                  step={4}
                  unit="px"
                  overridden={ov("gap")}
                  onChange={(v) => setStyle("gap", v)}
                />
              </div>
            </Accordion>

            {/* 2. Отступы */}
            <Accordion title="Отступы" defaultOpen={false}>
              <div className="grid grid-cols-4 gap-1">
                {[
                  { label: "Компакт", pt: 24, pb: 24, px: 16, mt: 0, mb: 0 },
                  { label: "Стандарт", pt: 64, pb: 64, px: 32, mt: 0, mb: 0 },
                  { label: "Воздух", pt: 104, pb: 104, px: 48, mt: 0, mb: 0 },
                  { label: "Карточка", pt: 48, pb: 48, px: 32, mt: 24, mb: 24 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applySpacingPreset(p)}
                    className="py-1 px-1 rounded bg-[#1A1D23] hover:bg-[#22262E] border border-[#262A33] text-[10px] text-[#D1D5DB] cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <SliderField
                label="Padding Top"
                value={s.paddingTop}
                min={0}
                max={180}
                step={4}
                overridden={ov("paddingTop")}
                testId="slider-pt"
                onChange={(v) => setStyle("paddingTop", v)}
              />
              <SliderField
                label="Padding Bottom"
                value={s.paddingBottom}
                min={0}
                max={180}
                step={4}
                overridden={ov("paddingBottom")}
                onChange={(v) => setStyle("paddingBottom", v)}
              />
              <SliderField
                label="Padding X"
                value={s.paddingX}
                min={0}
                max={96}
                step={4}
                overridden={ov("paddingX")}
                onChange={(v) => setStyle("paddingX", v)}
              />
              <SliderField
                label="Margin Top"
                value={s.marginTop}
                min={0}
                max={120}
                step={4}
                overridden={ov("marginTop")}
                onChange={(v) => setStyle("marginTop", v)}
              />
              <SliderField
                label="Margin Bottom"
                value={s.marginBottom}
                min={0}
                max={120}
                step={4}
                overridden={ov("marginBottom")}
                onChange={(v) => setStyle("marginBottom", v)}
              />
            </Accordion>

            {/* 3. Скругление, рамки и тень */}
            <Accordion title="Скругление, рамки и тень" defaultOpen={false}>
              <SliderField
                label="Радиус блока"
                value={s.borderRadius}
                min={0}
                max={48}
                overridden={ov("borderRadius")}
                testId="slider-radius"
                onChange={(v) => setStyle("borderRadius", v)}
              />
              <SliderField
                label="Радиус карточек / фото"
                value={s.cardRadius}
                min={0}
                max={48}
                overridden={ov("cardRadius")}
                onChange={(v) => setStyle("cardRadius", v)}
              />
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-[#9CA3AF]">
                  <span>Радиус кнопок</span>
                  <button
                    type="button"
                    onClick={() => setStyle("buttonRadius", s.buttonRadius >= 999 ? 8 : 999)}
                    className="text-[10px] font-mono-num text-[#E85D2A] hover:underline cursor-pointer"
                  >
                    {s.buttonRadius >= 999 ? "Pill" : `${s.buttonRadius}px`}
                  </button>
                </div>
                <input
                  type="range"
                  min={0}
                  max={32}
                  value={Math.min(32, s.buttonRadius)}
                  onChange={(e) => setStyle("buttonRadius", Number(e.target.value))}
                  className="studio-slider"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 items-center">
                <SliderField
                  label="Рамка"
                  value={s.borderWidth}
                  min={0}
                  max={8}
                  overridden={ov("borderWidth")}
                  onChange={(v) => setStyle("borderWidth", v)}
                />
                <div className="space-y-1">
                  <span className="text-[11px] text-[#9CA3AF]">Цвет рамки</span>
                  <input
                    type="color"
                    value={s.borderColor || "#E5E7EB"}
                    onChange={(e) => setStyle("borderColor", e.target.value)}
                    className="w-full h-7 rounded bg-[#0E1013] border border-[#262A33] cursor-pointer"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] text-[#9CA3AF]">Тень</span>
                <div className="grid grid-cols-5 bg-[#0E1013] p-0.5 rounded border border-[#262A33] text-[10px] font-mono-num">
                  {(
                    [
                      { id: "none", label: "Нет" },
                      { id: "sm", label: "S" },
                      { id: "md", label: "M" },
                      { id: "lg", label: "L" },
                      { id: "xl", label: "XL" },
                    ] as { id: ShadowPreset; label: string }[]
                  ).map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => setStyle("shadow", sh.id)}
                      className={`py-1 rounded cursor-pointer ${
                        s.shadow === sh.id ? "bg-[#E85D2A] text-white font-bold" : "text-[#9CA3AF]"
                      }`}
                    >
                      {sh.label}
                    </button>
                  ))}
                </div>
              </div>

              <SliderField
                label="Прозрачность"
                value={s.opacity}
                min={10}
                max={100}
                unit="%"
                overridden={ov("opacity")}
                onChange={(v) => setStyle("opacity", v)}
              />
            </Accordion>

            {/* 4. Фон и цвета */}
            <Accordion title="Фон и цвета" defaultOpen={false}>
              <div className="space-y-1">
                <span className="text-[11px] text-[#9CA3AF]">Тема секции</span>
                <div className="grid grid-cols-5 bg-[#0E1013] p-0.5 rounded border border-[#262A33] text-[10px]">
                  {(
                    [
                      { id: "auto", label: "Авто" },
                      { id: "light", label: "Свет" },
                      { id: "warm", label: "Тёпл" },
                      { id: "dark", label: "Тёмн" },
                      { id: "accent", label: "Акц" },
                    ] as { id: SectionTheme; label: string }[]
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setStyle("theme", t.id)}
                      className={`py-1 rounded cursor-pointer ${
                        s.theme === t.id ? "bg-[#E85D2A] text-white font-semibold" : "text-[#9CA3AF]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-1 text-[10px] text-[#9CA3AF]">
                  <span>Фон</span>
                  <input
                    type="color"
                    value={s.bgColor || "#FFFFFF"}
                    onChange={(e) => setStyle("bgColor", e.target.value)}
                    className="w-full h-7 rounded bg-[#0E1013] border border-[#262A33] cursor-pointer"
                  />
                </label>
                <label className="space-y-1 text-[10px] text-[#9CA3AF]">
                  <span>Текст</span>
                  <input
                    type="color"
                    value={s.textColor || "#111318"}
                    onChange={(e) => setStyle("textColor", e.target.value)}
                    className="w-full h-7 rounded bg-[#0E1013] border border-[#262A33] cursor-pointer"
                  />
                </label>
                <label className="space-y-1 text-[10px] text-[#9CA3AF]">
                  <span>Акцент</span>
                  <input
                    type="color"
                    value={s.accentColor || "#E85D2A"}
                    onChange={(e) => setStyle("accentColor", e.target.value)}
                    className="w-full h-7 rounded bg-[#0E1013] border border-[#262A33] cursor-pointer"
                  />
                </label>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] text-[#9CA3AF]">Градиент фона</span>
                <div className="grid grid-cols-3 gap-1 text-[10px]">
                  {[
                    { label: "Нет", val: "" },
                    { label: "Терракота", val: "linear-gradient(135deg, rgba(232,93,42,0.18), transparent 65%)" },
                    { label: "Графит", val: "linear-gradient(180deg, #181B22 0%, #0E1013 100%)" },
                  ].map((g) => (
                    <button
                      key={g.label}
                      type="button"
                      onClick={() => setStyle("bgGradient", g.val)}
                      className={`py-1 rounded border cursor-pointer ${
                        s.bgGradient === g.val
                          ? "border-[#E85D2A] bg-[#E85D2A]/15 text-white"
                          : "border-[#262A33] bg-[#1A1D23] text-[#9CA3AF]"
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] text-[#9CA3AF]">Фоновое изображение (WebP)</span>
                <label className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded bg-[#1A1D23] hover:bg-[#22262E] border border-[#262A33] text-[11px] text-[#D1D5DB] cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#E85D2A]" />
                  <span>{uploadingField === "bg" ? "Сжатие в WebP…" : "Загрузить фон"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImageUpload(f, "bg");
                    }}
                  />
                </label>
                {s.bgImage && (
                  <SliderField
                    label="Затемнение (Overlay)"
                    value={s.bgOverlay}
                    min={0}
                    max={90}
                    unit="%"
                    onChange={(v) => setStyle("bgOverlay", v)}
                  />
                )}
              </div>
            </Accordion>

            {/* 5. Типографика */}
            <Accordion title="Типографика" defaultOpen={false}>
              <div className="space-y-1">
                <span className="text-[11px] text-[#9CA3AF]">Шрифт заголовка</span>
                <div className="grid grid-cols-4 bg-[#0E1013] p-0.5 rounded border border-[#262A33] text-[10px]">
                  {(
                    [
                      { id: "auto", label: "Авто" },
                      { id: "sans", label: "Sans" },
                      { id: "serif", label: "Serif" },
                      { id: "mono", label: "Mono" },
                    ] as { id: HeadingFontChoice; label: string }[]
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStyle("headingFont", f.id)}
                      className={`py-1 rounded cursor-pointer ${
                        s.headingFont === f.id ? "bg-[#E85D2A] text-white font-semibold" : "text-[#9CA3AF]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <SliderField
                label="Размер заголовка"
                value={s.headingSize}
                min={20}
                max={84}
                overridden={ov("headingSize")}
                testId="slider-heading-size"
                onChange={(v) => setStyle("headingSize", v)}
              />
              <SliderField
                label="Основной текст"
                value={s.bodySize}
                min={12}
                max={24}
                overridden={ov("bodySize")}
                onChange={(v) => setStyle("bodySize", v)}
              />

              <div className="space-y-1">
                <span className="text-[11px] text-[#9CA3AF]">Жирность</span>
                <div className="grid grid-cols-5 bg-[#0E1013] p-0.5 rounded border border-[#262A33] text-[10px] font-mono-num">
                  {([400, 500, 600, 700, 800] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setStyle("fontWeight", w)}
                      className={`py-1 rounded cursor-pointer ${
                        s.fontWeight === w ? "bg-[#E85D2A] text-white font-bold" : "text-[#9CA3AF]"
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <SliderField
                label="Межстрочный интервал"
                value={s.lineHeight}
                min={1.0}
                max={2.0}
                step={0.05}
                unit=""
                overridden={ov("lineHeight")}
                onChange={(v) => setStyle("lineHeight", v)}
              />
              <SliderField
                label="Трекинг"
                value={s.letterSpacing}
                min={-0.05}
                max={0.15}
                step={0.01}
                unit="em"
                overridden={ov("letterSpacing")}
                onChange={(v) => setStyle("letterSpacing", v)}
              />
            </Accordion>

            {/* Reset Styles */}
            <div className="p-3">
              <button
                type="button"
                data-testid="btn-reset-styles"
                onClick={handleResetStyles}
                className="w-full py-2 px-3 rounded-md bg-[#1A1D23] hover:bg-[#22262E] border border-[#262A33] text-[11px] font-semibold text-[#D1D5DB] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>
                  {breakpoint === "desktop"
                    ? "Сбросить стили блока"
                    : `Сбросить переопределения (${breakpoint})`}
                </span>
              </button>
            </div>
          </div>
        )}

        {tab === "content" && (
          <div className="p-3 space-y-3">
            {/* Chrome Block Controls */}
            {block.type === "chrome" && block.chromeData ? (
              <div className="space-y-3">
                <div className="p-2.5 rounded-lg bg-[#1A1D23] border border-[#262A33] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[12px] font-semibold text-white">
                      <Palette className="w-3.5 h-3.5 text-[#E85D2A]" />
                      <span>Адаптировать под палитру сайта</span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={block.chromeData.adaptPalette}
                      data-testid="toggle-adapt-palette"
                      onClick={() =>
                        onUpdateBlock({
                          ...block,
                          chromeData: {
                            ...block.chromeData!,
                            adaptPalette: !block.chromeData!.adaptPalette,
                          },
                        })
                      }
                      className={`w-9 h-5 rounded-full transition-colors p-0.5 cursor-pointer ${
                        block.chromeData.adaptPalette ? "bg-[#E85D2A]" : "bg-[#262A33]"
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                          block.chromeData.adaptPalette ? "translate-x-4" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {block.chromeData.designPrompt && (
                    <div>
                      <button
                        type="button"
                        data-testid="inspector-toggle-prompt"
                        onClick={() => setShowPrompt((v) => !v)}
                        className="text-[11px] font-semibold text-[#E85D2A] flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>{showPrompt ? "Скрыть Design Prompt" : "Показать Design Prompt"}</span>
                      </button>
                      {showPrompt && (
                        <pre
                          data-testid="inspector-design-prompt"
                          className="mt-2 p-2 rounded bg-[#0E1013] border border-[#262A33] text-[11px] text-[#D1D5DB] whitespace-pre-wrap font-mono-num"
                        >
                          {block.chromeData.designPrompt}
                        </pre>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2.5">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-[#6B7280]">
                    Поля data-field ({lang.toUpperCase()})
                  </div>
                  {Object.entries(block.chromeData.fields).map(([fieldKey, loc]) => {
                    const missingOther = !loc[otherLang]?.trim();
                    return (
                      <div key={fieldKey} className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-mono-num text-[#D1D5DB]">
                            {fieldKey}
                          </label>
                          <span
                            className={`text-[10px] font-mono-num px-1.5 py-0.5 rounded ${
                              missingOther
                                ? "bg-amber-500/20 text-amber-300"
                                : "bg-[#22262E] text-[#9CA3AF]"
                            }`}
                          >
                            {lang.toUpperCase()}
                            {missingOther ? ` • нет ${otherLang.toUpperCase()}` : ""}
                          </span>
                        </div>
                        <input
                          type="text"
                          data-testid={`chrome-field-${fieldKey}`}
                          value={loc[lang] ?? ""}
                          onChange={(e) => updateChromeField(fieldKey, e.target.value)}
                          className="w-full bg-[#0E1013] border border-[#262A33] focus:border-[#E85D2A] rounded px-2.5 py-1.5 text-[12px] text-white outline-none"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Standard Block Content Fields */
              <>
                {(
                  [
                    { key: "eyebrow", label: "Надзаголовок (Eyebrow)", multiline: false },
                    { key: "heading", label: "Заголовок", multiline: false },
                    { key: "body", label: "Описание / Текст", multiline: true },
                    { key: "buttonText", label: "Текст кнопки", multiline: false },
                    { key: "secondaryButtonText", label: "Вторая кнопка", multiline: false },
                    { key: "copyright", label: "Копирайт", multiline: false },
                  ] as const
                ).map(({ key, label, multiline }) => {
                  const val = block.content[key] as LocalizedText | undefined;
                  if (val === undefined) return null;
                  const missingOther = !val[otherLang]?.trim();
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] text-[#9CA3AF]">{label}</label>
                        <span
                          className={`text-[10px] font-mono-num px-1.5 py-0.5 rounded ${
                            missingOther
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-[#22262E] text-[#9CA3AF]"
                          }`}
                        >
                          {lang.toUpperCase()}
                          {missingOther ? ` • нет ${otherLang.toUpperCase()}` : ""}
                        </span>
                      </div>
                      {multiline ? (
                        <textarea
                          rows={3}
                          data-testid={`content-field-${key}`}
                          value={val[lang] ?? ""}
                          onChange={(e) => updateLocalizedContent(key, e.target.value)}
                          className="w-full bg-[#0E1013] border border-[#262A33] focus:border-[#E85D2A] rounded px-2.5 py-1.5 text-[12px] text-white outline-none resize-y"
                        />
                      ) : (
                        <input
                          type="text"
                          data-testid={`content-field-${key}`}
                          value={val[lang] ?? ""}
                          onChange={(e) => updateLocalizedContent(key, e.target.value)}
                          className="w-full bg-[#0E1013] border border-[#262A33] focus:border-[#E85D2A] rounded px-2.5 py-1.5 text-[12px] text-white outline-none"
                        />
                      )}
                    </div>
                  );
                })}

                {/* Image Upload with auto WebP compression */}
                {(block.type === "hero" || block.type === "text-media") && (
                  <div className="pt-2 border-t border-[#262A33] space-y-2">
                    <div className="text-[11px] font-semibold text-[#D1D5DB]">
                      Изображение блока (авто-WebP)
                    </div>
                    {block.content.image && (
                      <img
                        src={block.content.image}
                        alt="Preview"
                        data-testid="inspector-image-preview"
                        className="w-full h-32 object-cover rounded-md border border-[#262A33]"
                      />
                    )}
                    <label className="flex items-center justify-center gap-2 py-2 px-3 rounded-md bg-[#1A1D23] hover:bg-[#22262E] border border-[#262A33] hover:border-[#E85D2A] text-[12px] font-medium text-white cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5 text-[#E85D2A]" />
                      <span>
                        {uploadingField === "content" ? "Сжатие в WebP…" : "Загрузить фото (PNG/JPG → WebP)"}
                      </span>
                      <input
                        type="file"
                        data-testid="inspector-image-upload"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleImageUpload(f, "content");
                        }}
                      />
                    </label>
                    {uploadError && (
                      <div className="text-[11px] text-red-400">{uploadError}</div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
