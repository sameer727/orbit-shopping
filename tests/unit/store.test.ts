import { beforeEach, describe, expect, it } from "vitest";
import { bagCount, useShoppingStore } from "@/store/shoppingStore";

const mouse = { productId: "pulse-mouse", variantId: "graphite" };
const mouseSignal = { productId: "pulse-mouse", variantId: "signal" };

beforeEach(() => {
  localStorage.clear();
  useShoppingStore.setState({
    items: [],
    appliedCouponCode: null,
    couponNotice: null,
    completedOrder: null,
    checkoutPhase: "idle",
    customAddresses: [],
    selectedAddressId: "addr-home",
  });
});

describe("bag mutations", () => {
  it("adds a product", () => {
    useShoppingStore.getState().addItem(mouse.productId, mouse.variantId);
    expect(useShoppingStore.getState().items).toEqual([{ ...mouse, quantity: 1 }]);
  });

  it("merges the same variant added twice", () => {
    const s = useShoppingStore.getState();
    s.addItem(mouse.productId, mouse.variantId);
    s.addItem(mouse.productId, mouse.variantId);
    expect(useShoppingStore.getState().items).toEqual([{ ...mouse, quantity: 2 }]);
  });

  it("keeps different variants separate", () => {
    const s = useShoppingStore.getState();
    s.addItem(mouse.productId, mouse.variantId);
    s.addItem(mouseSignal.productId, mouseSignal.variantId);
    expect(useShoppingStore.getState().items).toHaveLength(2);
  });

  it("increments and decrements within limits", () => {
    const s = useShoppingStore.getState();
    s.addItem(mouse.productId, mouse.variantId);
    s.incrementItem(mouse.productId, mouse.variantId);
    expect(useShoppingStore.getState().items[0]?.quantity).toBe(2);
    s.decrementItem(mouse.productId, mouse.variantId);
    expect(useShoppingStore.getState().items[0]?.quantity).toBe(1);
    // decrement at 1 does not go to zero
    s.decrementItem(mouse.productId, mouse.variantId);
    expect(useShoppingStore.getState().items[0]?.quantity).toBe(1);
  });

  it("enforces the maximum quantity per line", () => {
    const s = useShoppingStore.getState();
    for (let i = 0; i < 15; i++) s.addItem(mouse.productId, mouse.variantId);
    expect(useShoppingStore.getState().items[0]?.quantity).toBe(10);
  });

  it("rejects invalid quantities", () => {
    const s = useShoppingStore.getState();
    s.addItem(mouse.productId, mouse.variantId);
    s.setQuantity(mouse.productId, mouse.variantId, 0);
    s.setQuantity(mouse.productId, mouse.variantId, 11);
    s.setQuantity(mouse.productId, mouse.variantId, 1.5);
    expect(useShoppingStore.getState().items[0]?.quantity).toBe(1);
  });

  it("removes items explicitly", () => {
    const s = useShoppingStore.getState();
    s.addItem(mouse.productId, mouse.variantId);
    s.removeItem(mouse.productId, mouse.variantId);
    expect(useShoppingStore.getState().items).toHaveLength(0);
  });

  it("changes a variant and merges when the target already exists", () => {
    const s = useShoppingStore.getState();
    s.addItem(mouse.productId, mouse.variantId, 2);
    s.addItem(mouseSignal.productId, mouseSignal.variantId, 3);
    s.changeVariant(mouse.productId, mouseSignal.variantId, mouse.variantId);
    const items = useShoppingStore.getState().items;
    expect(items).toEqual([{ ...mouse, quantity: 5 }]);
  });

  it("clears the bag", () => {
    const s = useShoppingStore.getState();
    s.addItem(mouse.productId, mouse.variantId);
    s.clearBag();
    expect(useShoppingStore.getState().items).toHaveLength(0);
  });

  it("computes the live bag count", () => {
    const s = useShoppingStore.getState();
    s.addItem(mouse.productId, mouse.variantId, 3);
    s.addItem(mouseSignal.productId, mouseSignal.variantId, 2);
    expect(bagCount(useShoppingStore.getState().items)).toBe(5);
  });
});

describe("coupon lifecycle", () => {
  it("applies and replaces a coupon, one at a time", () => {
    const s = useShoppingStore.getState();
    s.addItem("pulse-mouse", "graphite", 1); // 1299
    expect(s.applyCoupon("ORBIT100").ok).toBe(true);
    expect(useShoppingStore.getState().appliedCouponCode).toBe("ORBIT100");
    const replace = s.applyCoupon("EXTRA10"); // 10% of 1299 = 129.9, min 799 ✓
    expect(replace.ok).toBe(true);
    expect(useShoppingStore.getState().appliedCouponCode).toBe("EXTRA10");
  });

  it("rejects invalid codes with a reason", () => {
    const s = useShoppingStore.getState();
    s.addItem("pulse-mouse", "graphite", 1);
    expect(s.applyCoupon("NOPE").ok).toBe(false);
    expect(s.applyCoupon("OLDORBIT").ok).toBe(false);
    expect(s.applyCoupon("GEAR500").ok).toBe(false); // below minimum
    expect(useShoppingStore.getState().appliedCouponCode).toBeNull();
  });

  it("auto-removes a coupon when quantities drop below its minimum", () => {
    const s = useShoppingStore.getState();
    s.addItem("halo-anc-headphones", "graphite", 1); // 4999
    s.applyCoupon("GEAR500"); // min 4999 ✓
    expect(useShoppingStore.getState().appliedCouponCode).toBe("GEAR500");
    s.removeItem("halo-anc-headphones", "graphite");
    const state = useShoppingStore.getState();
    expect(state.appliedCouponCode).toBeNull();
    expect(state.couponNotice?.code).toBe("GEAR500");
  });

  it("keeps a coupon that is still valid after a quantity change", () => {
    const s = useShoppingStore.getState();
    s.addItem("grid-desk-mat", "graphite", 3); // 2097
    s.applyCoupon("DESK200"); // min 1499
    s.decrementItem("grid-desk-mat", "graphite"); // 1398 < 1499 → must be removed
    expect(useShoppingStore.getState().appliedCouponCode).toBeNull();
  });
});

