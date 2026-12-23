import {
  BlockStyle,
  BlockStyleBase,
  Breakpoint,
  HeadingFontChoice,
  ShadowPreset,
  SiteBlock,
  SitePalette,
} from "./types";

export const DEFAULT_BLOCK_STYLE: BlockStyleBase = {
  widthPercent: 100,
  containerWidth: 1160,
  minHeight: 0,
  alignX: "left",
  alignY: "center",
  layout: "text-left",
  columns: 3,
  gap: 24,

  paddingTop: 64,
  paddingBottom: 64,
  paddingX: 32,
  marginTop: 0,
  marginBottom: 0,

  borderRadius: 0,
  cardRadius: 12,
  buttonRadius: 8,
  borderWidth: 0,
  borderColor: "#E5E7EB",
  shadow: "none",
  opacity: 100,

  theme: "auto",
  bgColor: "",
  bgGradient: "",
  bgImage: "",
  bgOverlay: 45,
  textColor: "",
  accentColor: "",

  headingFont: "auto",
  headingSize: 42,
  bodySize: 16,
  fontWeight: 700,
  lineHeight: 1.25,
  letterSpacing: -0.02,
};

export function createBlockStyle(overrides: Partial<BlockStyleBase> = {}): BlockStyle {
  return {
    ...DEFAULT_BLOCK_STYLE,
    ...overrides,
    responsive: {},
  };
}

export function resolveStyleForBreakpoint(
  style: BlockStyle,
  breakpoint: Breakpoint
): BlockStyleBase {
  const base: BlockStyleBase = {
    widthPercent: style.widthPercent,
    containerWidth: style.containerWidth,
    minHeight: style.minHeight,
    alignX: style.alignX,
    alignY: style.alignY,
    layout: style.layout,
    columns: style.columns,
    gap: style.gap,
    paddingTop: style.paddingTop,
    paddingBottom: style.paddingBottom,
    paddingX: style.paddingX,
    marginTop: style.marginTop,
    marginBottom: style.marginBottom,
    borderRadius: style.borderRadius,
    cardRadius: style.cardRadius,
    buttonRadius: style.buttonRadius,
    borderWidth: style.borderWidth,
    borderColor: style.borderColor,
    shadow: style.shadow,
    opacity: style.opacity,
    theme: style.theme,
    bgColor: style.bgColor,
    bgGradient: style.bgGradient,
    bgImage: style.bgImage,
    bgOverlay: style.bgOverlay,
    textColor: style.textColor,
    accentColor: style.accentColor,
    headingFont: style.headingFont,
    headingSize: style.headingSize,
    bodySize: style.bodySize,
    fontWeight: style.fontWeight,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
  };

  if (breakpoint === "desktop") return base;
  const tabletMerged: BlockStyleBase = {
    ...base,
    ...(style.responsive?.tablet ?? {}),
  };
  if (breakpoint === "tablet") return tabletMerged;
  return {
    ...tabletMerged,
    ...(style.responsive?.mobile ?? {}),
  };
}

export function hasResponsiveOverride<K extends keyof BlockStyleBase>(
  style: BlockStyle,
  breakpoint: Breakpoint,
  key: K
): boolean {
  if (breakpoint === "desktop") return false;
  const bucket = style.responsive?.[breakpoint];
  return bucket !== undefined && bucket[key] !== undefined;
}

export function updateStyleField<K extends keyof BlockStyleBase>(
  style: BlockStyle,
  breakpoint: Breakpoint,
  key: K,
  value: BlockStyleBase[K]
): BlockStyle {
  if (breakpoint === "desktop") {
    return {
      ...style,
      [key]: value,
    };
  }
  return {
    ...style,
    responsive: {
      ...style.responsive,
      [breakpoint]: {
        ...(style.responsive?.[breakpoint] ?? {}),
        [key]: value,
      },
    },
  };
}

export function shadowToCss(shadow: ShadowPreset): string {
  switch (shadow) {
    case "sm":
      return "0 2px 8px rgba(15, 23, 42, 0.08)";
    case "md":
      return "0 10px 25px rgba(15, 23, 42, 0.12)";
    case "lg":
      return "0 20px 45px rgba(15, 23, 42, 0.18)";
    case "xl":
      return "0 30px 70px rgba(15, 23, 42, 0.28)";
    default:
      return "none";
  }
}

export function headingFontToCss(choice: HeadingFontChoice, palette: SitePalette): string {
  switch (choice) {
    case "sans":
      return "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif";
    case "serif":
      return "'Newsreader', Georgia, 'Times New Roman', serif";
    case "mono":
      return "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace";
    default:
      return palette.headingFontFamily;
  }
}

