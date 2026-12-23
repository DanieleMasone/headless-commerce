import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { products } from "../src/data/products";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function scan(page: Page, state: string): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
  expect(
    violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })),
    state,
  ).toEqual([]);
}

async function expectReflow(page: Page): Promise<void> {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
}

async function expectFilterContrast(page: Page): Promise<void> {
  const values = await page.getByRole("region", { name: "Filtri catalogo" }).evaluate((panel) => {
    const search = panel.querySelector("input[type=search]")!;
    const sort = panel.querySelector("select")!;
    const pixel = document.createElement("canvas").getContext("2d")!;

    function channelLuminance(color: string): number {
      pixel.clearRect(0, 0, 1, 1);
      pixel.fillStyle = color;
      pixel.fillRect(0, 0, 1, 1);
      const channels = Array.from(pixel.getImageData(0, 0, 1, 1).data)
        .slice(0, 3)
        .map((value) => {
          const srgb = value / 255;
          return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
        });
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    }

    function contrast(color: string, background: string): number {
      const first = channelLuminance(color);
      const second = channelLuminance(background);
      return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
    }

    function borderContrast(field: Element): number {
      const style = getComputedStyle(field);
      return Math.min(
        contrast(style.borderTopColor, style.backgroundColor),
        contrast(style.borderTopColor, getComputedStyle(panel).backgroundColor),
      );
    }

    return {
      placeholder: contrast(
        getComputedStyle(search, "::placeholder").color,
        getComputedStyle(search).backgroundColor,
      ),
      search: borderContrast(search),
      sort: borderContrast(sort),
    };
  });

  expect(values.placeholder).toBeGreaterThanOrEqual(4.5);
  expect(values.search).toBeGreaterThanOrEqual(3);
  expect(values.sort).toBeGreaterThanOrEqual(3);
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`scans storefront and checkout states in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 680 });

    for (const route of ["/", "/guide/", "/engineering/", "/checkout/", "/missing-a11y-route/"]) {
      const response = await page.goto(`${basePath}${route}`);
      expect(response?.status()).toBe(route.includes("missing") ? 404 : 200);
      await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveCount(1);
      await scan(page, route);
      if (route === "/") {
        await expectFilterContrast(page);
      }
      await expectReflow(page);
    }

    for (const product of products) {
      await page.goto(`${basePath}/product/${product.slug}/`);
      await expect(page.getByRole("heading", { level: 1, name: product.name })).toBeVisible();
      await expectReflow(page);
      if (product === products[0]) {
        await scan(page, "product details");
      }
    }

    await page.goto(`${basePath}/`);
    const openCart = page.getByRole("button", { name: /Apri carrello/ });
    await openCart.press("Enter");
    const drawer = page.getByRole("dialog", { name: "Carrello" });
    await expect(drawer.getByRole("heading", { name: "Il carrello è vuoto" })).toBeVisible();
    await scan(page, "empty cart");
    await page.keyboard.press("Escape");
    await expect(openCart).toBeFocused();

    await page.getByRole("button", { name: /Aggiungi Atlas Modular Desk Kit/ }).click();
    await scan(page, "populated cart");
    expect(await drawer.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
      true,
    );
    await drawer.getByRole("link", { name: "Vai al checkout" }).click();
    await expect(page.getByRole("heading", { name: "Sessione Stripe simulata" })).toBeVisible();
    await expectReflow(page);
    await page.getByRole("button", { name: "Simula errore" }).press("Enter");
    await expect(page.getByRole("heading", { name: "Checkout demo fallito" })).toBeFocused();
    await expectReflow(page);
    await scan(page, "checkout error and retry");
    await page.getByRole("button", { name: /Paga in modalit. demo/ }).press("Enter");
    await expect(page.getByRole("heading", { name: "Checkout demo completato" })).toBeFocused();
    await expectReflow(page);
    await scan(page, "checkout success");
  });
}

test("preserves keyboard focus with reduced motion, forced colors and larger text", async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto(`${basePath}/`);
  await page.addStyleTag({
    content: `
    * { letter-spacing: .12em !important; word-spacing: .16em !important; line-height: 1.5 !important; }
    p { margin-bottom: 2em !important; }
  `,
  });
  await expectReflow(page);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Salta al contenuto" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const search = page.getByRole("searchbox", { name: "Cerca prodotti" });
  await search.focus();
  const focus = await search.evaluate((element) => ({
    width: getComputedStyle(element).outlineWidth,
    style: getComputedStyle(element).outlineStyle,
    scroll: getComputedStyle(document.documentElement).scrollBehavior,
  }));
  expect(focus).toEqual({ width: "2px", style: "solid", scroll: "auto" });

  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  await expectReflow(page);
});

test("keeps focused catalog controls clear of the desktop sticky header", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${basePath}/`);
  await page
    .getByRole("navigation", { name: "Navigazione principale" })
    .getByRole("link", { name: "Catalogo" })
    .press("Enter");
  await expect(page).toHaveURL(/#catalogo$/);

  const search = page.getByRole("searchbox", { name: "Cerca prodotti" });
  await search.focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Tutte" })).toBeFocused();
  const header = await page.getByRole("banner").boundingBox();
  const target = await page.getByRole("button", { name: "Tutte" }).boundingBox();
  expect(header).not.toBeNull();
  expect(target).not.toBeNull();
  if (header && target) {
    expect(target.y).toBeGreaterThanOrEqual(header.y + header.height);
  }
});