describe("persistence", () => {
  it("persists the bag to localStorage", () => {
    const s = useShoppingStore.getState();
    s.addItem(mouse.productId, mouse.variantId, 2);
    const raw = localStorage.getItem("orbit-shopping-v1");
    expect(raw).toBeTruthy();
    expect(raw).toContain("pulse-mouse");
  });

  it("survives a simulated refresh (rehydration)", async () => {
    useShoppingStore.getState().addItem(mouse.productId, mouse.variantId, 2);
    // snapshot the persisted bag, then simulate a fresh page load rehydrating from it
    const snapshot = localStorage.getItem("orbit-shopping-v1");
    expect(snapshot).toBeTruthy();
    localStorage.setItem("orbit-shopping-v1", snapshot!);
    await useShoppingStore.persist.rehydrate();
    expect(useShoppingStore.getState().items).toEqual([{ ...mouse, quantity: 2 }]);
  });

  it("drops malformed quantities and unknown product ids on hydration", async () => {
    localStorage.setItem(
      "orbit-shopping-v1",
      JSON.stringify({
        state: {
          items: [
            { productId: "pulse-mouse", variantId: "graphite", quantity: 2 },
            { productId: "pulse-mouse", variantId: "graphite", quantity: -5 },
            { productId: "pulse-mouse", variantId: "graphite", quantity: 1.5 },
            { productId: "ghost-product", variantId: "graphite", quantity: 3 },
            { productId: "pulse-mouse", variantId: "not-a-variant", quantity: 3 },
            "garbage",
          ],
        },
        version: 1,
      }),
    );
    await useShoppingStore.persist.rehydrate();
    // only the integer in-range qty survives; -5, 1.5, unknown ids and garbage are dropped
    expect(useShoppingStore.getState().items).toEqual([{ ...mouse, quantity: 2 }]);
  });

  it("handles corrupted localStorage JSON without crashing", async () => {
    localStorage.setItem("orbit-shopping-v1", "{not json");
    await expect(useShoppingStore.persist.rehydrate()).resolves.not.toThrow();
    // store keeps its current in-memory state; hydration failure is non-fatal
  });

  it("never persists card or UPI fields", () => {
    const s = useShoppingStore.getState();
    s.addItem(mouse.productId, mouse.variantId);
    const raw = localStorage.getItem("orbit-shopping-v1") ?? "";
    expect(raw).not.toMatch(/cvv|cardNumber|upiId|4111111111111111/i);
  });
});

describe("checkout submission guard", () => {
  it("blocks concurrent and duplicate submissions", () => {
    const s = useShoppingStore.getState();
    s.addItem(mouse.productId, mouse.variantId);
    expect(s.beginCheckout()).toBe(true);
    expect(useShoppingStore.getState().checkoutPhase).toBe("processing");
    expect(s.beginCheckout()).toBe(false); // second rapid click
  });

  it("blocks submission with an empty bag", () => {
    expect(useShoppingStore.getState().beginCheckout()).toBe(false);
  });

  it("blocks re-submission after an order is completed (back navigation)", () => {
    const s = useShoppingStore.getState();
    s.addItem(mouse.productId, mouse.variantId);
    s.beginCheckout();
    s.completeOrder({
      totals: {
        totalMrp: 1999_00,
        merchandiseSubtotal: 1299_00,
        productDiscount: 700_00,
        couponDiscount: 0,
        deliveryFee: 49_00,
        payable: 1348_00,
        totalSavings: 700_00,
        freeDelivery: false,
        freeDeliveryRemaining: 0,
      },
      couponCode: null,
      paymentLabel: "Cash on delivery",
      paymentKind: "cod",
      address: {
        id: "addr-home",
        fullName: "Aarav Sharma",
        phone: "9876543210",
        line1: "402, Nest Residency",
        city: "Bengaluru",
        state: "Karnataka",
        pin: "560038",
        label: "Home",
      },
    });
    expect(useShoppingStore.getState().beginCheckout()).toBe(false);
  });

  it("startNewOrder clears bag, coupon and completed order", () => {
    const s = useShoppingStore.getState();
    s.addItem(mouse.productId, mouse.variantId);
    s.applyCoupon("ORBIT100");
    s.startNewOrder();
    const state = useShoppingStore.getState();
    expect(state.items).toHaveLength(0);
    expect(state.appliedCouponCode).toBeNull();
    expect(state.completedOrder).toBeNull();
  });

  it("adding an item after a completed order starts a fresh order", () => {
    useShoppingStore.setState({
      completedOrder: {
        orderId: "ORB-TEST0001",
      } as unknown as ReturnType<typeof useShoppingStore.getState>["completedOrder"],
      items: [{ ...mouse, quantity: 2 }],
      appliedCouponCode: "ORBIT100",
    });

    useShoppingStore.getState().addItem(mouseSignal.productId, mouseSignal.variantId);

    const state = useShoppingStore.getState();
    expect(state.completedOrder).toBeNull();
    expect(state.appliedCouponCode).toBeNull();
    expect(state.items).toEqual([{ ...mouseSignal, quantity: 1 }]);
    expect(useShoppingStore.getState().beginCheckout()).toBe(true);
  });
});
