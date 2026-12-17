import type { CartItem, Totals } from "@/types";
import type { Address } from "@/data/addresses";
import { getProduct, getVariant } from "@/data/products";

export type PaymentKind = "upi" | "card" | "netbanking" | "cod";

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  variant: string;
  quantity: number;
  /** unit selling price in paise */
  price: number;
  image: string;
  imageAlt: string;
}

export interface OrderSnapshot {
  orderId: string;
  items: OrderItem[];
  totals: Totals;
  /** human-readable, credential-free payment label, e.g. "UPI · demo@upi" or "Cash on delivery" */
  paymentLabel: string;
  paymentKind: PaymentKind;
  /** masked shipping summary, e.g. "Aarav Sharma · Bengaluru 560038" */
  shipTo: string;
  /** ISO timestamp */
  placedAt: string;
  /** ISO date for the estimate */
  estimatedDelivery: string;
  codAmountDue: boolean;
}

export function generateOrderId(now: number = Date.now()): string {
  const stamp = now.toString(36).toUpperCase().slice(-6);
  const rand = Math.floor(Math.random() * 1296)
    .toString(36)
    .toUpperCase()
    .padStart(2, "0");
  return `ORB-${stamp}${rand}`;
}

/** Demo policy: dispatched in 2 days, delivered within 5 calendar days. */
export function estimatedDeliveryISO(now: number = Date.now()): string {
  const d = new Date(now);
  d.setDate(d.getDate() + 5);
  return d.toISOString();
}

export function formatOrderDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatOrderTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Immutable snapshot for the success screen. Contains only product data, totals,
 * a safe payment label and masked shipping — never card numbers, CVVs or UPI IDs.
 */
export function createOrderSnapshot(args: {
  items: CartItem[];
  totals: Totals;
  couponCode: string | null;
  paymentLabel: string;
  paymentKind: PaymentKind;
  address: Address;
  now?: number;
}): OrderSnapshot {
  const now = args.now ?? Date.now();
  const items: OrderItem[] = [];
  for (const line of args.items) {
    const product = getProduct(line.productId);
    const variant = product ? getVariant(product, line.variantId) : undefined;
    if (!product || !variant) continue;
    items.push({
      productId: product.id,
      name: product.name,
      brand: product.brand,
      variant: variant.name,
      quantity: line.quantity,
      price: product.price,
      image: product.image,
      imageAlt: product.imageAlt,
    });
  }
  return {
    orderId: generateOrderId(now),
    items,
    totals: { ...args.totals },
    paymentLabel: args.paymentLabel,
    paymentKind: args.paymentKind,
    shipTo: `${args.address.fullName} · ${args.address.city} ${args.address.pin}`,
    placedAt: new Date(now).toISOString(),
    estimatedDelivery: estimatedDeliveryISO(now),
    codAmountDue: args.paymentKind === "cod",
  };
}
