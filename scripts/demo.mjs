/**
 * Records the ORBIT demo: a scripted but real browser run of the full flow.
 * Usage: node scripts/demo.mjs [baseUrl]   (default http://localhost:4172)
 * Output: docs/demo/orbit-demo.webm → converted to mp4 by scripts/encode-demo.mjs
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";

const BASE = process.argv[2] ?? "http://localhost:4172";
const OUT_DIR = join(process.cwd(), "docs", "demo");
mkdirSync(OUT_DIR, { recursive: true });

const wait = (ms) => page_pace(ms);
let page_pace = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  recordVideo: { dir: OUT_DIR, size: { width: 1440, height: 900 } },
});
const page = await context.newPage();

/* clean slate: clear storage exactly once via an init-script flag */
await page.addInitScript(() => {
  if (!localStorage.getItem("__orbitCleared")) {
    localStorage.clear();
    localStorage.setItem("__orbitCleared", "1");
  }
});

/* 00:00–00:08 — intro on the catalogue */
await page.goto(`${BASE}/`);
await page.waitForSelector("[data-testid=product-card]");
await wait(8000);

/* 00:08–00:25 — browse: filter audio, sort by price, search, add K75 */
await page.getByRole("button", { name: "Audio", exact: true }).click();
await wait(3000);
await page.getByRole("button", { name: "All", exact: true }).click();
await page.getByTestId("catalog-sort").selectOption("price-asc");
await wait(3500);
await page.getByTestId("catalog-sort").selectOption("featured");
await wait(1500);
await page.getByRole("button", { name: "Add to Bag — K75 Mechanical Keyboard (choose a colour)" }).click();
await wait(2500);
await page.getByTestId("variant-sheet").getByRole("button", { name: "Graphite" }).click();
await wait(1500);
await page.getByTestId("variant-add").click();
await wait(2500);

/* add a second product with another variant */
await page.getByRole("button", { name: "Add to Bag — Grid Desk Mat (choose a colour)" }).click();
await wait(1800);
await page.getByTestId("variant-sheet").getByRole("button", { name: "Sand" }).click();
await page.getByTestId("variant-add").click();
await wait(2200);

/* 00:25–00:40 — bag: quantities and variant change */
await page.goto(`${BASE}/bag`);
await page.waitForSelector("[data-testid=bag-line]");
await wait(3000);
await page.getByRole("button", { name: "Increase quantity of K75 Mechanical Keyboard (Graphite)" }).click();
await wait(2500);
await page.getByTestId("change-variant-grid-desk-mat-sand").click();
await page.getByRole("dialog").waitFor({ state: "visible" });
await wait(1500);
await page.getByRole("dialog").getByRole("button", { name: "Graphite" }).click();
await wait(3000);

/* 00:40–00:55 — coupons: best offer, apply */
await page.goto(`${BASE}/coupons`);
await page.waitForSelector("[data-testid^=coupon-]");
await wait(6000);
await page.getByTestId("apply-LAUNCH15").click();
await wait(2500);

/* 00:55–01:15 — checkout: address, UPI */
await page.waitForURL(/\/bag/);
await wait(2000);
await page.getByTestId("goto-checkout").click();
await page.waitForSelector("[data-testid=upi-id-input]");
await wait(4000);
await page.getByTestId("upi-id-input").fill("demo@upi");
await wait(3500);
await page.getByTestId("pay-button").click();
await wait(3500);

/* 01:15–01:30 — success */
await page.waitForURL(/\/success/);
await wait(9000);
await page.getByTestId("continue-shopping").click();
await wait(4000);

/* 01:30–01:40 — mobile layout */
await page.setViewportSize({ width: 390, height: 844 });
await wait(1500);
await page.goto(`${BASE}/`);
await page.waitForSelector("[data-testid=product-card]");
await wait(4000);
await page.goto(`${BASE}/bag`);
await page.getByTestId("goto-checkout").click().catch(() => {});
await wait(4000);

console.log("closing context...");
await context.close();
await browser.close();
console.log("dir after close:", readdirSyncSafe(OUT_DIR));
function readdirSyncSafe(d) {
  try { return readdirSync(d); } catch { return []; }
}

// convert webm → mp4 (H.264, yuv420p for compatibility)
import { readdirSync, statSync } from "node:fs";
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
console.log("demo saved:", join(OUT_DIR, "orbit-demo.mp4"));
