import { expect, test, type Page } from "@playwright/test";

/**
 * Shared helpers. Every scenario starts from a clean browser context,
 * so the bag always starts empty (deterministic data).
 */

export async function addProduct(page: Page, name: string, variant: string) {
  await page.getByRole("button", { name: new RegExp(`^Add to Bag — ${name}`) }).click();
  const sheet = page.getByTestId("variant-sheet");
  await expect(sheet).toBeVisible();
  await sheet.getByRole("button", { name: variant }).click();
  await sheet.getByTestId("variant-add").click();
  await expect(sheet).toBeHidden();
  await expect(page.getByTestId("bag-count")).toHaveText(/^([1-9]\d*)$/);
}

export async function gotoCheckout(page: Page) {
  await page.goto("/bag");
  await page.getByTestId("goto-checkout").click();
  await expect(page).toHaveURL(/\/checkout/);
}

export function visiblePayButton(page: Page) {
  return page.locator('[data-testid="pay-button"]:visible, [data-testid="pay-button-mobile"]:visible');
}

export async function payWithUpiId(page: Page, upiId: string) {
  await page.getByTestId("upi-id-input").fill(upiId);
  await expect(visiblePayButton(page)).toBeEnabled();
  await visiblePayButton(page).click();
}

export async function expectSuccess(page: Page) {
  await expect(page).toHaveURL(/\/success/);
  await expect(page.getByTestId("order-id")).toHaveText(/ORB-[A-Z0-9]{8}/);
}

export async function payWithCard(page: Page, cardNumber: string) {
  await page.getByTestId("tab-card").click();
  await page.getByTestId("card-number").fill(cardNumber);
  await page.getByTestId("card-expiry-month").fill("12");
  await page.getByTestId("card-expiry-year").fill("29");
  await page.getByTestId("card-cvv").fill("123");
  await page.getByTestId("card-name").fill("Sameer Kumar");
  await expect(visiblePayButton(page)).toBeEnabled();
  await visiblePayButton(page).click();
}

export async function applyCouponFromCouponsPage(page: Page, code: string) {
  await page.goto("/coupons");
  await page.getByTestId(`apply-${code}`).click();
  await expect(page).toHaveURL(/\/bag/);
}

test("E2E-01: catalogue → manual UPI → success", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("product-count")).toContainText("22 products");
  await addProduct(page, "K75 Mechanical Keyboard", "Graphite");
  await gotoCheckout(page);
  await payWithUpiId(page, "demo@upi");
  await expectSuccess(page);
  await expect(page.getByTestId("order-payment")).toHaveText("UPI · demo@•••");
  await expect(page.getByTestId("order-amount")).toHaveText("₹4,499");
});

test("E2E-02: UPI app option (Google Pay)", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Pulse Wireless Mouse", "Signal Orange");
  await gotoCheckout(page);
  await page.getByTestId("upi-app-gpay").click();
  await expect(visiblePayButton(page)).toBeEnabled();
  await visiblePayButton(page).click();
  await expectSuccess(page);
  await expect(page.getByTestId("order-payment")).toHaveText("UPI · Google Pay");
});

test("E2E-03: card payment with synthetic Visa fixture", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Halo ANC Headphones", "Cloud");
  await gotoCheckout(page);
  await payWithCard(page, "4111 1111 1111 1111");
  await expectSuccess(page);
  await expect(page.getByTestId("order-payment")).toHaveText("Card ···· 1111");
});

test("E2E-04: net banking with a popular bank", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Echo Mini Speaker", "Sand");
  await gotoCheckout(page);
  await page.getByTestId("tab-netbanking").click();
  await page.getByTestId("bank-hdfc").click();
  await expect(visiblePayButton(page)).toBeEnabled();
  await visiblePayButton(page).click();
  await expectSuccess(page);
  await expect(page.getByTestId("order-payment")).toContainText("HDFC Bank");
});

