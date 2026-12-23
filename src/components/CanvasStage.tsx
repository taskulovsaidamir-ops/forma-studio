"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Trash2,
} from "lucide-react";
import {
  formatUzs,
  headingFontToCss,
  resolveColors,
  resolveStyleForBreakpoint,
  scopeChromeCss,
  shadowToCss,
} from "@/lib/styles";
import { renderChromeHtmlWithFields } from "@/lib/translate";
import {
  Breakpoint,
  CmsDatabase,
  Lang,
  LocalizedText,
  SiteBlock,
  SitePalette,
} from "@/lib/types";

interface CanvasStageProps {
  siteName: LocalizedText;
  palette: SitePalette;
  blocks: SiteBlock[];
  cms: CmsDatabase;
  breakpoint: Breakpoint;
  lang: Lang;
  selectedBlockId: string | null;
  onSelectBlock: (id: string) => void;
  onMoveBlock: (fromIndex: number, toIndex: number) => void;
  onDuplicateBlock: (id: string) => void;
  onDeleteBlock: (id: string) => void;
  onToggleHidden: (id: string) => void;
  onInlineEditText: (
    blockId: string,
    field: "eyebrow" | "heading" | "body" | "buttonText" | "copyright",
    value: string
  ) => void;
}

const BREAKPOINT_WIDTH: Record<Breakpoint, number> = {
  desktop: 1280,
  tablet: 768,
  mobile: 390,
};

