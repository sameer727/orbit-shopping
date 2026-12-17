import type { CartItem, Totals } from "@/types";
import { DELIVERY_FEE_PAISE, FREE_DELIVERY_THRESHOLD_PAISE } from "@/types";
import { getProduct, getVariant } from "@/data/products";
import { couponDiscountFor, evaluateCoupon } from "@/domain/coupons";

export interface PricingOptions {
  /** test/edge-case hook: apply a coupon even when ineligible, for boundary tests */
  ignoreMinimum?: boolean;
  /** injectable clock for deterministic expiry tests */
  now?: number;
}

/**
 * The single source of truth for money. Every screen renders from these totals;
 * nothing here reads React state or the store.
 *
 * Delivery eligibility uses the merchandise subtotal AFTER product discounts
 * and BEFORE coupon discounts (documented assumption in docs/DESIGN_DECISIONS.md).
 * Free delivery requires subtotal STRICTLY greater than ₹999.
 */
export function computeTotals(
  items: CartItem[],
  couponCode: string | null,
  options: PricingOptions = {},
): Totals {
  let totalMrp = 0;
  let merchandiseSubtotal = 0;

  for (const item of items) {
    const product = getProduct(item.productId);
    const variant = product ? getVariant(product, item.variantId) : undefined;
    if (!product || !variant) continue; // malformed persisted lines contribute nothing
    const qty = Math.max(0, Math.floor(item.quantity));
    totalMrp += product.mrp * qty;
    merchandiseSubtotal += product.price * qty;
  }

  const productDiscount = totalMrp - merchandiseSubtotal;
  const empty = items.length === 0 || merchandiseSubtotal === 0;

  let couponDiscount = 0;
  if (couponCode && !empty) {
    const evaluation = evaluateCoupon(couponCode, merchandiseSubtotal, options.now);
    if (evaluation.ok) {
      couponDiscount = evaluation.discount;
    } else if ("coupon" in evaluation && options.ignoreMinimum) {
      couponDiscount = couponDiscountFor(evaluation.coupon, merchandiseSubtotal);
    }
  }

  const freeDelivery = !empty && merchandiseSubtotal > FREE_DELIVERY_THRESHOLD_PAISE;
  const deliveryFee = empty ? 0 : freeDelivery ? 0 : DELIVERY_FEE_PAISE;

  const payable = Math.max(0, merchandiseSubtotal - couponDiscount + deliveryFee);

  return {
    totalMrp,
    merchandiseSubtotal,
    productDiscount,
    couponDiscount,
    deliveryFee,
    payable,
    totalSavings: productDiscount + couponDiscount,
    freeDelivery,
    freeDeliveryRemaining: freeDeliveryRemaining(merchandiseSubtotal),
  };
}

/**
 * Paise still needed so that subtotal > ₹999. The catalogue is whole-rupee, so the
 * next attainable eligible subtotal is ₹1,000: ₹1 more at exactly ₹999, ₹2 at ₹998.
 */
export function freeDeliveryRemaining(subtotal: number): number {
  if (subtotal <= 0 || subtotal > FREE_DELIVERY_THRESHOLD_PAISE) return 0;
  return Math.max(0, 1000_00 - subtotal);
}

/** Cash on delivery is available only strictly below ₹5,000 payable. */
export function isCodEligible(payable: number): boolean {
  return payable < 5_000_00;
}