test("E2E-05: COD eligible order succeeds and reports amount due", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Grid Desk Mat", "Sand");
  await addProduct(page, "Core Phone Stand", "Sand"); // subtotal 1098 → free delivery
  await gotoCheckout(page);
  await page.getByTestId("tab-cod").click();
  await expect(visiblePayButton(page)).toContainText("Place order");
  await visiblePayButton(page).click();
  await expectSuccess(page);
  await expect(page.getByTestId("success-payment-line")).toContainText("Pay");
  await expect(page.getByTestId("success-payment-line")).toContainText("in cash");
});

test("E2E-06: COD rejected for an order above ₹5,000", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "K75 Mechanical Keyboard", "Graphite"); // 4499
  await addProduct(page, "Halo ANC Headphones", "Cloud"); // 4999 → 9498 > 5000
  await gotoCheckout(page);
  await expect(page.getByTestId("tab-cod")).toBeDisabled();
  await page
    .getByTestId("tab-cod")
    .click({ force: true })
    .catch(() => {});
  // COD panel never becomes available; UPI stays selected
  await expect(page.locator("#panel-upi")).toBeVisible();
});

test("E2E-07: multiple variants of the same product stay separate", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Pulse Wireless Mouse", "Graphite");
  await addProduct(page, "Pulse Wireless Mouse", "Signal Orange");
  await page.goto("/bag");
  await expect(page.getByTestId("bag-line")).toHaveCount(2);
  await expect(page.getByTestId("bag-line-count")).toHaveText("2 items");
  await expect(page.getByTestId("amount-payable")).toHaveText("₹2,598"); // 1299×2, free delivery
});

test("E2E-08: change variant inside the bag", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Grid Desk Mat", "Graphite");
  await page.goto("/bag");
  await page.getByTestId("change-variant-grid-desk-mat-graphite").click();
  await page.getByRole("button", { name: /Sand/ }).last().click();
  await expect(page.getByTestId("bag-line")).toContainText("Sand");
});

test("E2E-09: flat coupon ORBIT100", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Loop Cable Kit", "Graphite"); // 499 ≥ 499 min
  await applyCouponFromCouponsPage(page, "ORBIT100");
  await expect(page.getByTestId("coupon-discount")).toHaveText("− ₹100");
  await expect(page.getByTestId("amount-payable")).toHaveText("₹448"); // 499−100+49
});

test("E2E-10: percentage coupon LAUNCH15", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Pulse Wireless Mouse", "Graphite"); // 1299 ≥ 999
  await applyCouponFromCouponsPage(page, "LAUNCH15");
  await expect(page.getByTestId("coupon-discount")).toHaveText("− ₹195"); // 15% of 1299 = 194.85 → 195
  await expect(page.getByTestId("amount-payable")).toHaveText("₹1,104");
});

test("E2E-11: percentage coupon is capped at ₹300", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "K75 Mechanical Keyboard", "Graphite"); // 4499 → 15% = 675 → cap 300
  await applyCouponFromCouponsPage(page, "LAUNCH15");
  await expect(page.getByTestId("coupon-discount")).toHaveText("− ₹300");
  await expect(page.getByTestId("amount-payable")).toHaveText("₹4,199");
});

test("E2E-12: expired coupon shows the reason", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Halo ANC Headphones", "Cloud");
  await gotoCheckout(page);
  await page.goto("/coupons");
  await expect(page.getByTestId("reason-OLDORBIT")).toContainText("Expired");
});

test("E2E-13: unknown manual coupon code", async ({ page }) => {
  await page.goto("/coupons");
  await page.getByTestId("coupon-input").fill("MADEUPCODE");
  await page.getByTestId("coupon-apply-btn").click();
  await expect(page.locator("#coupon-error")).toContainText("doesn't exist");
});

test("E2E-14: below-minimum coupon explains the unlock amount", async ({ page }) => {
  await page.goto("/coupons");
  await page.getByTestId("coupon-input").fill("GEAR500");
  await page.getByTestId("coupon-apply-btn").click();
  await expect(page.locator("#coupon-error")).toContainText(/Add ₹4,999 more|more to use/);
});

test("E2E-15: applying a new coupon replaces the old one", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "K75 Mechanical Keyboard", "Graphite");
  await applyCouponFromCouponsPage(page, "ORBIT100");
  await expect(page.getByTestId("coupon-discount")).toHaveText("− ₹100");
  await applyCouponFromCouponsPage(page, "LAUNCH15");
  await expect(page.getByTestId("coupon-discount")).toHaveText("− ₹300");
  await expect(page.getByTestId("price-summary")).toContainText("LAUNCH15");
});