export function resolveColors(s: BlockStyleBase, palette: SitePalette) {
  let bg = palette.surface;
  let text = palette.text;
  let muted = palette.muted;
  let accent = palette.accent;
  let border = palette.border;

  if (s.theme === "light") {
    bg = "#FFFFFF";
    text = "#111318";
    muted = "#5A6072";
    border = "#E5E7EB";
  } else if (s.theme === "warm") {
    bg = "#F7F4EE";
    text = "#1A1815";
    muted = "#645D53";
    border = "#E5DFD3";
  } else if (s.theme === "dark") {
    bg = "#121418";
    text = "#F6F7F9";
    muted = "#9CA3AF";
    border = "#282D37";
  } else if (s.theme === "accent") {
    bg = palette.accent;
    text = palette.accentContrast;
    muted = palette.accentContrast;
    border = "rgba(255,255,255,0.22)";
  }

  if (s.bgColor) bg = s.bgColor;
  if (s.textColor) text = s.textColor;
  if (s.accentColor) accent = s.accentColor;

  return { bg, text, muted, accent, border };
}

function buildDeclarationRules(
  selector: string,
  s: Partial<BlockStyleBase>,
  palette: SitePalette,
  isBase: boolean
): string[] {
  const rules: string[] = [];
  const sectionDecls: string[] = [];
  const innerDecls: string[] = [];
  const gridDecls: string[] = [];
  const headingDecls: string[] = [];
  const bodyDecls: string[] = [];
  const cardDecls: string[] = [];
  const btnDecls: string[] = [];

  if (s.widthPercent !== undefined) {
    sectionDecls.push(`width: ${s.widthPercent}%;`);
    if (s.widthPercent < 100) {
      sectionDecls.push(`margin-left: auto; margin-right: auto;`);
    }
  }
  if (s.minHeight !== undefined) {
    sectionDecls.push(`min-height: ${s.minHeight}px;`);
  }
  if (s.marginTop !== undefined) sectionDecls.push(`margin-top: ${s.marginTop}px;`);
  if (s.marginBottom !== undefined) sectionDecls.push(`margin-bottom: ${s.marginBottom}px;`);
  if (s.paddingTop !== undefined) sectionDecls.push(`padding-top: ${s.paddingTop}px;`);
  if (s.paddingBottom !== undefined) sectionDecls.push(`padding-bottom: ${s.paddingBottom}px;`);
  if (s.paddingX !== undefined) {
    sectionDecls.push(`padding-left: ${s.paddingX}px; padding-right: ${s.paddingX}px;`);
  }
  if (s.borderRadius !== undefined) sectionDecls.push(`border-radius: ${s.borderRadius}px;`);
  if (s.borderWidth !== undefined || s.borderColor !== undefined) {
    const bw = s.borderWidth ?? 0;
    const bc = s.borderColor || palette.border;
    sectionDecls.push(bw > 0 ? `border: ${bw}px solid ${bc};` : `border: 0 solid transparent;`);
  }
  if (s.shadow !== undefined) sectionDecls.push(`box-shadow: ${shadowToCss(s.shadow)};`);
  if (s.opacity !== undefined) sectionDecls.push(`opacity: ${(s.opacity / 100).toFixed(2)};`);

  if (
    isBase ||
    s.theme !== undefined ||
    s.bgColor !== undefined ||
    s.bgGradient !== undefined ||
    s.textColor !== undefined ||
    s.accentColor !== undefined
  ) {
    const fullStyle = { ...DEFAULT_BLOCK_STYLE, ...s };
    const colors = resolveColors(fullStyle, palette);
    sectionDecls.push(`background-color: ${colors.bg};`);
    sectionDecls.push(`color: ${colors.text};`);
    sectionDecls.push(`--fs-bg: ${colors.bg};`);
    sectionDecls.push(`--fs-text: ${colors.text};`);
    sectionDecls.push(`--fs-muted: ${colors.muted};`);
    sectionDecls.push(`--fs-accent: ${colors.accent};`);
    sectionDecls.push(`--fs-border: ${colors.border};`);
    if (s.bgGradient) {
      sectionDecls.push(`background-image: ${s.bgGradient};`);
    }
  }

  if (s.alignY !== undefined) {
    const mapY = { top: "flex-start", center: "center", bottom: "flex-end" };
    sectionDecls.push(`display: flex; flex-direction: column; justify-content: ${mapY[s.alignY]};`);
  }

  if (s.containerWidth !== undefined) {
    innerDecls.push(`max-width: ${s.containerWidth}px; width: 100%; margin: 0 auto;`);
  }
  if (s.alignX !== undefined) {
    innerDecls.push(`text-align: ${s.alignX};`);
    const justifyMap = { left: "flex-start", center: "center", right: "flex-end" };
    innerDecls.push(`--fs-justify: ${justifyMap[s.alignX]};`);
  }
  if (s.gap !== undefined) {
    innerDecls.push(`--fs-gap: ${s.gap}px;`);
    gridDecls.push(`gap: ${s.gap}px;`);
  }
  if (s.columns !== undefined) {
    gridDecls.push(`grid-template-columns: repeat(${s.columns}, minmax(0, 1fr));`);
  }

  if (s.headingFont !== undefined) {
    headingDecls.push(`font-family: ${headingFontToCss(s.headingFont, palette)};`);
  }
  if (s.headingSize !== undefined) headingDecls.push(`font-size: ${s.headingSize}px;`);
  if (s.fontWeight !== undefined) headingDecls.push(`font-weight: ${s.fontWeight};`);
  if (s.lineHeight !== undefined) headingDecls.push(`line-height: ${s.lineHeight};`);
  if (s.letterSpacing !== undefined) headingDecls.push(`letter-spacing: ${s.letterSpacing}em;`);

  if (s.bodySize !== undefined) bodyDecls.push(`font-size: ${s.bodySize}px;`);
  if (s.cardRadius !== undefined) cardDecls.push(`border-radius: ${s.cardRadius}px;`);
  if (s.buttonRadius !== undefined) btnDecls.push(`border-radius: ${s.buttonRadius}px;`);

  if (sectionDecls.length) rules.push(`${selector} { ${sectionDecls.join(" ")} }`);
  if (innerDecls.length) rules.push(`${selector} .fs-inner { ${innerDecls.join(" ")} }`);
  if (gridDecls.length) rules.push(`${selector} .fs-grid { ${gridDecls.join(" ")} }`);
  if (headingDecls.length) rules.push(`${selector} .fs-heading { ${headingDecls.join(" ")} }`);
  if (bodyDecls.length) rules.push(`${selector} .fs-body { ${bodyDecls.join(" ")} }`);
  if (cardDecls.length) rules.push(`${selector} .fs-card { ${cardDecls.join(" ")} }`);
  if (btnDecls.length) rules.push(`${selector} .fs-btn { ${btnDecls.join(" ")} }`);

  return rules;
}

