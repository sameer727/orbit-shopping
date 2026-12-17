import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartItem, Totals } from "@/types";
import { MAX_QTY_PER_LINE } from "@/types";
import { getProduct, getVariant } from "@/data/products";
import { ADDRESSES, type Address } from "@/data/addresses";
import { evaluateCoupon } from "@/domain/coupons";
import { computeTotals } from "@/domain/pricing";
import { createOrderSnapshot, type OrderSnapshot, type PaymentKind } from "@/domain/orders";

export interface CouponNotice {
  code: string;
  reason: string;
}

interface ShoppingState {
  items: CartItem[];
  appliedCouponCode: string | null;
  selectedAddressId: string | null;
  /** user-added demo addresses live in memory only (not persisted) */
  customAddresses: Address[];
  completedOrder: OrderSnapshot | null;
  couponNotice: CouponNotice | null;
  /** "processing" blocks any further submission synchronously */
  checkoutPhase: "idle" | "processing";

  addItem: (productId: string, variantId: string, quantity?: number) => void;
  setQuantity: (productId: string, variantId: string, quantity: number) => void;
  incrementItem: (productId: string, variantId: string) => void;
  decrementItem: (productId: string, variantId: string) => void;
  removeItem: (productId: string, variantId: string) => void;
  changeVariant: (productId: string, fromVariantId: string, toVariantId: string) => void;
  clearBag: () => void;

  applyCoupon: (code: string) => { ok: boolean; reason?: string };
  removeCoupon: () => void;
  /** re-check the applied coupon after any bag mutation; auto-removes invalid ones */
  revalidateCoupon: () => void;

  selectAddress: (id: string) => void;
  addAddress: (address: Address) => void;
  updateAddress: (address: Address) => void;

  beginCheckout: () => boolean;
  completeOrder: (args: {
    totals: Totals;
    couponCode: string | null;
    paymentLabel: string;
    paymentKind: PaymentKind;
    address: Address;
  }) => OrderSnapshot;
  cancelCheckout: () => void;
  startNewOrder: () => void;
  dismissCouponNotice: () => void;
}

/** Bag key so identical (product, variant) lines merge. */
const key = (productId: string, variantId: string) => `${productId}::${variantId}`;

function sanitizeItems(items: unknown): CartItem[] {
  if (!Array.isArray(items)) return [];
  const seen = new Map<string, CartItem>();
  for (const raw of items) {
    if (typeof raw !== "object" || raw === null) continue;
    const { productId, variantId, quantity } = raw as Partial<CartItem>;
    if (typeof productId !== "string" || typeof variantId !== "string") continue;
    const product = getProduct(productId);
    if (!product || !getVariant(product, variantId)) continue; // drop unknown ids
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_LINE) continue;
    const k = key(productId, variantId);
    const existing = seen.get(k);
    if (existing) {
      existing.quantity = Math.min(MAX_QTY_PER_LINE, existing.quantity + qty);
    } else {
      seen.set(k, { productId, variantId, quantity: qty });
    }
  }
  return [...seen.values()];
}

