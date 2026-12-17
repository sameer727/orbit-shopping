export type CouponType = "flat" | "percent";

export interface Coupon {
  code: string;
  title: string;
  description: string;
  /** minimum merchandise subtotal in paise to be eligible */
  minSubtotal: number;
  type: CouponType;
  /** flat: paise off; percent: whole percent */
  value: number;
  /** percent coupons only: maximum discount in paise */
  maxDiscount?: number;
  /** expiry as ISO date string (end of that day, inclusive) */
  expiry: string;
  terms: string[];
}

/**
 * Expiry dates: active demo coupons expire well after the assignment deadline;
 * OLDORBIT is intentionally in the past to demo the unavailable state.
 */
export const COUPONS: Coupon[] = [
  {
    code: "ORBIT100",
    title: "Hello, Orbit",
    description: "Flat ₹100 off your first flight.",
    minSubtotal: 499_00,
    type: "flat",
    value: 100_00,
    expiry: "2027-06-30",
    terms: [
      "Valid on merchandise subtotal of ₹499 and above.",
      "One coupon per order; cannot be combined.",
      "Demo coupon for the ORBIT® assignment store.",
    ],
  },
  {
    code: "DESK200",
    title: "Desk Refresh",
    description: "Flat ₹200 off desk upgrades.",
    minSubtotal: 1499_00,
    type: "flat",
    value: 200_00,
    expiry: "2027-06-30",
    terms: [
      "Valid on merchandise subtotal of ₹1,499 and above.",
      "Applies to the merchandise subtotal before delivery.",
      "Demo coupon for the ORBIT® assignment store.",
    ],
  },
  {
    code: "LAUNCH15",
    title: "Launch Week",
    description: "15% off, up to ₹300.",
    minSubtotal: 999_00,
    type: "percent",
    value: 15,
    maxDiscount: 300_00,
    expiry: "2027-06-30",
    terms: [
      "Valid on merchandise subtotal of ₹999 and above.",
      "15% of merchandise subtotal, capped at ₹300.",
      "Demo coupon for the ORBIT® assignment store.",
    ],
  },
  {
    code: "GEAR500",
    title: "Big Haul",
    description: "Flat ₹500 off orders above ₹4,999.",
    minSubtotal: 4999_00,
    type: "flat",
    value: 500_00,
    expiry: "2027-06-30",
    terms: [
      "Valid on merchandise subtotal of ₹4,999 and above.",
      "One coupon per order; cannot be combined.",
      "Demo coupon for the ORBIT® assignment store.",
    ],
  },
  {
    code: "EXTRA10",
    title: "Sweeten the Deal",
    description: "Extra 10% off, up to ₹200.",
    minSubtotal: 799_00,
    type: "percent",
    value: 10,
    maxDiscount: 200_00,
    expiry: "2027-06-30",
    terms: [
      "Valid on merchandise subtotal of ₹799 and above.",
      "10% of merchandise subtotal, capped at ₹200.",
      "Demo coupon for the ORBIT® assignment store.",
    ],
  },
  {
    code: "OLDORBIT",
    title: "Archive Sale",
    description: "Flat ₹150 off — this one has left orbit.",
    minSubtotal: 999_00,
    type: "flat",
    value: 150_00,
    expiry: "2026-11-30",
    terms: ["Expired on 30 Nov 2026.", "Demo coupon for the ORBIT® assignment store."],
  },
];

export function getCoupon(code: string): Coupon | undefined {
  const normalized = code.trim().toUpperCase();
  return COUPONS.find((c) => c.code === normalized);
}
