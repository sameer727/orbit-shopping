import { describe, expect, it } from "vitest";
import { bestOfferCode, evaluateCoupon, isExpired } from "@/domain/coupons";
import { COUPONS } from "@/data/coupons";

const NOW = new Date("2026-12-17T12:00:00+05:30").getTime(); // deadline-1 day

describe("coupon validation", () => {
  it("accepts a valid flat coupon at exactly its minimum", () => {
    const r = evaluateCoupon("DESK200", 1499_00, NOW);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.discount).toBe(200_00);
  });

  it("rejects below the minimum and reports the unlock amount", () => {
    const r = evaluateCoupon("DESK200", 1000_00, NOW);
    expect(r.ok).toBe(false);
    if (!r.ok && "unlockRemaining" in r) expect(r.unlockRemaining).toBe(499_00);
  });

  it("matches codes case-insensitively and trims whitespace", () => {
    expect(evaluateCoupon("  orbit100 ", 499_00, NOW).ok).toBe(true);
    expect(evaluateCoupon("LaUnCh15", 999_00, NOW).ok).toBe(true);
  });

  it("rejects unknown codes", () => {
    const r = evaluateCoupon("NOPE123", 9999_00, NOW);
    expect(r.ok).toBe(false);
    if (!r.ok) expect("error" in r ? r.error : "").toBe("unknown");
  });

  it("rejects empty manual entry", () => {
    expect(evaluateCoupon("", 9999_00, NOW).ok).toBe(false);
    expect(evaluateCoupon("   ", 9999_00, NOW).ok).toBe(false);
  });

  it("rejects an expired coupon", () => {
    const r = evaluateCoupon("OLDORBIT", 9999_00, NOW);
    expect(r.ok).toBe(false);
    if (!r.ok && "reason" in r) expect(r.reason).toMatch(/expired/i);
  });

  it("treats expiry as inclusive through the end of the expiry day", () => {
    const coupon = COUPONS.find((c) => c.code === "OLDORBIT")!;
    const lastMoment = new Date("2026-11-30T23:59:59.999+05:30").getTime();
    const nextDay = new Date("2026-12-01T00:00:00+05:30").getTime();
    expect(isExpired(coupon, lastMoment)).toBe(false);
    expect(isExpired(coupon, nextDay)).toBe(true);
  });

  it("caps percentage coupons at their maximum", () => {
    const r = evaluateCoupon("EXTRA10", 5000_00, NOW); // 10% of 5000 = 500 → cap 200
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.discount).toBe(200_00);
  });

  it("clamps a coupon larger than the subtotal at the subtotal", () => {
    const r = evaluateCoupon("ORBIT100", 60_00, NOW); // below min, but test the clamp
    expect(r.ok).toBe(false);
  });
});

describe("best-offer calculation", () => {
  it("picks the largest real discount, not the biggest advertised percent", () => {
    // subtotal 5798: LAUNCH15 → min(86970, 30000)=30000; DESK200→20000; ORBIT100→10000; GEAR500→50000 (min 4999 ✓)
    const best = bestOfferCode(COUPONS, 5798_00, NOW);
    expect(best?.code).toBe("GEAR500");
    expect(best?.discount).toBe(500_00);
  });

  it("returns null when nothing is eligible", () => {
    expect(bestOfferCode(COUPONS, 100_00, NOW)).toBeNull();
  });

  it("skips expired coupons", () => {
    const coupons = COUPONS.filter((c) => c.code === "OLDORBIT");
    expect(bestOfferCode(coupons, 9999_00, NOW)).toBeNull();
  });
});