export const useShoppingStore = create<ShoppingState>()(
  persist(
    (set, get) => ({
      items: [],
      appliedCouponCode: null,
      selectedAddressId: ADDRESSES[0]?.id ?? null,
      customAddresses: [],
      completedOrder: null,
      couponNotice: null,
      checkoutPhase: "idle",

      addItem: (productId, variantId, quantity = 1) => {
        const product = getProduct(productId);
        if (!product || !getVariant(product, variantId)) return;
        set((state) => {
          const items = state.items.map((i) => ({ ...i }));
          const existing = items.find(
            (i) => i.productId === productId && i.variantId === variantId,
          );
          if (existing) {
            existing.quantity = Math.min(MAX_QTY_PER_LINE, existing.quantity + quantity);
          } else {
            items.push({
              productId,
              variantId,
              quantity: Math.min(MAX_QTY_PER_LINE, Math.max(1, quantity)),
            });
          }
          return { items };
        });
        get().revalidateCoupon();
      },

      setQuantity: (productId, variantId, quantity) => {
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY_PER_LINE) return;
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variantId === variantId ? { ...i, quantity } : i,
          ),
        }));
        get().revalidateCoupon();
      },

      incrementItem: (productId, variantId) => {
        const current = get().items.find(
          (i) => i.productId === productId && i.variantId === variantId,
        );
        if (!current) return;
        get().setQuantity(productId, variantId, current.quantity + 1);
      },

      decrementItem: (productId, variantId) => {
        const current = get().items.find(
          (i) => i.productId === productId && i.variantId === variantId,
        );
        if (!current) return;
        if (current.quantity <= 1) return; // explicit removal via removeItem
        get().setQuantity(productId, variantId, current.quantity - 1);
      },

      removeItem: (productId, variantId) => {
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variantId === variantId),
          ),
        }));
        get().revalidateCoupon();
      },

      changeVariant: (productId, fromVariantId, toVariantId) => {
        const product = getProduct(productId);
        if (!product || !getVariant(product, toVariantId)) return;
        set((state) => {
          const items = state.items.filter(
            (i) => !(i.productId === productId && i.variantId === fromVariantId),
          );
          const from = state.items.find(
            (i) => i.productId === productId && i.variantId === fromVariantId,
          );
          if (!from) return { items: state.items };
          const target = items.find(
            (i) => i.productId === productId && i.variantId === toVariantId,
          );
          if (target) {
            // merge quantities safely, respecting the per-line maximum
            target.quantity = Math.min(MAX_QTY_PER_LINE, target.quantity + from.quantity);
          } else {
            items.push({ productId, variantId: toVariantId, quantity: from.quantity });
          }
          return { items };
        });
        get().revalidateCoupon();
      },

      clearBag: () => {
        set({ items: [], appliedCouponCode: null, couponNotice: null });
      },

      applyCoupon: (code) => {
        const subtotal = computeTotals(get().items, null).merchandiseSubtotal;
        const evaluation = evaluateCoupon(code, subtotal);
        if (!evaluation.ok) {
          if ("error" in evaluation) {
            return {
              ok: false,
              reason:
                evaluation.error === "unknown"
                  ? "That code doesn't exist. Check for typos."
                  : undefined,
            };
          }
          const remainingRupees = Math.ceil(evaluation.unlockRemaining / 100);
          return {
            ok: false,
            reason:
              evaluation.unlockRemaining > 0
                ? `Add ₹${remainingRupees} more to use ${evaluation.coupon.code}.`
                : evaluation.reason,
          };
        }
        set({ appliedCouponCode: evaluation.coupon.code, couponNotice: null });
        return { ok: true };
      },

      removeCoupon: () => {
        set({ appliedCouponCode: null, couponNotice: null });
      },

      revalidateCoupon: () => {
        const { appliedCouponCode, items } = get();
        if (!appliedCouponCode) return;
        const subtotal = computeTotals(items, null).merchandiseSubtotal;
        const evaluation = evaluateCoupon(appliedCouponCode, subtotal);
        if (evaluation.ok) return;
        const reason =
          "error" in evaluation
            ? "That code doesn't exist."
            : evaluation.reason === "Order value too low"
              ? `Removed ${appliedCouponCode} — add ${Math.ceil(evaluation.unlockRemaining / 100)} more to your bag to use it.`
              : `Removed ${appliedCouponCode} — ${evaluation.reason.toLowerCase()}.`;
        set({ appliedCouponCode: null, couponNotice: { code: appliedCouponCode, reason } });
      },

      selectAddress: (id) => set({ selectedAddressId: id }),

      addAddress: (address) =>
        set((state) => ({
          customAddresses: [...state.customAddresses, address],
          selectedAddressId: address.id,
        })),

      updateAddress: (address) =>
        set((state) => ({
          customAddresses: state.customAddresses.map((a) =>
            a.id === address.id ? address : a,
          ),
        })),

      beginCheckout: () => {
        const { items, completedOrder, checkoutPhase, appliedCouponCode } = get();
        if (items.length === 0 || completedOrder || checkoutPhase !== "idle") return false;
        // coupon must still be eligible at the moment of payment
        if (appliedCouponCode) {
          const subtotal = computeTotals(items, null).merchandiseSubtotal;
          if (!evaluateCoupon(appliedCouponCode, subtotal).ok) {
            get().revalidateCoupon();
            return false;
          }
        }
        set({ checkoutPhase: "processing" });
        return true;
      },

      completeOrder: (args) => {
        const snapshot = createOrderSnapshot({
          items: get().items,
          totals: args.totals,
          couponCode: args.couponCode,
          paymentLabel: args.paymentLabel,
          paymentKind: args.paymentKind,
          address: args.address,
        });
        set({ completedOrder: snapshot, checkoutPhase: "idle" });
        return snapshot;
      },

      cancelCheckout: () => set({ checkoutPhase: "idle" }),

      startNewOrder: () =>
        set({
          items: [],
          appliedCouponCode: null,
          couponNotice: null,
          completedOrder: null,
          checkoutPhase: "idle",
        }),

      dismissCouponNotice: () => set({ couponNotice: null }),
    }),
    {
      name: "orbit-shopping-v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // only safe, necessary data is persisted — never payment form contents
      partialize: (state) => ({
        items: state.items,
        appliedCouponCode: state.appliedCouponCode,
        selectedAddressId: state.selectedAddressId,
        completedOrder: state.completedOrder,
      }),
      migrate: (persisted) => persisted as Partial<ShoppingState>,
      // sanitize on EVERY hydration (not just version changes): drop malformed
      // quantities, unknown ids, and merge duplicate lines defensively
      merge: (persisted, current) => {
        const raw = (persisted ?? {}) as Partial<ShoppingState>;
        return {
          ...current,
          ...raw,
          items: sanitizeItems(raw.items),
        };
      },
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        // drop a persisted coupon that is no longer valid (expired / below minimum)
        state.revalidateCoupon();
      },
    },
  ),
);

/** Convenience selectors */
export const bagCount = (items: CartItem[]): number =>
  items.reduce((sum, item) => sum + item.quantity, 0);

export const allAddresses = (state: { customAddresses: Address[] }): Address[] => [
  ...ADDRESSES,
  ...state.customAddresses,
];