export function CanvasStage({
  siteName,
  palette,
  blocks,
  cms,
  breakpoint,
  lang,
  selectedBlockId,
  onSelectBlock,
  onMoveBlock,
  onDuplicateBlock,
  onDeleteBlock,
  onToggleHidden,
  onInlineEditText,
}: CanvasStageProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);

  const frameWidth = BREAKPOINT_WIDTH[breakpoint];

  // Build scoped CSS for Chrome blocks currently on the canvas
  const chromeScopedStyles = useMemo(() => {
    return blocks
      .filter((b) => b.type === "chrome" && b.chromeData)
      .map((b) => {
        const scope = `[data-canvas-block-id="${b.id}"] .fs-chrome-root`;
        const parts: string[] = [];
        if (b.chromeData?.css) {
          parts.push(scopeChromeCss(b.chromeData.css, scope));
        }
        if (b.chromeData?.adaptPalette) {
          parts.push(
            `${scope} { --site-bg: ${palette.surface}; --site-surface: ${palette.surfaceAlt}; --site-text: ${palette.text}; --site-muted: ${palette.muted}; --site-accent: ${palette.accent}; --site-border: ${palette.border}; background-color: ${palette.surface} !important; color: ${palette.text} !important; font-family: ${palette.bodyFontFamily} !important; }`,
            `${scope} h1, ${scope} h2, ${scope} h3 { color: ${palette.text} !important; font-family: ${palette.headingFontFamily} !important; }`,
            `${scope} a, ${scope} button, ${scope} .btn, ${scope} [data-field*="cta"], ${scope} [data-field*="button"] { background-color: ${palette.accent} !important; color: ${palette.accentContrast} !important; border-color: ${palette.accent} !important; }`
          );
        }
        return parts.join("\n");
      })
      .join("\n");
  }, [blocks, palette]);

  const handleDrop = (targetIdx: number, rawFrom?: string) => {
    const parsed = rawFrom !== undefined && rawFrom !== "" ? Number(rawFrom) : NaN;
    const fromIdx = dragIndex !== null ? dragIndex : !Number.isNaN(parsed) ? parsed : null;
    if (fromIdx !== null && fromIdx !== targetIdx) {
      onMoveBlock(fromIdx, targetIdx);
    }
    setDragIndex(null);
    setDropTargetIndex(null);
  };

  return (
    <main
      data-testid="canvas-scroll"
      className="flex-1 min-w-0 min-h-0 studio-drafting-table studio-scroll relative"
    >
      {chromeScopedStyles && <style dangerouslySetInnerHTML={{ __html: chromeScopedStyles }} />}

      <div className="min-h-full px-6 py-6 flex flex-col items-center">
        {/* Top Pixel Ruler */}
        <div
          style={{ width: `${frameWidth}px`, maxWidth: "100%" }}
          className="mb-2.5 flex items-center justify-between px-3 py-1.5 rounded-md bg-[#14161A]/90 border border-[#262A33] text-[11px] font-mono-num text-[#9CA3AF] shrink-0"
        >
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#E85D2A]" />
            <span data-testid="canvas-width-label">{frameWidth}px</span>
            <span className="text-[#6B7280]">•</span>
            <span className="uppercase text-[10px] tracking-wider text-[#D1D5DB]">
              {breakpoint === "desktop"
                ? "Desktop (Base)"
                : breakpoint === "tablet"
                  ? "Tablet (@media <= 1024px)"
                  : "Mobile (@media <= 768px)"}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-[#6B7280]">
            <span>Язык: {lang.toUpperCase()}</span>
            <span>•</span>
            <span>Блоков: {blocks.length}</span>
          </div>
        </div>

        {/* Site Preview Frame */}
        <div
          data-testid="canvas-frame"
          data-breakpoint={breakpoint}
          style={{
            width: `${frameWidth}px`,
            maxWidth: "100%",
            backgroundColor: palette.surface,
            color: palette.text,
            fontFamily: palette.bodyFontFamily,
          }}
          className="rounded-lg border border-[#343A46] shadow-2xl overflow-hidden transition-[width] duration-200"
        >
          {/* Preview Site Topbar */}
          <div
            style={{
              backgroundColor: palette.surface,
              borderBottom: `1px solid ${palette.border}`,
              color: palette.text,
            }}
            className="px-6 py-3.5 flex items-center justify-between"
          >
            <div
              style={{ fontFamily: palette.headingFontFamily }}
              className="font-bold text-[17px] tracking-tight"
            >
              {siteName[lang] || siteName.ru}
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono-num">
              <span
                style={{
                  backgroundColor: palette.accent,
                  color: palette.accentContrast,
                }}
                className="px-2 py-0.5 rounded font-semibold"
              >
                {lang.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Blocks List */}
          <div>
            {blocks.map((block, index) => {
              const isSelected = block.id === selectedBlockId;
              const s = resolveStyleForBreakpoint(block.style, breakpoint);
              const colors = resolveColors(s, palette);
              const isMobileView = breakpoint === "mobile";
              const isTabletView = breakpoint === "tablet";
              const effectiveCols =
                isMobileView && !block.style.responsive?.mobile?.columns
                  ? 1
                  : isTabletView && !block.style.responsive?.tablet?.columns
                    ? Math.min(2, s.columns)
                    : s.columns;
              const splitClass =
                isMobileView || isTabletView || s.layout === "stacked" || !block.content.image
                  ? "fs-split is-stacked"
                  : s.layout === "media-left"
                    ? "fs-split is-media-left"
                    : "fs-split";

              const justifyMap = {
                left: "flex-start",
                center: "center",
                right: "flex-end",
              } as const;
              const alignYMap = {
                top: "flex-start",
                center: "center",
                bottom: "flex-end",
              } as const;

              const sectionStyle: React.CSSProperties = {
                width: `${s.widthPercent}%`,
                marginLeft: s.widthPercent < 100 ? "auto" : undefined,
                marginRight: s.widthPercent < 100 ? "auto" : undefined,
                minHeight: s.minHeight > 0 ? `${s.minHeight}px` : undefined,
                paddingTop: `${s.paddingTop}px`,
                paddingBottom: `${s.paddingBottom}px`,
                paddingLeft: `${s.paddingX}px`,
                paddingRight: `${s.paddingX}px`,
                marginTop: `${s.marginTop}px`,
                marginBottom: `${s.marginBottom}px`,
                borderRadius: `${s.borderRadius}px`,
                border: s.borderWidth > 0 ? `${s.borderWidth}px solid ${s.borderColor || colors.border}` : "none",
                boxShadow: shadowToCss(s.shadow),
                opacity: block.hidden ? 0.35 : s.opacity / 100,
                backgroundColor: colors.bg,
                backgroundImage: s.bgGradient || undefined,
                color: colors.text,
                display: "flex",
                flexDirection: "column",
                justifyContent: alignYMap[s.alignY],
                ["--fs-border" as string]: colors.border,
                ["--fs-accent" as string]: colors.accent,
                ["--fs-muted" as string]: colors.muted,
                ["--fs-gap" as string]: `${s.gap}px`,
                ["--fs-justify" as string]: justifyMap[s.alignX],
              };

              const headingStyle: React.CSSProperties = {
                fontFamily: headingFontToCss(s.headingFont, palette),
                fontSize: `${s.headingSize}px`,
                fontWeight: s.fontWeight,
                lineHeight: s.lineHeight,
                letterSpacing: `${s.letterSpacing}em`,
                margin: "0 0 14px",
              };

              const bodyStyle: React.CSSProperties = {
                fontSize: `${s.bodySize}px`,
                lineHeight: 1.6,
                color: colors.muted,
                margin: "0 0 20px",
              };

              const c = block.content;

              const renderEditable = (
                field: "eyebrow" | "heading" | "body" | "buttonText" | "copyright",
                text: LocalizedText | undefined,
                as: "div" | "h1" | "h2" | "p" | "span",
                styleObj?: React.CSSProperties,
                className?: string
              ) => {
                if (!text) return null;
                const val = text[lang] || text.ru || "";
                const Tag = as;
                return (
                  <Tag
                    contentEditable
                    suppressContentEditableWarning
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectBlock(block.id);
                    }}
                    onBlur={(e) => {
                      const next = e.currentTarget.textContent ?? "";
                      if (next !== val) {
                        onInlineEditText(block.id, field, next);
                      }
                    }}
                    style={styleObj}
                    className={`fs-editable outline-none ${className ?? ""}`}
                  >
                    {val}
                  </Tag>
                );
              };

              return (
                <div
                  key={block.id}
                  data-testid={`canvas-block-${block.id}`}
                  data-block-index={index}
                  data-canvas-block-id={block.id}
                  draggable
                  onDragStart={(e) => {
                    setDragIndex(index);
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", String(index));
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    if (dropTargetIndex !== index) setDropTargetIndex(index);
                  }}
                  onDragLeave={() => {
                    if (dropTargetIndex === index) setDropTargetIndex(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDrop(index, e.dataTransfer.getData("text/plain"));
                  }}
                  onDragEnd={() => {
                    setDragIndex(null);
                    setDropTargetIndex(null);
                  }}
                  onClick={() => onSelectBlock(block.id)}
                  className={`relative group transition-all ${
                    isSelected
                      ? "ring-1 ring-[#E85D2A] ring-inset z-10"
                      : "hover:ring-1 hover:ring-[#E85D2A]/40 hover:ring-inset"
                  }`}
                >
                  {/* 2px Drop Insertion Line with end dots */}
                  {dropTargetIndex === index && dragIndex !== null && dragIndex !== index && (
                    <div
                      data-testid="drop-indicator"
                      className="absolute top-0 left-0 right-0 h-[2px] bg-[#E85D2A] z-30 pointer-events-none"
                    >
                      <span className="absolute -left-1 -top-[3px] w-2 h-2 rounded-full bg-[#E85D2A]" />
                      <span className="absolute -right-1 -top-[3px] w-2 h-2 rounded-full bg-[#E85D2A]" />
                    </div>
                  )}

                  {/* Floating Action Capsule */}
                  <div
                    className={`absolute top-2.5 right-2.5 z-20 flex items-center gap-0.5 px-1.5 py-1 rounded-full bg-[#14161A]/95 border border-[#343A46] shadow-lg text-[#D1D5DB] transition-opacity ${
                      isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                    }`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span
                      title="Перетащить блок"
                      data-testid={`block-drag-handle-${index}`}
                      draggable
                      onDragStart={(e) => {
                        e.stopPropagation();
                        setDragIndex(index);
                        e.dataTransfer.effectAllowed = "move";
                        e.dataTransfer.setData("text/plain", String(index));
                      }}
                      className="px-1 text-[#9CA3AF] cursor-grab active:cursor-grabbing flex items-center"
                    >
                      <GripVertical className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[10px] font-mono-num text-[#9CA3AF] pr-1.5 border-r border-[#262A33] max-w-[110px] truncate">
                      {block.label[lang] || block.label.ru}
                    </span>
                    <button
                      type="button"
                      data-testid={`block-move-up-${index}`}
                      title="Переместить вверх"
                      disabled={index === 0}
                      onClick={() => onMoveBlock(index, index - 1)}
                      className="p-1 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      data-testid={`block-move-down-${index}`}
                      title="Переместить вниз"
                      disabled={index === blocks.length - 1}
                      onClick={() => onMoveBlock(index, index + 1)}
                      className="p-1 hover:text-white disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      data-testid={`block-dup-${index}`}
                      title="Дублировать"
                      onClick={() => onDuplicateBlock(block.id)}
                      className="p-1 hover:text-white cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      data-testid={`block-hide-${index}`}
                      title={block.hidden ? "Показать" : "Скрыть"}
                      onClick={() => onToggleHidden(block.id)}
                      className="p-1 hover:text-white cursor-pointer"
                    >
                      {block.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      data-testid={`block-del-${index}`}
                      title="Удалить"
                      onClick={() => onDeleteBlock(block.id)}
                      className="p-1 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Block Content Render */}
                  <section className="fs-section" style={sectionStyle}>
                    {s.bgImage && (
                      <>
                        <div
                          className="fs-bg-layer"
                          style={{ backgroundImage: `url(${s.bgImage})` }}
                        />
                        <div
                          className="fs-bg-overlay"
                          style={{ backgroundColor: `rgba(0,0,0,${(s.bgOverlay / 100).toFixed(2)})` }}
                        />
                      </>
                    )}

                    <div
                      className="fs-inner"
                      style={{
                        maxWidth: `${s.containerWidth}px`,
                        width: "100%",
                        margin: "0 auto",
                        textAlign: s.alignX,
                      }}
                    >
                      {/* CHROME IMPORTED BLOCK */}
                      {block.type === "chrome" && block.chromeData && (
                        <div
                          data-testid={`chrome-render-${block.id}`}
                          className="fs-chrome-root"
                          dangerouslySetInnerHTML={{
                            __html: renderChromeHtmlWithFields(
                              block.chromeData.html,
                              block.chromeData.fields,
                              lang
                            ),
                          }}
                        />
                      )}

                      {/* HERO / TEXT-MEDIA */}
                      {(block.type === "hero" || block.type === "text-media") && (
                        <div className={splitClass}>
                          <div>
                            {renderEditable("eyebrow", c.eyebrow, "div", {
                              fontSize: "12px",
                              fontWeight: 700,
                              letterSpacing: "0.1em",
                              textTransform: "uppercase",
                              color: colors.accent,
                              marginBottom: "10px",
                            })}
                            {renderEditable(
                              "heading",
                              c.heading,
                              block.type === "hero" ? "h1" : "h2",
                              headingStyle
                            )}
                            {renderEditable("body", c.body, "p", bodyStyle)}
                            <div className="fs-actions">
                              {c.buttonText && (
                                <span
                                  className="fs-btn"
                                  style={{
                                    backgroundColor: colors.accent,
                                    color: palette.accentContrast,
                                    borderRadius: `${s.buttonRadius}px`,
                                  }}
                                >
                                  {renderEditable("buttonText", c.buttonText, "span")}
                                </span>
                              )}
                              {c.secondaryButtonText && (
                                <span
                                  className="fs-btn"
                                  style={{
                                    borderColor: colors.border,
                                    color: colors.text,
                                    borderRadius: `${s.buttonRadius}px`,
                                  }}
                                >
                                  {c.secondaryButtonText[lang] || c.secondaryButtonText.ru}
                                </span>
                              )}
                            </div>
                          </div>
                          {c.image && (
                            <div className="fs-media">
                              <img
                                src={c.image}
                                alt={c.imageAlt?.[lang] || c.heading?.[lang] || "Media"}
                                style={{ borderRadius: `${s.cardRadius}px` }}
                                className="w-full h-auto object-cover"
                              />
                            </div>
                          )}
                        </div>
                      )}

                      {/* FEATURES */}
                      {block.type === "features" && (
                        <div>
                          {renderEditable("eyebrow", c.eyebrow, "div", {
                            fontSize: "12px",
                            fontWeight: 700,
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            color: colors.accent,
                            marginBottom: "10px",
                          })}
                          {renderEditable("heading", c.heading, "h2", headingStyle)}
                          {renderEditable("body", c.body, "p", bodyStyle)}
                          <div
                            className="fs-grid"
                            style={{
                              gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
                              gap: `${s.gap}px`,
                            }}
                          >
                            {(c.items || []).map((item) => (
                              <article
                                key={item.id}
                                className="fs-card p-5"
                                style={{
                                  borderRadius: `${s.cardRadius}px`,
                                  borderColor: colors.border,
                                  backgroundColor:
                                    s.theme === "dark" ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
                                }}
                              >
                                <h3 className="text-[17px] font-bold mb-2">
                                  {item.title[lang] || item.title.ru}
                                </h3>
                                <p style={{ fontSize: `${s.bodySize}px`, color: colors.muted }} className="m-0 leading-relaxed">
                                  {item.description[lang] || item.description.ru}
                                </p>
                              </article>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* CATALOG / NEWS (SYNCED WITH MINI-CMS) */}
                      {(block.type === "catalog" || block.type === "news") && (() => {
                        const kind = block.type === "catalog" ? "product" : "news";
                        const catIds = new Set(
                          cms.categories.filter((cat) => cat.kind === kind).map((cat) => cat.id)
                        );
                        const list = cms.items.filter((item) => {
                          if (item.status !== "published") return false;
                          if (c.cmsCategoryFilter && c.cmsCategoryFilter !== "all") {
                            return item.categoryId === c.cmsCategoryFilter;
                          }
                          return catIds.has(item.categoryId);
                        });

                        return (
                          <div>
                            {renderEditable("eyebrow", c.eyebrow, "div", {
                              fontSize: "12px",
                              fontWeight: 700,
                              letterSpacing: "0.1em",
                              textTransform: "uppercase",
                              color: colors.accent,
                              marginBottom: "10px",
                            })}
                            {renderEditable("heading", c.heading, "h2", headingStyle)}
                            {renderEditable("body", c.body, "p", bodyStyle)}
                            <div
                              className="fs-grid"
                              style={{
                                gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
                                gap: `${s.gap}px`,
                              }}
                            >
                              {list.map((item) => (
                                <article
                                  key={item.id}
                                  className="fs-card"
                                  style={{
                                    borderRadius: `${s.cardRadius}px`,
                                    borderColor: colors.border,
                                    backgroundColor:
                                      s.theme === "dark" ? "rgba(255,255,255,0.03)" : "transparent",
                                  }}
                                >
                                  {item.image && (
                                    <img
                                      src={item.image}
                                      alt={item.title[lang] || item.title.ru}
                                      className="w-full aspect-[16/10] object-cover"
                                    />
                                  )}
                                  <div className="p-4 flex flex-col gap-2 flex-1">
                                    {item.badge && (
                                      <span
                                        style={{ color: colors.accent }}
                                        className="text-[11px] font-bold uppercase tracking-wider"
                                      >
                                        {item.badge[lang] || item.badge.ru}
                                      </span>
                                    )}
                                    <h3 className="text-[17px] font-bold leading-snug m-0">
                                      {item.title[lang] || item.title.ru}
                                    </h3>
                                    <p
                                      style={{ fontSize: `${Math.max(13, s.bodySize - 2)}px`, color: colors.muted }}
                                      className="m-0 leading-relaxed"
                                    >
                                      {item.summary[lang] || item.summary.ru}
                                    </p>
                                    {typeof item.priceUzs === "number" && (
                                      <div
                                        style={{ color: colors.accent }}
                                        className="font-mono-num font-bold text-[15px] pt-1 mt-auto"
                                      >
                                        {formatUzs(item.priceUzs)}
                                      </div>
                                    )}
                                  </div>
                                </article>
                              ))}
                            </div>
                          </div>
                        );
                      })()}

                      {/* STATS */}
                      {block.type === "stats" && (
                        <div>
                          {renderEditable("eyebrow", c.eyebrow, "div", {
                            fontSize: "12px",
                            fontWeight: 700,
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            color: colors.accent,
                            marginBottom: "10px",
                          })}
                          {renderEditable("heading", c.heading, "h2", headingStyle)}
                          <div
                            className="fs-grid"
                            style={{
                              gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
                              gap: `${s.gap}px`,
                            }}
                          >
                            {(c.stats || []).map((st) => (
                              <div
                                key={st.id}
                                className="fs-card p-5"
                                style={{
                                  borderRadius: `${s.cardRadius}px`,
                                  borderColor: colors.border,
                                }}
                              >
                                <div
                                  style={{ color: colors.accent }}
                                  className="font-mono-num text-[34px] font-bold leading-none mb-2"
                                >
                                  {st.value}
                                </div>
                                <div style={{ color: colors.muted, fontSize: `${s.bodySize}px` }}>
                                  {st.label[lang] || st.label.ru}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* CTA */}
                      {block.type === "cta" && (
                        <div>
                          {renderEditable("eyebrow", c.eyebrow, "div", {
                            fontSize: "12px",
                            fontWeight: 700,
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            color: s.theme === "accent" ? palette.accentContrast : colors.accent,
                            marginBottom: "10px",
                          })}
                          {renderEditable("heading", c.heading, "h2", headingStyle)}
                          {renderEditable("body", c.body, "p", bodyStyle)}
                          {c.buttonText && (
                            <div className="fs-actions">
                              <span
                                className="fs-btn"
                                style={{
                                  backgroundColor:
                                    s.theme === "accent" ? "#111318" : colors.accent,
                                  color: "#FFFFFF",
                                  borderRadius: `${s.buttonRadius}px`,
                                }}
                              >
                                {renderEditable("buttonText", c.buttonText, "span")}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* FOOTER */}
                      {block.type === "footer" && (
                        <div>
                          {renderEditable("copyright", c.copyright, "p", {
                            fontSize: `${Math.max(13, s.bodySize - 2)}px`,
                            color: colors.muted,
                            margin: 0,
                          })}
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}
