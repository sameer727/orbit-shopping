import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Automated axe-core scans of every primary screen and key states.
 * Automated checks are necessary but not sufficient — manual keyboard
 * checks are recorded separately in docs/TEST_REPORT.md.
 */

async function scan(page: import("@playwright/test").Page) {
  // Motion animations change computed colours mid-flight. Wait until every element
  // has reached its final opacity (Motion entrance stagger ≈ 0.55 s), so the scan
  // measures the resting UI, not a frame of the entrance.
  await page
    .waitForFunction(
      () => ![...document.querySelectorAll("body *")].some((el) => Number.parseFloat(getComputedStyle(el).opacity) < 1),
      undefined,
      { timeout: 5_000 },
    )
    .catch(() => {
      // decorative elements may legitimately never reach opacity 1; scan anyway
    });
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  return results.violations;
}

test("catalogue passes axe", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("product-card").first()).toBeVisible();
  const violations = await scan(page);
  expect(violations).toEqual([]);
});

test("bag (with items) passes axe", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Add to Bag — K75 Mechanical Keyboard/ }).click();
  await page.getByTestId("variant-sheet").getByRole("button", { name: "Graphite" }).click();
  await page.getByTestId("variant-add").click();
  await page.goto("/bag");
  const violations = await scan(page);
  expect(violations).toEqual([]);
});

test("empty bag passes axe", async ({ page }) => {
  await page.goto("/bag");
  await expect(page.getByTestId("bag-empty")).toBeVisible();
  const violations = await scan(page);
  expect(violations).toEqual([]);
});

test("coupons passes axe", async ({ page }) => {
  await page.goto("/coupons");
  const violations = await scan(page);
  expect(violations).toEqual([]);
});

test("checkout passes axe", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /^Add to Bag — Grid Desk Mat/ }).click();
  await page.getByTestId("variant-sheet").getByRole("button", { name: "Sand" }).click();
  await page.getByTestId("variant-add").click();
  await page.goto("/checkout");
  const violations = await scan(page);
  expect(violations).toEqual([]);
});

test("variant sheet is keyboard-closable with focus restored", async ({ page }) => {
  await page.goto("/");
  const addBtn = page.getByRole("button", { name: /^Add to Bag — Core Phone Stand/ });
  await addBtn.focus();
  await page.keyboard.press("Enter");
  const sheet = page.getByTestId("variant-sheet");
  await expect(sheet).toBeVisible();
  // Escape closes
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  // focus returns to the trigger
  await expect(addBtn).toBeFocused();
});

test("profile, wishlist, track, orders and product detail pass axe", async ({ page }) => {
  for (const route of ["/product/velocity-runner", "/wishlist", "/profile", "/track", "/orders"]) {
    await page.goto(route);
    const violations = await scan(page);
    expect(violations, `Expected zero axe violations on ${route}`).toEqual([]);
  }
});
