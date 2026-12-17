/**
 * Captures the submission screenshots from the real running preview build.
 * Usage: node scripts/screenshots.mjs [baseUrl]  (default http://localhost:4172)
 * State is seeded through localStorage — the same store the app hydrates from.
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const BASE = process.argv[2] ?? "http://localhost:4172";
const OUT = join(process.cwd(), "docs", "screenshots");
mkdirSync(join(OUT, "desktop"), { recursive: true });
mkdirSync(join(OUT, "mobile"), { recursive: true });

const keyboard = getProductRef("k75-keyboard");
const mouse = getProductRef("pulse-mouse");
const mat = getProductRef("grid-desk-mat");

function getProductRef(id) {
  // mirrors of src/data/products.ts — keep in sync
  const map = {
    "k75-keyboard": { name: "K75 Mechanical Keyboard", brand: "Orbit Labs", price: 449900, mrp: 599900, image: "/products/k75-keyboard.svg", imageAlt: "Compact 75 percent mechanical keyboard with orange accent keycaps" },
    "pulse-mouse": { name: "Pulse Wireless Mouse", brand: "Orbit Labs", price: 129900, mrp: 199900, image: "/products/pulse-mouse.svg", imageAlt: "Low-profile wireless mouse shown from above" },
    "grid-desk-mat": { name: "Grid Desk Mat", brand: "Form Studio", price: 69900, mrp: 99900, image: "/products/grid-desk-mat.svg", imageAlt: "Rectangular desk mat with faint grid pattern" },
  };
  return map[id];
}

const items = [
  { productId: "k75-keyboard", variantId: "graphite", quantity: 1 },
  { productId: "pulse-mouse", variantId: "signal", quantity: 2 },
];
const subtotal = keyboard.price + mouse.price * 2; // 4499 + 2598 = 7097
const totalMrp = keyboard.mrp + mouse.mrp * 2; // 5999 + 3998 = 9997
const couponDiscount = 30000; // LAUNCH15 capped
const totals = {
  totalMrp,
  merchandiseSubtotal: subtotal,
  productDiscount: totalMrp - subtotal,
  couponDiscount,
  deliveryFee: 0,
  payable: subtotal - couponDiscount,
  totalSavings: totalMrp - subtotal + couponDiscount,
  freeDelivery: true,
  freeDeliveryRemaining: 0,
};

const bagState = { items, appliedCouponCode: "LAUNCH15", selectedAddressId: "addr-home", completedOrder: null };

const orderSnapshot = {
  orderId: "ORB-DEMO01",
  items: [
    { ...keyboard, variant: "Graphite", quantity: 1, productId: "k75-keyboard" },
    { ...mouse, variant: "Signal Orange", quantity: 2, productId: "pulse-mouse" },
  ],
  totals,
  paymentLabel: "UPI · demo@•••",
  paymentKind: "upi",
  shipTo: "Aarav Sharma · Bengaluru 560038",
  placedAt: new Date().toISOString(),
  estimatedDelivery: new Date(Date.now() + 5 * 86400000).toISOString(),
  codAmountDue: false,
};

async function seed(page, state) {
  await page.addInitScript((value) => {
    localStorage.clear();
    localStorage.setItem("orbit-shopping-v1", JSON.stringify({ state: value, version: 1 }));
  }, state);
}

async function shoot(page, name, path) {
  await page.waitForTimeout(900); // fonts + images
  await page.screenshot({ path, fullPage: name !== "catalogue" });
  console.log("saved", path);
}

async function capture(viewport, dir) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });

  await seed(page, { items: [], appliedCouponCode: null, selectedAddressId: "addr-home", completedOrder: null });
  await page.goto(`${BASE}/`);
  await page.waitForSelector("[data-testid=product-card]");
  await shoot(page, "catalogue", join(OUT, dir, "01-catalogue.png"));

  await seed(page, bagState);
  await page.goto(`${BASE}/bag`);
  await page.waitForSelector("[data-testid=bag-line]");
  await shoot(page, "bag", join(OUT, dir, "02-shopping-bag.png"));

  await seed(page, bagState);
  await page.goto(`${BASE}/coupons`);
  await page.waitForSelector("[data-testid^=coupon-]");
  await shoot(page, "coupons", join(OUT, dir, "03-coupons.png"));

  await seed(page, bagState);
  await page.goto(`${BASE}/checkout`);
  await page.waitForSelector("[data-testid=upi-id-input]");
  await page.getByTestId("upi-id-input").fill("demo@upi");
  await shoot(page, "checkout", join(OUT, dir, "04-checkout.png"));

  await seed(page, { ...bagState, completedOrder: orderSnapshot });
  await page.goto(`${BASE}/success`);
  await page.waitForSelector("[data-testid=order-id]");
  await shoot(page, "success", join(OUT, dir, "05-order-success.png"));

  await browser.close();
}

await capture({ width: 1440, height: 900 }, "desktop");
await capture({ width: 390, height: 844 }, "mobile");
console.log("done");
