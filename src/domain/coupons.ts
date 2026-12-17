import type { Coupon } from "@/data/coupons";
import type { CouponEvaluation, CouponLookupError } from "@/types";
import { getCoupon } from "@/data/coupons";
import { roundToPaise } from "@/domain/money";

/**
 * A coupon is valid through the end of its expiry day in Indian time (IST, UTC+5:30) —
 * explicit, so server/CI timezones can't change who sees an expired coupon.
 */
export function isExpired(coupon: Coupon, now: number = Date.now()): boolean {
  const endOfDay = new Date(`${coupon.expiry}T23:59:59.999+05:30`).getTime();
  return now > endOfDay;
}

/**
 * Raw discount for a coupon against a subtotal, ignoring eligibility.
 * Clamped at the subtotal so payable can never go negative; percentage
 * coupons are additionally clamped at their advertised maximum.
 */
export function couponDiscountFor(coupon: Coupon, subtotal: number): number {
  const raw =
    coupon.type === "flat" ? coupon.value : roundToPaise((subtotal * coupon.value) / 100);
  const capped = coupon.type === "percent" ? Math.min(raw, coupon.maxDiscount ?? raw) : raw;
  return Math.min(capped, subtotal);
}

/** Look up a code and evaluate it against a merchandise subtotal. */
export function evaluateCoupon(
  code: string,
  subtotal: number,
  now: number = Date.now(),
): CouponEvaluation | { ok: false; error: CouponLookupError } {
  const coupon = getCoupon(code);
  if (!coupon) return { ok: false, error: "unknown" };
  if (isExpired(coupon, now)) {
    return {
      ok: false,
      coupon,
      reason: `Expired on ${formatExpiry(coupon.expiry)}`,
      unlockRemaining: 0,
    };
  }
  if (subtotal < coupon.minSubtotal) {
    return {
      ok: false,
      coupon,
      reason: "Order value too low",
      unlockRemaining: coupon.minSubtotal - subtotal,
    };
  }
  return { ok: true, coupon, discount: couponDiscountFor(coupon, subtotal) };
}

export function formatExpiry(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Best-offer: the largest *real* discount among eligible coupons,
 * not the largest advertised percentage.
 */
export function bestOfferCode(
  coupons: Coupon[],
  subtotal: number,
  now: number = Date.now(),
): { code: string; discount: number } | null {
  let best: { code: string; discount: number } | null = null;
  for (const coupon of coupons) {
    if (isExpired(coupon, now)) continue;
    if (subtotal < coupon.minSubtotal) continue;
    const discount = couponDiscountFor(coupon, subtotal);
    if (!best || discount > best.discount) best = { code: coupon.code, discount };
  }
  return best;
}
