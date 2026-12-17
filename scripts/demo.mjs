/**
 * Records the ORBIT V4 marketplace demo (~75–85 s real browser flow).
 * Usage: node scripts/demo.mjs [baseUrl]   (default http://localhost:5173)
 * Output: docs/demo/orbit-demo.mp4 (H.264, yuv420p)
 */
import { chromium } from "@playwright/test";
import { mkdirSync, readdirSync, statSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";

const BASE = process.argv[2] ?? "http://localhost:5173";
const OUT_DIR = join(process.cwd(), "docs", "demo");
mkdirSync(OUT_DIR, { recursive: true });

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  recordVideo: { dir: OUT_DIR, size: { width: 1440, height: 900 } },
});
const page = await context.newPage();

/* Clean slate once per run */
await page.addInitScript(() => {
  if (!localStorage.getItem("__orbitCleared")) {
    localStorage.clear();
    localStorage.setItem("__orbitCleared", "1");
  }
});

/* 00:00–00:08 — Poster Collage Hero & scroll ribbon */
await page.goto(`${BASE}/`);
await page.waitForSelector("[data-testid=product-card]");
await wait(3000);
await page.mouse.move(720, 420, { steps: 10 });
await wait(1200);
await page.mouse.move(980, 320, { steps: 10 });
await wait(1200);
await page.evaluate(() => window.scrollTo({ top: 680, behavior: "smooth" }));
await wait(2500);

/* 00:08–00:24 — 10-Department Explorer + add cross-category items */
await page.getByTestId("cat-sneakers").click();
await wait(1800);
await page.getByRole("button", { name: /^Add to Bag — Velocity Runner/ }).click();
await wait(1200);
await page.getByTestId("variant-sheet").getByRole("button", { name: "UK 8 · Signal" }).click();
await page.getByTestId("variant-add").click();
await wait(1500);

await page.getByTestId("cat-beauty").click();
await wait(1800);
await page.getByRole("button", { name: /^Add to Bag — Midnight Eau de Parfum/ }).click();
await wait(1200);
await page.getByTestId("variant-sheet").getByRole("button", { name: "50 ml · Vetiver" }).click();
await page.getByTestId("variant-add").click();
await wait(1500);

await page.getByTestId("cat-unusual").click();
await wait(1800);
await page.getByRole("button", { name: "All 22" }).click().catch(() => {});
await wait(1000);

/* 00:24–00:34 — Product Detail Page + Wishlist */
await page.goto(`${BASE}/product/astro-designer-figurine`);
await page.waitForSelector("[data-testid=product-detail-page]");
await wait(2000);
await page.getByRole("button", { name: /Save/i }).click();
await wait(1000);
await page.getByTestId("pdp-add-to-bag").click();
await wait(1500);

/* 00:34–00:46 — Shopping Bag + Coupons */
await page.goto(`${BASE}/bag`);
await page.waitForSelector("[data-testid=bag-line]");
await wait(2200);
await page.getByRole("button", { name: /Increase quantity of Velocity Runner/ }).click();
await wait(1800);

await page.goto(`${BASE}/coupons`);
await page.waitForSelector("[data-testid^=coupon-]");
await wait(2800);
await page.getByTestId("apply-LAUNCH15").click();
await page.waitForURL(/\/bag/);
await wait(2000);

/* 00:46–00:58 — Checkout + Order Success */
await page.getByTestId("goto-checkout").click();
await page.waitForSelector("[data-testid=upi-id-input]");
await wait(2000);
await page.getByTestId("upi-id-input").fill("demo@upi");
await wait(1500);
await page.getByTestId("pay-button").click();
await page.waitForURL(/\/success/);
await wait(4500);

/* 00:58–01:10 — Live 5-Stage Order Tracking + Profile */
await page.getByTestId("track-this-order").click();
await page.waitForSelector("[data-testid=tracking-timeline]");
await wait(2200);
await page.getByTestId("advance-tracking-btn").click();
await wait(1800);
await page.getByTestId("advance-tracking-btn").click();
await wait(1800);

await page.goto(`${BASE}/profile`);
await page.waitForSelector("[data-testid=profile-page]");
await wait(2500);

/* 01:10–01:22 — Mobile 390×844 Responsive Showcase */
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${BASE}/`);
await page.waitForSelector("[data-testid=product-card]");
await wait(2800);
await page.evaluate(() => window.scrollTo({ top: 520, behavior: "smooth" }));
await wait(2200);
await page.goto(`${BASE}/track`);
await page.waitForSelector("[data-testid=tracking-timeline]");
await wait(2500);

await context.close();
await browser.close();

const webms = readdirSync(OUT_DIR)
  .filter((f) => f.endsWith(".webm"))
  .map((f) => join(OUT_DIR, f))
  .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
if (webms.length === 0) throw new Error("no webm recorded");
const webm = webms[0];
execSync(
  `ffmpeg -y -i ${JSON.stringify(webm)} -c:v libx264 -pix_fmt yuv420p -crf 23 -preset medium -an ${JSON.stringify(join(OUT_DIR, "orbit-demo.mp4"))}`,
  { stdio: "inherit" },
);
for (const f of webms) {
  try {
    unlinkSync(f);
  } catch {
    /* ignore */
  }
}
console.log("demo saved:", join(OUT_DIR, "orbit-demo.mp4"));
