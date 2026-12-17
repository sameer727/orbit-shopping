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

export interface TrackingMilestone {
  stage: number;
  label: string;
  location: string;
  timestamp: string;
}

export interface TrackedOrder extends OrderSnapshot {
  trackingStage: 0 | 1 | 2 | 3 | 4;
  trackingHistory: TrackingMilestone[];
}

export interface DemoProfile {
  name: string;
  handle: string;
  email: string;
  city: string;
}

export const TRACKING_STAGES = [
  { stage: 0, label: "Order Confirmed", location: "Orbit Marketplace · Bengaluru" },
  { stage: 1, label: "Packed at Orbit Studio", location: "Indiranagar Dispatch Hub" },
  { stage: 2, label: "In Transit", location: "Orbit Express Air Corridor" },
  { stage: 3, label: "Out for Delivery", location: "Local Courier Partner" },
  { stage: 4, label: "Delivered", location: "Handed to Recipient" },
] as const;

const DEFAULT_PROFILE: DemoProfile = {
  name: "Aarav Sharma",
  handle: "@aarav.orbit",
  email: "aarav.demo@orbit.store",
  city: "Bengaluru, KA",
};

interface ShoppingState {
  items: CartItem[];
  wishlist: string[];
  appliedCouponCode: string | null;
  selectedAddressId: string | null;
  /** user-added demo addresses live in memory only (not persisted) */
  customAddresses: Address[];
  completedOrder: OrderSnapshot | null;
  orderHistory: TrackedOrder[];
  demoProfile: DemoProfile;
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

  toggleWishlist: (productId: string) => void;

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

  advanceOrderTracking: (orderId: string) => void;
  seedSampleOrder: () => TrackedOrder;
  updateProfile: (patch: Partial<DemoProfile>) => void;
  resetDemoData: () => void;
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

function sanitizeWishlist(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];
  const unique = new Set<string>();
  for (const id of ids) {
    if (typeof id === "string" && getProduct(id)) {
      unique.add(id);
    }
  }
  return [...unique];
}

function buildTrackedOrder(snapshot: OrderSnapshot, initialStage: 0 | 1 | 2 = 1): TrackedOrder {
  const baseMs = Date.parse(snapshot.placedAt) || Date.now();
  const milestones: TrackingMilestone[] = TRACKING_STAGES.slice(0, initialStage + 1).map(
    (s, idx) => ({
      stage: s.stage,
      label: s.label,
      location: s.location,
      timestamp: new Date(baseMs + idx * 1000 * 60 * 42).toISOString(),
    }),
  );
  return {
    ...snapshot,
    trackingStage: initialStage,
    trackingHistory: milestones,
  };
}

