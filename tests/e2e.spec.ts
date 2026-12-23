import { expect, test } from "@playwright/test";
import JSZip from "jszip";
import sharp from "sharp";

test.describe("Forma Studio — Full E2E Verification", () => {
  test("End-to-end builder, responsive styles, WebP upload, Chrome import, Mini-CMS, and ZIP export", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    await expect(page.getByText("Forma Studio")).toBeVisible();

    // 1. Canvas mouse wheel scrolling (scrollTop > 0)
    const canvas = page.getByTestId("canvas-scroll");
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(200);
    const scrollTop = await canvas.evaluate((el) => el.scrollTop);
    expect(scrollTop).toBeGreaterThan(0);

    // 2. Switch templates, breakpoints, Drag-and-Drop, and Undo / Redo
    await page.getByTestId("template-select").selectOption("news");
    await expect(page.getByText("Toshkent Jurnal")).toBeVisible();
    await page.getByTestId("template-select").selectOption("shop");
    await expect(page.getByText("Qora & Oq Home")).toBeVisible();

    // Breakpoints
    await page.getByTestId("bp-tablet").click();
    await expect(page.getByTestId("canvas-width-label")).toHaveText("768px");
    await page.getByTestId("bp-mobile").click();
    await expect(page.getByTestId("canvas-width-label")).toHaveText("390px");
    await page.getByTestId("bp-desktop").click();
    await expect(page.getByTestId("canvas-width-label")).toHaveText("1280px");

    // Drag-and-Drop reorder (block 0 -> block 1)
    const firstBlockIdBefore = await page
      .locator("[data-canvas-block-id]")
      .nth(0)
      .getAttribute("data-canvas-block-id");
    const secondBlockIdBefore = await page
      .locator("[data-canvas-block-id]")
      .nth(1)
      .getAttribute("data-canvas-block-id");

    await page
      .locator("[data-canvas-block-id]")
      .nth(0)
      .click({ position: { x: 12, y: 12 } });
    await page
      .getByTestId("block-drag-handle-0")
      .dragTo(page.locator("[data-canvas-block-id]").nth(1), {
        targetPosition: { x: 24, y: 24 },
      });

    const firstBlockIdAfterDnD = await page
      .locator("[data-canvas-block-id]")
      .nth(0)
      .getAttribute("data-canvas-block-id");
    expect(firstBlockIdAfterDnD).toBe(secondBlockIdBefore);

    // Undo / Redo
    await page.getByTestId("btn-undo").click();
    const firstBlockAfterUndo = await page
      .locator("[data-canvas-block-id]")
      .nth(0)
      .getAttribute("data-canvas-block-id");
    expect(firstBlockAfterUndo).toBe(firstBlockIdBefore);

    await page.getByTestId("btn-redo").click();
    const firstBlockAfterRedo = await page
      .locator("[data-canvas-block-id]")
      .nth(0)
      .getAttribute("data-canvas-block-id");
    expect(firstBlockAfterRedo).toBe(secondBlockIdBefore);

    // Undo back so Hero block is first and selected
    await page.getByTestId("btn-undo").click();
    await page.locator("[data-canvas-block-id]").nth(0).click();

    // 3. Pro Design Inspector sliders: width, minHeight, borderRadius, alignX + separate Mobile style
    await page.getByTestId("slider-width-num").fill("92");
    await page.getByTestId("slider-minheight-num").fill("420");
    await page.getByTestId("align-x-center").click();

    // Open "Скругление, рамки и тень" accordion and change borderRadius
    await page.getByRole("button", { name: "Скругление, рамки и тень" }).click();
    await page.getByTestId("slider-radius-num").fill("24");

    // Switch to Mobile breakpoint and apply a Mobile-only width & padding override
    await page.getByTestId("inspector-bp-mobile").click();
    await page.getByTestId("slider-width-num").fill("100");
    await page.getByTestId("slider-minheight-num").fill("300");
    await page.getByTestId("inspector-bp-desktop").click();
    // Desktop value should remain intact (92)
    await expect(page.getByTestId("slider-width-num")).toHaveValue("92");

    // 4. Upload a real PNG image -> auto-compress to .webp -> displayed without 404
    const pngBuffer = await sharp({
      create: {
        width: 320,
        height: 200,
        channels: 4,
        background: { r: 232, g: 93, b: 42, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    await page.getByTestId("inspector-tab-content").click();
    await page.getByTestId("inspector-image-upload").setInputFiles({
      name: "test-studio-banner.png",
      mimeType: "image/png",
      buffer: pngBuffer,
    });

    const previewImg = page.getByTestId("inspector-image-preview");
    await expect(previewImg).toHaveAttribute("src", /\/api\/uploads\/.*\.webp$/);
    const uploadedSrc = await previewImg.getAttribute("src");
    expect(uploadedSrc).toBeTruthy();

    const imgResp = await request.get(uploadedSrc!);
    expect(imgResp.status()).toBe(200);
    expect(imgResp.headers()["content-type"]).toContain("image/webp");

    // 5. Import Chrome block via POST /api/blocks/import (with CORS & autoTranslate: true)
    const optionsRes = await request.fetch("/api/blocks/import", { method: "OPTIONS" });
    expect(optionsRes.status()).toBe(204);
    expect(optionsRes.headers()["access-control-allow-origin"]).toBe("*");

    const importRes = await request.post("/api/blocks/import", {
      data: {
        name: "Promo Chrome Banner",
        html: `<div class="chrome-promo-box"><h2 data-field="promo_title">Специальное предложение</h2><p data-field="promo_desc">Быстрая доставка по Ташкенту</p><a class="btn" data-field="promo_cta">Заказать</a></div>`,
        css: `.chrome-promo-box { padding: 32px; background: #1e293b; color: #ffffff; border-radius: 16px; } .chrome-promo-box .btn { display: inline-block; padding: 10px 18px; }`,
        designPrompt: "Editorial dark banner with strong typographic hierarchy and high-contrast CTA.",
        autoTranslate: true,
      },
    });
    expect(importRes.status()).toBe(201);
    expect(importRes.headers()["access-control-allow-origin"]).toBe("*");
    const importedJson = (await importRes.json()) as {
      ok: boolean;
      block: { id: string; fields: Record<string, { ru: string; uz: string }> };
    };
    expect(importedJson.ok).toBe(true);
    expect(importedJson.block.fields.promo_title.uz).toBeTruthy();

    // Open Chrome tab, view Design Prompt, add to canvas
    await page.getByTestId("left-tab-chrome").click();
    await page.getByTestId("chrome-view-prompt").first().click();
    await expect(page.getByTestId("design-prompt-modal")).toContainText(
      "Editorial dark banner with strong typographic hierarchy"
    );
    await page.getByRole("button", { name: "Закрыть" }).click();

    await page.getByTestId("chrome-add-btn").first().click();

    // In Right Inspector: toggle "Адаптировать под палитру сайта" and edit data-field in RU & UZ
    await page.getByTestId("inspector-tab-content").click();
    await page.getByTestId("toggle-adapt-palette").click();
    await expect(page.getByTestId("toggle-adapt-palette")).toHaveAttribute("aria-checked", "true");

    await page.getByTestId("chrome-field-promo_title").fill("Скидка 25% на коллекцию");
    await page.getByTestId("lang-uz").click();
    await page.getByTestId("chrome-field-promo_title").fill("Kolleksiyaga 25% chegirma");
    await expect(page.getByText("Kolleksiyaga 25% chegirma")).toBeVisible();
    await page.getByTestId("lang-ru").click();
    await expect(page.getByText("Скидка 25% на коллекцию")).toBeVisible();

    // 6. Mini-CMS: create category and product in UZS
    await page.getByTestId("mode-cms").click();
    await page.getByTestId("cms-new-category-btn").click();
    await page.getByTestId("cms-cat-ru").fill("Аудиотехника");
    await page.getByTestId("cms-cat-uz").fill("Audiotexnika");
    await page.getByTestId("cms-cat-kind").selectOption("product");
    await page.getByTestId("cms-cat-submit").click();
    await expect(page.getByRole("button", { name: "Аудиотехника" })).toBeVisible();

    await page.getByTestId("cms-new-item-btn").click();
    await page.getByTestId("cms-item-title-ru").fill("Студийные мониторы Forma Pro");
    await page.getByTestId("cms-item-title-uz").fill("Forma Pro studiya monitorlari");
    await page.getByTestId("cms-item-price").fill("4250000");
    await page.getByTestId("cms-item-summary-ru").fill("Точный референсный звук для мастеринга.");
    await page.getByTestId("cms-item-save").click();

    await expect(page.getByText("Студийные мониторы Forma Pro")).toBeVisible();
    await expect(page.getByText("4 250 000 UZS")).toBeVisible();

    // 7. Download autonomous ZIP and inspect its contents
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByTestId("btn-export-zip").click(),
    ]);
    const zipPath = await download.path();
    expect(zipPath).toBeTruthy();

    const fs = await import("fs/promises");
    const zipBuffer = await fs.readFile(zipPath!);
    const zip = await JSZip.loadAsync(zipBuffer);
    const fileNames = Object.keys(zip.files);

    expect(fileNames).toContain("index.html");
    expect(fileNames).toContain("styles.css");
    expect(fileNames).toContain("app.js");
    expect(fileNames.some((f) => f.startsWith("items/") && f.endsWith(".html"))).toBe(true);
    expect(fileNames.some((f) => f.startsWith("assets/") && f.endsWith(".webp"))).toBe(true);

    const stylesCss = await zip.file("styles.css")!.async("string");
    expect(stylesCss).toContain("@media (max-width: 768px)");
    expect(stylesCss).toContain(".chrome-promo-box");

    const indexHtml = await zip.file("index.html")!.async("string");
    expect(indexHtml).toContain("Скидка 25% на коллекцию");
    expect(indexHtml).toContain("Kolleksiyaga 25% chegirma");
  });
});
