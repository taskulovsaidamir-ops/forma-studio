import fs from "fs/promises";
import path from "path";
import JSZip from "jszip";
import { compileFullSiteCss, formatUzs } from "./styles";
import { getUploadsDir } from "./storage";
import { renderChromeHtmlWithFields } from "./translate";
import { CmsDatabase, CmsItem, LocalizedText, SiteBlock, SiteState } from "./types";

function escHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function localizedSpan(text: LocalizedText | undefined, tag = "span", className = ""): string {
  const ru = escHtml(text?.ru || text?.uz || "");
  const uz = escHtml(text?.uz || text?.ru || "");
  const cls = className ? ` class="${className}"` : "";
  return `<${tag}${cls} data-i18n-ru="${ru}" data-i18n-uz="${uz}">${ru}</${tag}>`;
}

function rewriteAssetUrl(url: string | undefined, assetFilenames: Set<string>, prefix = ""): string {
  if (!url) return "";
  const match = url.match(/\/api\/uploads\/([a-zA-Z0-9._-]+\.webp)$/);
  if (match) {
    assetFilenames.add(match[1]);
    return `${prefix}assets/${match[1]}`;
  }
  return url;
}

function renderBlockHtml(
  block: SiteBlock,
  cms: CmsDatabase,
  assetFilenames: Set<string>
): string {
  if (block.hidden) return "";

  const bgImageUrl = rewriteAssetUrl(block.style.bgImage, assetFilenames);
  const bgLayer = bgImageUrl
    ? `<div class="fs-bg-layer" style="background-image:url('${escHtml(bgImageUrl)}')"></div><div class="fs-bg-overlay" style="background:rgba(0,0,0,${(block.style.bgOverlay / 100).toFixed(2)})"></div>`
    : "";

  if (block.type === "chrome" && block.chromeData) {
    const ruHtml = renderChromeHtmlWithFields(block.chromeData.html, block.chromeData.fields, "ru");
    const uzHtml = renderChromeHtmlWithFields(block.chromeData.html, block.chromeData.fields, "uz");
    return `<section class="fs-section" data-block-id="${escHtml(block.id)}" data-block-type="chrome">
  ${bgLayer}
  <div class="fs-inner">
    <div class="fs-chrome-root" data-chrome-lang="ru">${ruHtml}</div>
    <div class="fs-chrome-root" data-chrome-lang="uz" style="display:none">${uzHtml}</div>
  </div>
</section>`;
  }

  const c = block.content;
  const imgUrl = rewriteAssetUrl(c.image, assetFilenames);

  if (block.type === "hero" || block.type === "text-media") {
    const splitCls =
      block.style.layout === "media-left"
        ? "fs-split is-media-left"
        : block.style.layout === "stacked" || !imgUrl
          ? "fs-split is-stacked"
          : "fs-split";
    return `<section class="fs-section" id="${escHtml(block.id)}" data-block-id="${escHtml(block.id)}">
  ${bgLayer}
  <div class="fs-inner">
    <div class="${splitCls}">
      <div class="fs-text-col">
        ${c.eyebrow ? localizedSpan(c.eyebrow, "div", "fs-eyebrow") : ""}
        ${c.heading ? localizedSpan(c.heading, block.type === "hero" ? "h1" : "h2", "fs-heading") : ""}
        ${c.body ? localizedSpan(c.body, "p", "fs-body") : ""}
        <div class="fs-actions">
          ${c.buttonText ? `<a class="fs-btn fs-btn-primary" href="${escHtml(c.buttonHref || "#")}">${localizedSpan(c.buttonText)}</a>` : ""}
          ${c.secondaryButtonText ? `<a class="fs-btn fs-btn-secondary" href="#${escHtml(block.id)}">${localizedSpan(c.secondaryButtonText)}</a>` : ""}
        </div>
      </div>
      ${imgUrl ? `<div class="fs-media"><img class="fs-media-img fs-card" src="${escHtml(imgUrl)}" alt="${escHtml(c.imageAlt?.ru || c.heading?.ru || "")}" /></div>` : ""}
    </div>
  </div>
</section>`;
  }

  if (block.type === "features") {
    const cards = (c.items || [])
      .map(
        (item) => `<article class="fs-card">
        <div class="fs-card-body">
          ${localizedSpan(item.title, "h3", "fs-card-title")}
          ${localizedSpan(item.description, "p", "fs-body")}
        </div>
      </article>`
      )
      .join("\n");
    return `<section class="fs-section" id="${escHtml(block.id)}" data-block-id="${escHtml(block.id)}">
  ${bgLayer}
  <div class="fs-inner">
    ${c.eyebrow ? localizedSpan(c.eyebrow, "div", "fs-eyebrow") : ""}
    ${c.heading ? localizedSpan(c.heading, "h2", "fs-heading") : ""}
    ${c.body ? localizedSpan(c.body, "p", "fs-body") : ""}
    <div class="fs-grid">${cards}</div>
  </div>
</section>`;
  }

  if (block.type === "catalog" || block.type === "news") {
    const kind = block.type === "catalog" ? "product" : "news";
    const categoryIds = new Set(
      cms.categories.filter((cat) => cat.kind === kind).map((cat) => cat.id)
    );
    const published = cms.items.filter((item) => {
      if (item.status !== "published") return false;
      if (c.cmsCategoryFilter && c.cmsCategoryFilter !== "all") {
        return item.categoryId === c.cmsCategoryFilter;
      }
      return categoryIds.has(item.categoryId);
    });

    const cards = published
      .map((item) => {
        const itemImg = rewriteAssetUrl(item.image, assetFilenames);
        return `<article class="fs-card">
          ${itemImg ? `<img class="fs-media-img" src="${escHtml(itemImg)}" alt="${escHtml(item.title.ru)}" style="aspect-ratio:16/10;object-fit:cover" />` : ""}
          <div class="fs-card-body">
            ${item.badge ? localizedSpan(item.badge, "div", "fs-eyebrow") : ""}
            <h3 style="margin:0;font-size:18px"><a href="items/${escHtml(item.slug)}.html" style="text-decoration:none">${localizedSpan(item.title)}</a></h3>
            ${localizedSpan(item.summary, "p", "fs-body")}
            ${typeof item.priceUzs === "number" ? `<div class="fs-price">${escHtml(formatUzs(item.priceUzs))}</div>` : ""}
            <a class="fs-btn fs-btn-secondary" style="margin-top:auto;align-self:flex-start" href="items/${escHtml(item.slug)}.html" data-i18n-ru="Открыть" data-i18n-uz="Ochish">Открыть</a>
          </div>
        </article>`;
      })
      .join("\n");

    return `<section class="fs-section" id="${escHtml(block.id)}" data-block-id="${escHtml(block.id)}">
  ${bgLayer}
  <div class="fs-inner">
    ${c.eyebrow ? localizedSpan(c.eyebrow, "div", "fs-eyebrow") : ""}
    ${c.heading ? localizedSpan(c.heading, "h2", "fs-heading") : ""}
    ${c.body ? localizedSpan(c.body, "p", "fs-body") : ""}
    <div class="fs-grid">${cards}</div>
  </div>
</section>`;
  }

  if (block.type === "stats") {
    const cards = (c.stats || [])
      .map(
        (st) => `<div class="fs-card"><div class="fs-card-body"><div class="fs-stat-value">${escHtml(st.value)}</div>${localizedSpan(st.label, "div", "fs-body")}</div></div>`
      )
      .join("\n");
    return `<section class="fs-section" id="${escHtml(block.id)}" data-block-id="${escHtml(block.id)}">
  ${bgLayer}
  <div class="fs-inner">
    ${c.eyebrow ? localizedSpan(c.eyebrow, "div", "fs-eyebrow") : ""}
    ${c.heading ? localizedSpan(c.heading, "h2", "fs-heading") : ""}
    <div class="fs-grid">${cards}</div>
  </div>
</section>`;
  }

  if (block.type === "cta") {
    return `<section class="fs-section" id="${escHtml(block.id)}" data-block-id="${escHtml(block.id)}">
  ${bgLayer}
  <div class="fs-inner">
    ${c.eyebrow ? localizedSpan(c.eyebrow, "div", "fs-eyebrow") : ""}
    ${c.heading ? localizedSpan(c.heading, "h2", "fs-heading") : ""}
    ${c.body ? localizedSpan(c.body, "p", "fs-body") : ""}
    <div class="fs-actions">
      ${c.buttonText ? `<a class="fs-btn fs-btn-primary" href="${escHtml(c.buttonHref || "#")}">${localizedSpan(c.buttonText)}</a>` : ""}
    </div>
  </div>
</section>`;
  }

  return `<footer class="fs-section" data-block-id="${escHtml(block.id)}">
  <div class="fs-inner">
    ${c.copyright ? localizedSpan(c.copyright, "p", "fs-body") : ""}
  </div>
</footer>`;
}

function renderItemDetailPage(
  item: CmsItem,
  site: SiteState,
  assetFilenames: Set<string>
): string {
  const imgUrl = rewriteAssetUrl(item.image, assetFilenames, "../");
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escHtml(item.title.ru)} — ${escHtml(site.siteName.ru)}</title>
  <link rel="stylesheet" href="../styles.css" />
</head>
<body>
  <header class="fs-topbar">
    <a class="fs-brand" href="../index.html">${localizedSpan(site.siteName)}</a>
    <div class="fs-lang-switch">
      <button class="fs-lang-btn is-active" data-set-lang="ru">RU</button>
      <button class="fs-lang-btn" data-set-lang="uz">UZ</button>
    </div>
  </header>
  <main style="max-width:900px;margin:48px auto;padding:0 24px">
    <a href="../index.html" class="fs-btn fs-btn-secondary" style="margin-bottom:24px" data-i18n-ru="← Назад на главную" data-i18n-uz="← Bosh sahifaga qaytish">← Назад на главную</a>
    ${imgUrl ? `<img src="${escHtml(imgUrl)}" alt="${escHtml(item.title.ru)}" style="width:100%;max-height:460px;object-fit:cover;border-radius:14px;margin-bottom:28px" />` : ""}
    ${item.badge ? localizedSpan(item.badge, "div", "fs-eyebrow") : ""}
    ${localizedSpan(item.title, "h1", "fs-heading")}
    ${typeof item.priceUzs === "number" ? `<div class="fs-price" style="font-size:24px;margin:16px 0">${escHtml(formatUzs(item.priceUzs))}</div>` : ""}
    ${localizedSpan(item.summary, "p", "fs-body")}
    <div style="margin-top:20px;line-height:1.75">${localizedSpan(item.body, "p")}</div>
  </main>
  <script src="../app.js"></script>
</body>
</html>`;
}

const EXPORT_APP_JS = `/* Forma Studio — Standalone Runtime (RU / UZ Switcher) */
(function () {
  function applyLang(lang) {
    document.documentElement.lang = lang;
    try { localStorage.setItem('fs_lang', lang); } catch (e) {}
    document.querySelectorAll('[data-i18n-ru]').forEach(function (el) {
      var val = el.getAttribute('data-i18n-' + lang);
      if (val !== null) el.textContent = val;
    });
    document.querySelectorAll('[data-chrome-lang]').forEach(function (el) {
      el.style.display = el.getAttribute('data-chrome-lang') === lang ? '' : 'none';
    });
    document.querySelectorAll('[data-set-lang]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-set-lang') === lang);
    });
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('[data-set-lang]') : null;
    if (!btn) return;
    applyLang(btn.getAttribute('data-set-lang') || 'ru');
  });

  var initial = 'ru';
  try { initial = localStorage.getItem('fs_lang') || 'ru'; } catch (e) {}
  applyLang(initial);
})();
`;

export async function buildSiteExportZip(site: SiteState, cms: CmsDatabase): Promise<Buffer> {
  const zip = new JSZip();
  const assetFilenames = new Set<string>();

  const blocksHtml = site.blocks
    .map((b) => renderBlockHtml(b, cms, assetFilenames))
    .filter(Boolean)
    .join("\n\n");

  const indexHtml = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escHtml(site.siteName.ru)}</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <header class="fs-topbar">
    <a class="fs-brand" href="index.html">${localizedSpan(site.siteName)}</a>
    <div class="fs-lang-switch">
      <button class="fs-lang-btn is-active" data-set-lang="ru">RU</button>
      <button class="fs-lang-btn" data-set-lang="uz">UZ</button>
    </div>
  </header>
  <main>
${blocksHtml}
  </main>
  <script src="app.js"></script>
</body>
</html>`;

  const stylesCss = compileFullSiteCss(site.blocks, site.palette);

  zip.file("index.html", indexHtml);
  zip.file("styles.css", stylesCss);
  zip.file("app.js", EXPORT_APP_JS);

  // Add detail pages for all published CMS items
  const publishedItems = cms.items.filter((i) => i.status === "published");
  for (const item of publishedItems) {
    zip.file(`items/${item.slug}.html`, renderItemDetailPage(item, site, assetFilenames));
  }

  // Copy all referenced uploaded .webp files into assets/
  const uploadsDir = getUploadsDir();
  try {
    const existingUploads = await fs.readdir(uploadsDir);
    for (const file of existingUploads) {
      if (file.endsWith(".webp")) {
        assetFilenames.add(file);
      }
    }
  } catch {
    // uploads dir may not exist yet
  }

  for (const filename of assetFilenames) {
    try {
      const buf = await fs.readFile(path.join(uploadsDir, filename));
      zip.file(`assets/${filename}`, buf);
    } catch {
      // skip missing file
    }
  }

  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}
