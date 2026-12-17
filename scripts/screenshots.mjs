/**
 * Captures the submission screenshots from the real running ORBIT V4 marketplace.
 * Usage: node scripts/screenshots.mjs [baseUrl]  (default http://localhost:5173)
 * State is seeded through localStorage — the same store the app hydrates from.
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const BASE = process.argv[2] ?? "http://localhost:5173";
const OUT = join(process.cwd(), "docs", "screenshots");
mkdirSync(join(OUT, "desktop"), { recursive: true });
mkdirSync(join(OUT, "mobile"), { recursive: true });

const sneaker = getProductRef("velocity-runner");
const perfume = getProductRef("midnight-eau-de-parfum");
const keyboard = getProductRef("k75-keyboard");

function getProductRef(id) {
  const map = {
    "velocity-runner": {
      name: "Velocity Runner",
      brand: "Kinetic Footwear",
      price: 349900,
      mrp: 479900,
      image: "/products/velocity-runner.webp",
      imageAlt: "Minimalist graphite running sneaker with ivory midsole and orange heel stabilizer",
    },
    "midnight-eau-de-parfum": {
      name: "Midnight Eau de Parfum",
      brand: "Nocturne Atelier",
      price: 249900,
      mrp: 329900,
      image: "/products/midnight-eau-de-parfum.webp",
      imageAlt: "Faceted smoked-amber glass fragrance bottle with matte black cylindrical cap",
    },
    "k75-keyboard": {
      name: "K75 Mechanical Keyboard",
      brand: "Orbit Labs",
      price: 449900,
      mrp: 599900,
      image: "/products/k75-keyboard.webp",
      imageAlt: "Compact 75 percent mechanical keyboard with orange accent keycaps",
    },
  };
  return map[id];
}

const items = [
  { productId: "velocity-runner", variantId: "uk8-signal", quantity: 1 },
  { productId: "midnight-eau-de-parfum", variantId: "50ml-vetiver", quantity: 1 },
  { productId: "k75-keyboard", variantId: "graphite", quantity: 1 },
];
const subtotal = sneaker.price + perfume.price + keyboard.price; // 10497
const totalMrp = sneaker.mrp + perfume.mrp + keyboard.mrp; // 14097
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

const orderSnapshot = {
  orderId: "ORB-DEMO01",
  items: [
    { ...sneaker, variant: "UK 8 · Signal", quantity: 1, productId: "velocity-runner" },
    { ...perfume, variant: "50 ml · Vetiver", quantity: 1, productId: "midnight-eau-de-parfum" },
    { ...keyboard, variant: "Graphite", quantity: 1, productId: "k75-keyboard" },
  ],
  totals,
  paymentLabel: "UPI · demo@•••",
  paymentKind: "upi",
  shipTo: "Aarav Sharma · Bengaluru 560038",
  placedAt: new Date().toISOString(),
  estimatedDelivery: new Date(Date.now() + 5 * 86400000).toISOString(),
  codAmountDue: false,
};

const trackedOrder = {
  ...orderSnapshot,
  trackingStage: 2,
  trackingHistory: [
    {
      stage: 0,
      label: "Order Confirmed",
      location: "Orbit Marketplace · Bengaluru",
      timestamp: new Date(Date.now() - 3600_000 * 6).toISOString(),
    },
    {
      stage: 1,
      label: "Packed at Orbit Studio",
      location: "Indiranagar Dispatch Hub",
      timestamp: new Date(Date.now() - 3600_000 * 3).toISOString(),
    },
    {
      stage: 2,
      label: "In Transit",
      location: "Orbit Express Air Corridor",
      timestamp: new Date(Date.now() - 3600_000).toISOString(),
    },
  ],
};

const bagState = {
  items,
  wishlist: ["velocity-runner", "astro-designer-figurine", "miniature-saturn-sculpture"],
  appliedCouponCode: "LAUNCH15",
  selectedAddressId: "addr-home",
  completedOrder: null,
  orderHistory: [trackedOrder],
};

async function seed(page, state) {
  await page.addInitScript((value) => {
    localStorage.clear();
    localStorage.setItem("orbit-shopping-v1", JSON.stringify({ state: value, version: 1 }));
  }, state);
}

async function shoot(page, name, path) {
  await page.waitForTimeout(900);
  await page.screenshot({ path, fullPage: name !== "catalogue" });
  console.log("saved", path);
}

async function capture(viewport, dir) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });

  await seed(page, {
    items: [],
    wishlist: ["velocity-runner", "astro-designer-figurine"],
    appliedCouponCode: null,
    selectedAddressId: "addr-home",
    completedOrder: null,
    orderHistory: [trackedOrder],
  });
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

  await seed(page, bagState);
  await page.goto(`${BASE}/product/velocity-runner`);
  await page.waitForSelector("[data-testid=product-detail-page]");
  await shoot(page, "pdp", join(OUT, dir, "06-product-detail.png"));

  await seed(page, bagState);
  await page.goto(`${BASE}/track/ORB-DEMO01`);
  await page.waitForSelector("[data-testid=tracking-timeline]");
  await shoot(page, "track", join(OUT, dir, "07-track-order.png"));

  await seed(page, bagState);
  await page.goto(`${BASE}/profile`);
  await page.waitForSelector("[data-testid=profile-page]");
  await shoot(page, "profile", join(OUT, dir, "08-profile.png"));

  await browser.close();
}

await capture({ width: 1440, height: 900 }, "desktop");
await capture({ width: 390, height: 844 }, "mobile");
console.log("done");