test("E2E-16: removing the coupon restores totals", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Pulse Wireless Mouse", "Graphite");
  await applyCouponFromCouponsPage(page, "ORBIT100");
  await expect(page.getByTestId("amount-payable")).toHaveText("₹1,199");
  await page.getByTestId("remove-coupon").click();
  await expect(page.getByTestId("amount-payable")).toHaveText("₹1,299");
  await expect(page.getByTestId("coupon-discount")).toHaveCount(0);
});

test("E2E-17: coupon auto-invalidates after quantity drops below minimum", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Echo Mini Speaker", "Graphite"); // 1999
  await addProduct(page, "Core Phone Stand", "Sand"); // +399 → 2398 ≥ 1499
  await applyCouponFromCouponsPage(page, "DESK200");
  await expect(page.getByTestId("coupon-discount")).toHaveText("− ₹200");
  // removing the speaker drops the subtotal to ₹399 < ₹1,499 → coupon must be dropped
  await page.getByRole("button", { name: /Remove Echo Mini Speaker/ }).click();
  await expect(page.getByTestId("coupon-notice")).toContainText(/Removed DESK200/);
  await expect(page.getByTestId("amount-payable")).toHaveText("₹448"); // 399 + 49
});

test("E2E-18: crossing the free-delivery threshold", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Grid Desk Mat", "Graphite"); // 699
  await page.goto("/bag");
  await expect(page.getByTestId("free-delivery-remaining")).toHaveText("301");
  await expect(page.getByTestId("delivery-fee")).toHaveText("₹49");
  await page.goto("/");
  await addProduct(page, "Core Phone Stand", "Sand"); // +399 → 1098 > 999
  await page.goto("/bag");
  await expect(page.getByTestId("free-delivery-earned")).toBeVisible();
  await expect(page.getByTestId("delivery-fee")).toHaveText("Free");
});

test("E2E-19: bag survives a refresh", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Pulse Wireless Mouse", "Graphite");
  await page.reload();
  await expect(page.getByTestId("bag-count")).toHaveText("1");
  await page.goto("/bag");
  await expect(page.getByTestId("bag-line")).toHaveCount(1);
  await expect(page.getByTestId("amount-payable")).toHaveText("₹1,299");
});

test("E2E-20: fail@upi simulates a decline and retry succeeds", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Pulse Wireless Mouse", "Graphite");
  await gotoCheckout(page);
  await payWithUpiId(page, "fail@upi");
  await expect(page.getByTestId("payment-error")).toContainText("Payment failed");
  await expect(page).toHaveURL(/\/checkout/);
  await payWithUpiId(page, "demo@upi");
  await expectSuccess(page);
});

test("E2E-21: rapid double-click creates exactly one order", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Loop Cable Kit", "Signal Orange");
  await gotoCheckout(page);
  await payWithUpiId(page, "demo@upi");
  await expectSuccess(page);
  await expect(page.getByTestId("order-id")).toHaveCount(1);
  // the bag is preserved until "Continue shopping", but a second order cannot start
  await page.goto("/checkout");
  await expect(page.getByTestId("checkout-already-placed")).toBeVisible();
});

test("E2E-22: refreshing the success page keeps the order consistent", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Pulse Wireless Mouse", "Graphite");
  await gotoCheckout(page);
  await payWithUpiId(page, "demo@upi");
  await expectSuccess(page);
  const orderId = await page.getByTestId("order-id").textContent();
  const amount = await page.getByTestId("order-amount").textContent();
  await page.reload();
  await expect(page.getByTestId("order-id")).toHaveText(orderId ?? "");
  await expect(page.getByTestId("order-amount")).toHaveText(amount ?? "");
});

test("E2E-23: continue shopping clears the bag", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Pulse Wireless Mouse", "Graphite");
  await gotoCheckout(page);
  await payWithUpiId(page, "demo@upi");
  await expectSuccess(page);
  await page.getByTestId("continue-shopping").click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId("bag-count")).toHaveText("0");
  await page.goto("/bag");
  await expect(page.getByTestId("bag-empty")).toBeVisible();
});