/**
 * Scope arbitrary CSS rules from an imported Chrome block under a specific wrapper selector.
 */
export function scopeChromeCss(rawCss: string, scopeSelector: string): string {
  if (!rawCss.trim()) return "";
  // Prefix top-level selectors while keeping @media blocks valid
  return rawCss.replace(/(^|\}|;)\s*([^{@}][^{]*?)\s*\{/g, (match, prefix, selectorGroup) => {
    const trimmed = String(selectorGroup).trim();
    if (!trimmed || trimmed.startsWith("from") || trimmed.startsWith("to") || /^\d+%/.test(trimmed)) {
      return match;
    }
    const scoped = trimmed
      .split(",")
      .map((part) => {
        const p = part.trim();
        if (!p) return "";
        if (p === ":root" || p === "body" || p === "html") return scopeSelector;
        return `${scopeSelector} ${p}`;
      })
      .filter(Boolean)
      .join(", ");
    return `${prefix}\n${scoped} {`;
  });
}

export function compileBlockCss(block: SiteBlock, palette: SitePalette): string {
  const selector = `[data-block-id="${block.id}"]`;
  const chunks: string[] = [];

  chunks.push(...buildDeclarationRules(selector, block.style, palette, true));

  // Chrome block custom CSS + optional palette adaptation
  if (block.type === "chrome" && block.chromeData) {
    const chromeScope = `${selector} .fs-chrome-root`;
    if (block.chromeData.css) {
      chunks.push(scopeChromeCss(block.chromeData.css, chromeScope));
    }
    if (block.chromeData.adaptPalette) {
      chunks.push(
        `${chromeScope} { --site-bg: ${palette.surface}; --site-surface: ${palette.surfaceAlt}; --site-text: ${palette.text}; --site-muted: ${palette.muted}; --site-accent: ${palette.accent}; --site-border: ${palette.border}; background-color: ${palette.surface} !important; color: ${palette.text} !important; font-family: ${palette.bodyFontFamily} !important; }`,
        `${chromeScope} h1, ${chromeScope} h2, ${chromeScope} h3 { color: ${palette.text} !important; font-family: ${palette.headingFontFamily} !important; }`,
        `${chromeScope} a, ${chromeScope} button, ${chromeScope} .btn, ${chromeScope} [data-field*="cta"], ${chromeScope} [data-field*="button"] { background-color: ${palette.accent} !important; color: ${palette.accentContrast} !important; border-color: ${palette.accent} !important; }`
      );
    }
  }

  // Responsive Tablet (@media max-width: 1024px)
  const tablet = block.style.responsive?.tablet;
  if (tablet && Object.keys(tablet).length > 0) {
    const tabletRules = buildDeclarationRules(selector, tablet, palette, false);
    if (tabletRules.length > 0) {
      chunks.push(`@media (max-width: 1024px) {\n  ${tabletRules.join("\n  ")}\n}`);
    }
  }

  // Responsive Mobile (@media max-width: 768px)
  const mobile = block.style.responsive?.mobile;
  if (mobile && Object.keys(mobile).length > 0) {
    const mobileRules = buildDeclarationRules(selector, mobile, palette, false);
    if (mobileRules.length > 0) {
      chunks.push(`@media (max-width: 768px) {\n  ${mobileRules.join("\n  ")}\n}`);
    }
  }

  return chunks.join("\n");
}

export function compileFullSiteCss(blocks: SiteBlock[], palette: SitePalette): string {
  const baseCss = `/* Forma Studio — Compiled Site Stylesheet */
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: ${palette.surface}; color: ${palette.text}; font-family: ${palette.bodyFontFamily}; -webkit-font-smoothing: antialiased; }
img { max-width: 100%; display: block; }
a { color: inherit; }

.fs-topbar { position: sticky; top: 0; z-index: 40; display: flex; align-items: center; justify-content: space-between; padding: 14px 28px; background: ${palette.surface}; border-bottom: 1px solid ${palette.border}; }
.fs-brand { font-family: ${palette.headingFontFamily}; font-weight: 700; font-size: 18px; text-decoration: none; letter-spacing: -0.02em; }
.fs-lang-switch { display: inline-flex; gap: 4px; padding: 3px; border: 1px solid ${palette.border}; border-radius: 8px; }
.fs-lang-btn { border: 0; background: transparent; color: ${palette.muted}; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 6px; cursor: pointer; }
.fs-lang-btn.is-active { background: ${palette.accent}; color: ${palette.accentContrast}; }

.fs-section { position: relative; overflow: hidden; }
.fs-bg-layer { position: absolute; inset: 0; background-size: cover; background-position: center; z-index: 0; }
.fs-bg-overlay { position: absolute; inset: 0; z-index: 1; }
.fs-inner { position: relative; z-index: 2; }
.fs-split { display: grid; grid-template-columns: 1.05fr 0.95fr; align-items: center; gap: var(--fs-gap, 32px); }
.fs-split.is-media-left .fs-media { order: -1; }
.fs-split.is-stacked { grid-template-columns: 1fr; }
.fs-grid { display: grid; }
.fs-eyebrow { font-size: 12px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--fs-accent); margin-bottom: 12px; }
.fs-heading { margin: 0 0 16px; }
.fs-body { margin: 0 0 24px; line-height: 1.65; color: var(--fs-muted); }
.fs-actions { display: flex; flex-wrap: wrap; gap: 12px; justify-content: var(--fs-justify, flex-start); }
.fs-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 22px; font-size: 14px; font-weight: 600; text-decoration: none; border: 1px solid transparent; cursor: pointer; transition: opacity 0.15s ease; }
.fs-btn-primary { background: var(--fs-accent); color: ${palette.accentContrast}; }
.fs-btn-secondary { background: transparent; border-color: var(--fs-border); color: var(--fs-text); }
.fs-card { border: 1px solid var(--fs-border); background: rgba(255,255,255,0.03); overflow: hidden; display: flex; flex-direction: column; }
.fs-card-body { padding: 20px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
.fs-price { font-family: 'JetBrains Mono', monospace; font-weight: 700; font-size: 15px; color: var(--fs-accent); }
.fs-stat-value { font-family: 'JetBrains Mono', monospace; font-size: 40px; font-weight: 700; color: var(--fs-accent); line-height: 1.1; }
.fs-media-img { width: 100%; height: auto; object-fit: cover; }

@media (max-width: 1024px) {
  .fs-split { grid-template-columns: 1fr; }
}
@media (max-width: 768px) {
  .fs-topbar { padding: 12px 16px; }
  .fs-grid { grid-template-columns: 1fr; }
}
`;

  const blockRules = blocks
    .filter((b) => !b.hidden)
    .map((b) => compileBlockCss(b, palette))
    .join("\n\n");

  return `${baseCss}\n${blockRules}\n`;
}

export function formatUzs(price?: number): string {
  if (typeof price !== "number" || Number.isNaN(price)) return "";
  return `${Math.round(price)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ")} UZS`;
}
