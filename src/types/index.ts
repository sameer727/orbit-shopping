import type { Product, ProductVariant } from "@/types/product";
import type { Coupon } from "@/data/coupons";

/** A line item in the bag: one product in one variant at one quantity. */
export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

/** Maximum quantity per (product, variant) line. */
export const MAX_QTY_PER_LINE = 10;

/** Delivery is free when the merchandise subtotal (after product discounts, before coupon) is strictly above ₹999. */
export const FREE_DELIVERY_THRESHOLD_PAISE = 999_00;
/** Delivery fee when not eligible for free delivery. */
export const DELIVERY_FEE_PAISE = 49_00;
/** Cash on delivery is available only when the final payable is strictly below ₹5,000. */
export const COD_MAX_PAISE = 5_000_00;

export interface Totals {
  /** sum of item MRP × qty */
  totalMrp: number;
  /** sum of item selling price × qty */
  merchandiseSubtotal: number;
  /** totalMrp − merchandiseSubtotal */
  productDiscount: number;
  /** coupon discount, capped at merchandise subtotal; 0 when no valid coupon */
  couponDiscount: number;
  /** ₹49 unless free delivery is earned (empty bag ⇒ 0) */
  deliveryFee: number;
  /** merchandiseSubtotal − couponDiscount + deliveryFee; never negative */
  payable: number;
  /** productDiscount + couponDiscount */
  totalSavings: number;
  /** true when deliveryFee is ₹0 */
  freeDelivery: boolean;
  /** paise still needed to reach free delivery; 0 when eligible or bag empty */
  freeDeliveryRemaining: number;
}

export interface CartLine extends CartItem {
  product: Product;
  variant: ProductVariant;
  lineMrp: number;
  linePrice: number;
}

export type CouponEvaluation =
  | { ok: true; coupon: Coupon; discount: number }
  | { ok: false; coupon: Coupon; reason: string; unlockRemaining: number };

export type CouponLookupError = "unknown" | "expired" | "below-minimum";

export interface AppliedCoupon {
  code: string;
  discount: number;
}