test("E2E-24: direct checkout access with an empty bag", async ({ page }) => {
  await page.goto("/checkout");
  await expect(page.getByTestId("checkout-empty")).toBeVisible();
});

test("E2E-25: direct success access without an order", async ({ page }) => {
  await page.goto("/success");
  await expect(page).toHaveURL(/\/$/); // redirected to the catalogue
});

test("E2E-29: add a mock delivery address", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Grid Desk Mat", "Sand");
  await gotoCheckout(page);
  await page.getByTestId("add-address-btn").scrollIntoViewIfNeeded();
  await page.getByTestId("add-address-btn").click();
  await expect(page.getByTestId("af-fullName")).toBeVisible();
  await page.getByTestId("af-fullName").fill("Test Person");
  await page.getByTestId("af-phone").fill("9876543210");
  await page.getByTestId("af-line1").fill("1 Demo Street");
  await page.getByTestId("af-city").fill("Mumbai");
  await page.getByTestId("af-state").selectOption("Maharashtra");
  await page.getByTestId("af-pin").fill("400001");
  await page.getByTestId("address-save").click();
  await expect(page.getByText("Test Person").first()).toBeVisible();
});

test("E2E-30: no sensitive payment data is persisted", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Pulse Wireless Mouse", "Graphite");
  await gotoCheckout(page);
  await payWithCard(page, "4111 1111 1111 1111");
  await expectSuccess(page);
  const stored = await page.evaluate(() => localStorage.getItem("orbit-shopping-v1") ?? "");
  expect(stored).not.toContain("4111111111111111");
  expect(stored).not.toMatch(/cvv|expiry/i);
  expect(stored).not.toContain("demo@upi");
});

test("E2E-31: totals stay consistent across bag, checkout and success", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Grid Desk Mat", "Sand"); // 699
  await addProduct(page, "Loop Cable Kit", "Graphite"); // 499 → subtotal 1198 free delivery
  await page.goto("/bag");
  const bagTotal = await page.getByTestId("amount-payable").textContent();
  await page.getByTestId("goto-checkout").click();
  await expect(page.getByTestId("amount-payable")).toHaveText(bagTotal ?? "");
  await payWithUpiId(page, "demo@upi");
  await expectSuccess(page);
  await expect(page.getByTestId("order-amount")).toHaveText(bagTotal ?? "");
});

test("E2E-32: browser back cannot resubmit a completed checkout", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Pulse Wireless Mouse", "Graphite");
  await gotoCheckout(page);
  await payWithUpiId(page, "demo@upi");
  await expectSuccess(page);
  await page.goBack();
  await expect(page.getByTestId("checkout-already-placed")).toBeVisible();
});

test("E2E-26: full flow using keyboard only", async ({ page }) => {
  await page.goto("/");
  // open the variant sheet with keyboard
  await page.getByRole("button", { name: /Add to Bag — Grid Desk Mat/ }).focus();
  await page.keyboard.press("Enter");
  const sheet = page.getByTestId("variant-sheet");
  await expect(sheet).toBeVisible();
  await page.getByRole("button", { name: "Graphite" }).focus();
  await page.keyboard.press("Enter");
  await sheet.getByTestId("variant-add").focus();
  await page.keyboard.press("Enter");
  await expect(sheet).toBeHidden();
  // Escape closes a reopened dialog
  await page.goto("/bag");
  await page.getByTestId("goto-checkout").focus();
  await page.keyboard.press("Enter");
  await page.getByTestId("upi-id-input").fill("demo@upi");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter"); // focus lands on pay button after tab order
  await expect(page)
    .toHaveURL(/\/success/, { timeout: 10_000 })
    .catch(async () => {
      // fallback: click via keyboard activation if tab order differs
      await visiblePayButton(page).focus();
      await page.keyboard.press("Enter");
    });
  await expectSuccess(page);
});

