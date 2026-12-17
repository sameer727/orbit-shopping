import type { Product, ProductVariant } from "@/types/product";

const GRAPHITE = { id: "graphite", name: "Graphite", color: "#2B2B2B", inStock: true };
const SAND = { id: "sand", name: "Sand", color: "#D8C9A8", inStock: true };
const CLOUD = { id: "cloud", name: "Cloud", color: "#E8E6E0", inStock: true };
const SIGNAL = { id: "signal", name: "Signal Orange", color: "#FF542E", inStock: true };

/**
 * Catalogue prices are whole rupees from the assignment table; stored as integer paise.
 * Every product ships in at least two colour variants.
 */
export const PRODUCTS: Product[] = [
  {
    id: "k75-keyboard",
    name: "K75 Mechanical Keyboard",
    brand: "Orbit Labs",
    category: "keyboards",
    description:
      "A 75% hot-swappable board with gasket mount, PBT caps and a volume knob you will fidget with all day.",
    image: "/products/k75-keyboard.webp",
    imageAlt: "Compact 75 percent mechanical keyboard with orange accent keycaps",
    mrp: 5999_00,
    price: 4499_00,
    sku: "OL-K75",
    variants: [GRAPHITE, SAND, SIGNAL],
  },
  {
    id: "halo-anc-headphones",
    name: "Halo ANC Headphones",
    brand: "Halo Audio",
    category: "audio",
    description:
      "Over-ear active noise cancelling headphones with 40 hour battery and a flat, honest tuning.",
    image: "/products/halo-anc-headphones.webp",
    imageAlt: "Over-ear headphones with thick cushioned ear cups",
    mrp: 6999_00,
    price: 4999_00,
    sku: "HA-ANC",
    variants: [GRAPHITE, CLOUD],
  },
  {
    id: "pulse-mouse",
    name: "Pulse Wireless Mouse",
    brand: "Orbit Labs",
    category: "desk",
    description:
      "A 58 gram wireless mouse with a 4K sensor, silent switches and PTFE feet that glide like ice.",
    image: "/products/pulse-mouse.webp",
    imageAlt: "Low-profile wireless mouse shown from above",
    mrp: 1999_00,
    price: 1299_00,
    sku: "OL-PM58",
    variants: [GRAPHITE, CLOUD, SIGNAL],
  },
  {
    id: "grid-desk-mat",
    name: "Grid Desk Mat",
    brand: "Form Studio",
    category: "desk",
    description:
      "A stitched-edge desk mat with a subtle coordinate grid, water resistant and machine washable.",
    image: "/products/grid-desk-mat.webp",
    imageAlt: "Rectangular desk mat with faint grid pattern",
    mrp: 999_00,
    price: 699_00,
    sku: "FS-GDM",
    variants: [GRAPHITE, SAND],
  },
  {
    id: "echo-mini-speaker",
    name: "Echo Mini Speaker",
    brand: "Halo Audio",
    category: "audio",
    description:
      "A palm-sized speaker with a passive bass radiator and 18 hours of playback. Dishwasher-safe sleeve included.",
    image: "/products/echo-mini-speaker.webp",
    imageAlt: "Small cylindrical speaker with fabric grille",
    mrp: 2999_00,
    price: 1999_00,
    sku: "HA-EM",
    variants: [GRAPHITE, SAND, SIGNAL],
  },
  {
    id: "arc-desk-lamp",
    name: "Arc Desk Lamp",
    brand: "Form Studio",
    category: "desk",
    description:
      "A weighted arc lamp with stepless dimming, 2700–5000 K and a magnetic head that aims anywhere.",
    image: "/products/arc-desk-lamp.webp",
    imageAlt: "Curved desk lamp arcing over a weighted round base",
    mrp: 2499_00,
    price: 1799_00,
    sku: "FS-ADL",
    variants: [GRAPHITE, CLOUD],
  },
  {
    id: "transit-usb-c-hub",
    name: "Transit USB-C Hub",
    brand: "Orbit Labs",
    category: "cables",
    description:
      "Seven ports in a milled aluminium shell: HDMI 4K60, 100 W passthrough, SD UHS-II and three USB-A.",
    image: "/products/transit-usb-c-hub.webp",
    imageAlt: "Aluminium USB-C hub with visible ports",
    mrp: 3499_00,
    price: 2499_00,
    sku: "OL-TH7",
    variants: [GRAPHITE, CLOUD],
  },
  {
    id: "loop-cable-kit",
    name: "Loop Cable Kit",
    brand: "Orbit Labs",
    category: "cables",
    description:
      "Three braided USB-C cables (0.3 m, 1 m, 2 m), four magnetic keepers and a travel roll.",
    image: "/products/loop-cable-kit.webp",
    imageAlt: "Coiled braided USB-C cables in a travel roll",
    mrp: 799_00,
    price: 499_00,
    sku: "OL-LCK",
    variants: [GRAPHITE, SIGNAL],
  },
  {
    id: "drift-laptop-stand",
    name: "Drift Laptop Stand",
    brand: "Form Studio",
    category: "desk",
    description:
      "A folding aluminium stand with six heights, silicone grippers and a cut-out that clears every webcam.",
    image: "/products/drift-laptop-stand.webp",
    imageAlt: "Angled aluminium laptop stand",
    mrp: 1999_00,
    price: 1499_00,
    sku: "FS-DLS",
    variants: [GRAPHITE, CLOUD, SAND],
  },
  {
    id: "sonic-earbuds",
    name: "Sonic Wireless Earbuds",
    brand: "Halo Audio",
    category: "audio",
    description:
      "True wireless earbuds with adaptive ANC, multipoint pairing and a pocketable pebble case.",
    image: "/products/sonic-earbuds.webp",
    imageAlt: "Wireless earbuds beside their pebble-shaped charging case",
    mrp: 3999_00,
    price: 2799_00,
    sku: "HA-SE",
    variants: [GRAPHITE, CLOUD, SAND],
  },
  {
    id: "core-phone-stand",
    name: "Core Phone Stand",
    brand: "Form Studio",
    category: "desk",
    description:
      "A hefted zinc phone stand with a 60° viewing angle and a channel for your charging cable.",
    image: "/products/core-phone-stand.webp",
    imageAlt: "Small metal stand holding a phone at an angle",
    mrp: 699_00,
    price: 399_00,
    sku: "FS-CPS",
    variants: [GRAPHITE, SAND],
  },
  {
    id: "nova-charger",
    name: "Nova Portable Charger",
    brand: "Orbit Labs",
    category: "power",
    description:
      "A 10,000 mAh power bank with 30 W USB-C PD, a built-in short cable and a four-dot fuel gauge.",
    image: "/products/nova-charger.webp",
    imageAlt: "Slim power bank with four LED charge dots",
    mrp: 2499_00,
    price: 1699_00,
    sku: "OL-NC10",
    variants: [GRAPHITE, CLOUD, SIGNAL],
  },
];

export const CATEGORIES: { id: Product["category"]; label: string }[] = [
  { id: "keyboards", label: "Keyboards" },
  { id: "audio", label: "Audio" },
  { id: "desk", label: "Desk" },
  { id: "cables", label: "Cables & Hubs" },
  { id: "power", label: "Power" },
];

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getVariant(product: Product, variantId: string): ProductVariant | undefined {
  return product.variants.find((v) => v.id === variantId);
}

/** Discount percentage derived from actual prices, always floored to a whole number. */
export function discountPercent(mrp: number, price: number): number {
  if (mrp <= price) return 0;
  return Math.floor(((mrp - price) / mrp) * 100);
}
