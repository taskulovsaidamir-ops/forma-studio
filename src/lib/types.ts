export type Lang = "ru" | "uz";
export type Breakpoint = "desktop" | "tablet" | "mobile";

export interface LocalizedText {
  ru: string;
  uz: string;
}

export type BlockLayoutMode = "text-left" | "media-left" | "stacked";
export type HorizontalAlign = "left" | "center" | "right";
export type VerticalAlign = "top" | "center" | "bottom";
export type ShadowPreset = "none" | "sm" | "md" | "lg" | "xl";
export type SectionTheme = "auto" | "light" | "warm" | "dark" | "accent" | "custom";
export type HeadingFontChoice = "auto" | "sans" | "serif" | "mono";

export interface BlockStyleBase {
  // Layout & sizing
  widthPercent: number; // 40 - 100
  containerWidth: number; // 640 - 1440
  minHeight: number; // 0 - 900
  alignX: HorizontalAlign;
  alignY: VerticalAlign;
  layout: BlockLayoutMode;
  columns: 1 | 2 | 3 | 4;
  gap: number; // 8 - 64

  // Spacing
  paddingTop: number; // 0 - 180
  paddingBottom: number; // 0 - 180
  paddingX: number; // 0 - 96
  marginTop: number; // 0 - 120
  marginBottom: number; // 0 - 120

  // Radius, border & shadow
  borderRadius: number; // 0 - 48
  cardRadius: number; // 0 - 48
  buttonRadius: number; // 0 - 999 (Pill)
  borderWidth: number; // 0 - 8
  borderColor: string;
  shadow: ShadowPreset;
  opacity: number; // 10 - 100

  // Background & colors
  theme: SectionTheme;
  bgColor: string;
  bgGradient: string;
  bgImage: string;
  bgOverlay: number; // 0 - 90
  textColor: string;
  accentColor: string;

  // Typography
  headingFont: HeadingFontChoice;
  headingSize: number; // 20 - 84
  bodySize: number; // 12 - 24
  fontWeight: 400 | 500 | 600 | 700 | 800;
  lineHeight: number; // 1.0 - 2.0
  letterSpacing: number; // -0.05 - 0.15 (em)
}

export interface BlockStyle extends BlockStyleBase {
  responsive?: {
    tablet?: Partial<BlockStyleBase>;
    mobile?: Partial<BlockStyleBase>;
  };
}

export type BlockType =
  | "hero"
  | "features"
  | "catalog"
  | "news"
  | "text-media"
  | "stats"
  | "cta"
  | "footer"
  | "chrome";

export interface BlockCardItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  meta?: LocalizedText;
  image?: string;
}

export interface BlockStatItem {
  id: string;
  value: string;
  label: LocalizedText;
}

export interface BlockContent {
  eyebrow?: LocalizedText;
  heading?: LocalizedText;
  subheading?: LocalizedText;
  body?: LocalizedText;
  buttonText?: LocalizedText;
  buttonHref?: string;
  secondaryButtonText?: LocalizedText;
  image?: string;
  imageAlt?: LocalizedText;
  items?: BlockCardItem[];
  stats?: BlockStatItem[];
  cmsCategoryFilter?: string; // "all" or category id
  showPrices?: boolean;
  copyright?: LocalizedText;
}

export interface ChromeBlockData {
  importId: string;
  name: string;
  html: string;
  css: string;
  designPrompt?: string;
  sourceUrl?: string;
  adaptPalette: boolean;
  fields: Record<string, LocalizedText>;
}

export interface SiteBlock {
  id: string;
  type: BlockType;
  label: LocalizedText;
  hidden?: boolean;
  style: BlockStyle;
  content: BlockContent;
  chromeData?: ChromeBlockData;
}

export interface SitePalette {
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  accent: string;
  accentContrast: string;
  border: string;
  headingFontFamily: string;
  bodyFontFamily: string;
}

export type TemplateId = "news" | "shop" | "landing" | "corporate";

export interface SiteTemplate {
  id: TemplateId;
  name: LocalizedText;
  tagline: LocalizedText;
  category: LocalizedText;
  palette: SitePalette;
  blocks: SiteBlock[];
}

export interface ChromeBlockImport {
  id: string;
  name: string;
  html: string;
  css: string;
  designPrompt?: string;
  sourceUrl?: string;
  fields: Record<string, LocalizedText>;
  createdAt: string;
}

export interface CmsCategory {
  id: string;
  slug: string;
  name: LocalizedText;
  kind: "product" | "news" | "service";
}

export interface CmsItem {
  id: string;
  slug: string;
  categoryId: string;
  status: "published" | "draft";
  title: LocalizedText;
  summary: LocalizedText;
  body: LocalizedText;
  priceUzs?: number;
  image?: string;
  badge?: LocalizedText;
  createdAt: string;
}

export interface CmsDatabase {
  categories: CmsCategory[];
  items: CmsItem[];
}

export interface SiteState {
  templateId: TemplateId;
  siteName: LocalizedText;
  palette: SitePalette;
  blocks: SiteBlock[];
  updatedAt: string;
}