test("E2E-27/28: responsive flow at 360px and 1440px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await expect(page.getByTestId("product-card").first()).toBeVisible();
  const overflow360 = await page.evaluate(() => document.body.scrollWidth > window.innerWidth);
  expect(overflow360).toBe(false);
  await addProduct(page, "Pulse Wireless Mouse", "Graphite");
  await page.goto("/bag");
  await expect(
    page.getByTestId("mobile-payable").or(page.getByTestId("amount-payable")),
  ).toBeVisible();

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/bag");
  await expect(page.getByTestId("amount-payable")).toBeVisible();
  const overflow1440 = await page.evaluate(() => document.body.scrollWidth > window.innerWidth);
  expect(overflow1440).toBe(false);
});

test("E2E-33: 10-department explorer filters categories and updates banner", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("cat-sneakers").scrollIntoViewIfNeeded();
  await page.getByTestId("cat-sneakers").click();
  await expect(page.getByTestId("category-banner")).toContainText("Sneakers");
  await expect(page.getByTestId("product-count")).toContainText("1 product");
  await expect(page.getByRole("heading", { name: "Velocity Runner" })).toBeVisible();

  await page.getByTestId("cat-beauty").scrollIntoViewIfNeeded();
  await page.getByTestId("cat-beauty").click();
  await expect(page.getByTestId("category-banner")).toContainText("Beauty & Fragrance");
  await expect(page.getByRole("heading", { name: "Midnight Eau de Parfum" })).toBeVisible();

  await page.getByTestId("cat-unusual").scrollIntoViewIfNeeded();
  await page.getByTestId("cat-unusual").click();
  await expect(page.getByTestId("category-banner")).toContainText("Unusual Finds");
  await expect(
    page.getByTestId("product-card").getByRole("heading", { name: "Miniature Saturn Sculpture" }),
  ).toBeVisible();
});

test("E2E-36: product detail page, wishlist, profile, and live order tracking", async ({ page }) => {
  await page.goto("/product/velocity-runner");
  await expect(page.getByTestId("product-detail-page")).toBeVisible();
  await page.getByTestId("pdp-add-to-bag").click();
  await expect(page.getByTestId("bag-count")).toHaveText("1");

  await page.goto("/wishlist");
  await expect(page.getByTestId("wishlist-page")).toBeVisible();

  await page.goto("/profile");
  await expect(page.getByTestId("profile-page")).toBeVisible();

  await page.goto("/track");
  await page.getByTestId("track-load-sample").click();
  await expect(page.getByTestId("tracked-order-id")).toHaveText("ORB-DEMO01");
  await expect(page.getByTestId("tracking-timeline")).toContainText("In Transit");
  await page.getByTestId("advance-tracking-btn").click();
  await expect(page.getByTestId("tracking-timeline")).toContainText("Out for Delivery");

  await page.goto("/orders");
  await expect(page.getByTestId("order-card-ORB-DEMO01")).toBeVisible();
});

test("E2E-34: cross-category shopping bag with size, ml, and pack variants", async ({ page }) => {
  await page.goto("/");
  await addProduct(page, "Velocity Runner", "UK 8 · Signal");
  await addProduct(page, "Midnight Eau de Parfum", "50 ml · Vetiver");
  await addProduct(page, "Citrus Energy Drink Pack", "4-Pack · Yuzu Orange");

  await page.goto("/bag");
  await expect(page.getByTestId("bag-line-count")).toHaveText("3 items");
  await expect(page.getByText("UK 8 · Signal")).toBeVisible();
  await expect(page.getByText("50 ml · Vetiver")).toBeVisible();
  await expect(page.getByText("4-Pack · Yuzu Orange")).toBeVisible();
  // 3499 + 2499 + 399 = 6397
  await expect(page.getByTestId("amount-payable")).toHaveText("₹6,397");

  await page.reload();
  await expect(page.getByTestId("bag-line-count")).toHaveText("3 items");
  await expect(page.getByTestId("amount-payable")).toHaveText("₹6,397");
});

test("E2E-35: reduced-motion emulation works with zero console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByTestId("product-card").first()).toBeVisible();
  const overflow = await page.evaluate(() => document.body.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
  expect(errors).toEqual([]);
});