export const useShoppingStore = create<ShoppingState>()(
  persist(
    (set, get) => ({
      items: [],
      wishlist: [],
      appliedCouponCode: null,
      selectedAddressId: ADDRESSES[0]?.id ?? null,
      customAddresses: [],
      completedOrder: null,
      orderHistory: [],
      demoProfile: DEFAULT_PROFILE,
      couponNotice: null,
      checkoutPhase: "idle",

      addItem: (productId, variantId, quantity = 1) => {
        const product = getProduct(productId);
        if (!product || !getVariant(product, variantId)) return;
        set((state) => {
          // Adding to the bag after a completed order implicitly starts a
          // fresh order — otherwise the persisted completedOrder would block
          // every future checkout with the "already placed" screen.
          const startingNewOrder = state.completedOrder !== null;
          const items = startingNewOrder ? [] : state.items.map((i) => ({ ...i }));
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
          return startingNewOrder
            ? { items, completedOrder: null, appliedCouponCode: null, couponNotice: null }
            : { items };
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

      toggleWishlist: (productId) => {
        if (!getProduct(productId)) return;
        set((state) => {
          const exists = state.wishlist.includes(productId);
          return {
            wishlist: exists
              ? state.wishlist.filter((id) => id !== productId)
              : [...state.wishlist, productId],
          };
        });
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
        const tracked = buildTrackedOrder(snapshot, 1);
        set((state) => ({
          completedOrder: snapshot,
          orderHistory: [
            tracked,
            ...state.orderHistory.filter((o) => o.orderId !== snapshot.orderId),
          ],
          checkoutPhase: "idle",
        }));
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

      advanceOrderTracking: (orderId) =>
        set((state) => ({
          orderHistory: state.orderHistory.map((order) => {
            if (order.orderId !== orderId || order.trackingStage >= 4) return order;
            const nextStage = (order.trackingStage + 1) as 0 | 1 | 2 | 3 | 4;
            const meta = TRACKING_STAGES[nextStage]!;
            return {
              ...order,
              trackingStage: nextStage,
              trackingHistory: [
                ...order.trackingHistory,
                {
                  stage: meta.stage,
                  label: meta.label,
                  location: nextStage === 4 ? `Delivered to ${order.shipTo}` : meta.location,
                  timestamp: new Date().toISOString(),
                },
              ],
            };
          }),
        })),

      seedSampleOrder: () => {
        const existing = get().orderHistory.find((o) => o.orderId === "ORB-DEMO01");
        if (existing) return existing;
        const sampleItems: CartItem[] = [
          { productId: "velocity-runner", variantId: "uk8-signal", quantity: 1 },
          { productId: "midnight-eau-de-parfum", variantId: "50ml-vetiver", quantity: 1 },
        ];
        const totals = computeTotals(sampleItems, "LAUNCH15");
        const snapshot = createOrderSnapshot({
          items: sampleItems,
          totals,
          couponCode: "LAUNCH15",
          paymentLabel: "UPI · demo@•••",
          paymentKind: "upi",
          address: ADDRESSES[0]!,
          now: Date.now() - 1000 * 60 * 60 * 14,
        });
        const sample: TrackedOrder = buildTrackedOrder(
          { ...snapshot, orderId: "ORB-DEMO01" },
          2,
        );
        set((state) => ({
          orderHistory: [sample, ...state.orderHistory],
        }));
        return sample;
      },

      updateProfile: (patch) =>
        set((state) => ({
          demoProfile: { ...state.demoProfile, ...patch },
        })),

      resetDemoData: () =>
        set({
          items: [],
          wishlist: [],
          appliedCouponCode: null,
          selectedAddressId: ADDRESSES[0]?.id ?? null,
          customAddresses: [],
          completedOrder: null,
          orderHistory: [],
          demoProfile: DEFAULT_PROFILE,
          couponNotice: null,
          checkoutPhase: "idle",
        }),
    }),
    {
      name: "orbit-shopping-v1",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // only safe, necessary data is persisted — never payment form contents
      partialize: (state) => ({
        items: state.items,
        wishlist: state.wishlist,
        appliedCouponCode: state.appliedCouponCode,
        selectedAddressId: state.selectedAddressId,
        completedOrder: state.completedOrder,
        orderHistory: state.orderHistory,
        demoProfile: state.demoProfile,
      }),
      migrate: (persisted) => persisted as Partial<ShoppingState>,
      merge: (persisted, current) => {
        const raw = (persisted ?? {}) as Partial<ShoppingState>;
        return {
          ...current,
          ...raw,
          items: sanitizeItems(raw.items),
          wishlist: sanitizeWishlist(raw.wishlist),
          orderHistory: Array.isArray(raw.orderHistory) ? raw.orderHistory : [],
          demoProfile:
            raw.demoProfile && typeof raw.demoProfile === "object"
              ? { ...DEFAULT_PROFILE, ...raw.demoProfile }
              : DEFAULT_PROFILE,
        };
      },
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.revalidateCoupon();
      },
    },
  ),
);

/** Convenience selector: total physical item count for the header badge. */
export const bagCount = (items: CartItem[]): number =>
  items.reduce((sum, item) => sum + item.quantity, 0);
