import type { CategoryMeta, Product, ProductVariant } from "@/types/product";

const GRAPHITE = { id: "graphite", name: "Graphite", color: "#2B2B2B", inStock: true };
const SAND = { id: "sand", name: "Sand", color: "#D8C9A8", inStock: true };
const CLOUD = { id: "cloud", name: "Cloud", color: "#E8E6E0", inStock: true };
const SIGNAL = { id: "signal", name: "Signal Orange", color: "#FF542E", inStock: true };

/**
 * Curated 22-product multi-category marketplace across all 10 ORBIT departments.
 * All prices are stored in integer paise; existing electronics IDs/prices remain deterministic for unit & E2E fixtures.
 */
export const PRODUCTS: Product[] = [
  // 1. Sneakers
  {
    id: "velocity-runner",
    name: "Velocity Runner",
    brand: "Kinetic Footwear",
    category: "sneakers",
    featured: true,
    description:
      "Engineered graphite mesh upper over a sculpted EVA midsole and Signal Orange heel stabilizer built for fast city miles.",
    image: "/products/velocity-runner.webp",
    imageAlt:
      "Minimalist graphite running sneaker with ivory midsole and orange heel stabilizer",
    mrp: 4799_00,
    price: 3499_00,
    sku: "KF-VR01",
    variants: [
      {
        id: "uk7-signal",
        name: "UK 7 · Signal",
        spec: "UK 7",
        color: "#FF542E",
        inStock: true,
      },
      {
        id: "uk8-signal",
        name: "UK 8 · Signal",
        spec: "UK 8",
        color: "#FF542E",
        inStock: true,
      },
      {
        id: "uk9-graphite",
        name: "UK 9 · Graphite",
        spec: "UK 9",
        color: "#2B2B2B",
        inStock: true,
      },
      {
        id: "uk10-cloud",
        name: "UK 10 · Cloud",
        spec: "UK 10",
        color: "#E8E6E0",
        inStock: true,
      },
    ],
  },
  // 2. Fashion
  {
    id: "urban-utility-hoodie",
    name: "Urban Utility Hoodie",
    brand: "Orbit Studio",
    category: "fashion",
    description:
      "460 GSM heavyweight brushed French terry set with tonal woven utility trims and dropped boxy shoulders.",
    image: "/products/urban-utility-hoodie.webp",
    imageAlt: "Charcoal heavyweight streetwear hoodie and matching tee with minimal orange tag",
    mrp: 3199_00,
    price: 2299_00,
    sku: "OS-UUH",
    variants: [
      {
        id: "s-obsidian",
        name: "S · Obsidian",
        spec: "Size S",
        color: "#1C1D22",
        inStock: true,
      },
      {
        id: "m-obsidian",
        name: "M · Obsidian",
        spec: "Size M",
        color: "#1C1D22",
        inStock: true,
      },
      { id: "l-cobalt", name: "L · Cobalt", spec: "Size L", color: "#2563EB", inStock: true },
      {
        id: "xl-signal",
        name: "XL · Signal",
        spec: "Size XL",
        color: "#FF542E",
        inStock: true,
      },
    ],
  },
  // 3. Electronics
  {
    id: "halo-anc-headphones",
    name: "Halo ANC Headphones",
    brand: "Halo Audio",
    category: "electronics",
    description:
      "Over-ear active noise cancelling headphones with 40 mm titanium drivers, 42 hour battery and flat studio tuning.",
    image: "/products/hero-orbit-v3.webp",
    imageAlt: "Over-ear anodized obsidian headphones with signal orange hinge ring",
    mrp: 6999_00,
    price: 4999_00,
    sku: "HA-ANC",
    variants: [GRAPHITE, CLOUD],
  },
  {
    id: "k75-keyboard",
    name: "K75 Mechanical Keyboard",
    brand: "Orbit Labs",
    category: "electronics",
    description:
      "A 75% hot-swappable board with gasket mount, PBT caps and a machined rotary knob you will fidget with all day.",
    image: "/products/k75-keyboard.webp",
    imageAlt: "Compact 75 percent mechanical keyboard with orange accent keycaps",
    mrp: 5999_00,
    price: 4499_00,
    sku: "OL-K75",
    variants: [GRAPHITE, SAND, SIGNAL],
  },
  // 4. Beauty & fragrance
  {
    id: "midnight-eau-de-parfum",
    name: "Midnight Eau de Parfum",
    brand: "Nocturne Atelier",
    category: "beauty",
    description:
      "Smoked vetiver, crushed black cardamom and warm amber cedar bottled in faceted amber glass with a milled cap.",
    image: "/products/midnight-eau-de-parfum.webp",
    imageAlt: "Faceted smoked-amber glass fragrance bottle with matte black cylindrical cap",
    mrp: 3299_00,
    price: 2499_00,
    sku: "NA-MEP",
    variants: [
      {
        id: "50ml-vetiver",
        name: "50 ml · Vetiver",
        spec: "50 ml",
        color: "#92400E",
        inStock: true,
      },
      {
        id: "100ml-vetiver",
        name: "100 ml · Vetiver",
        spec: "100 ml",
        color: "#78350F",
        inStock: true,
      },
      {
        id: "100ml-oud",
        name: "100 ml · Amber Oud",
        spec: "100 ml",
        color: "#1F2937",
        inStock: true,
      },
    ],
  },
  // 5. Toys & collectibles
  {
    id: "astro-designer-figurine",
    name: "Astro Designer Figurine",
    brand: "Orbit Toyworks",
    category: "toys",
    description:
      "18 cm rotocast designer vinyl figure with articulated visor, cobalt boots and numbered collector card.",
    image: "/products/astro-designer-figurine.webp",
    imageAlt:
      "Cream retro-futuristic astronaut vinyl designer toy with orange visor trim and blue boots",
    mrp: 1999_00,
    price: 1499_00,
    sku: "OT-ADF",
    variants: [
      {
        id: "signal-18cm",
        name: "Signal Edition · 18 cm",
        spec: "18 cm",
        color: "#FF542E",
        inStock: true,
      },
      {
        id: "cobalt-18cm",
        name: "Cobalt Edition · 18 cm",
        spec: "18 cm",
        color: "#2563EB",
        inStock: true,
      },
    ],
  },
  // 6. Food & beverages
  {
    id: "citrus-energy-pack",
    name: "Citrus Energy Drink Pack",
    brand: "Zest Lab",
    category: "food",
    description:
      "Cold-pressed Japanese yuzu, blood orange and natural L-theanine sparkling tonic with zero refined sugar.",
    image: "/products/citrus-energy-pack.webp",
    imageAlt:
      "Tilted aluminum citrus energy drink can with vivid orange and yuzu colorblock finish",
    mrp: 549_00,
    price: 399_00,
    sku: "ZL-CEP",
    variants: [
      {
        id: "4pack-yuzu",
        name: "4-Pack · Yuzu Orange",
        spec: "4 × 250 ml",
        color: "#F59E0B",
        inStock: true,
      },
      {
        id: "8pack-blood",
        name: "8-Pack · Blood Orange",
        spec: "8 × 250 ml",
        color: "#FF542E",
        inStock: true,
      },
      {
        id: "12pack-mix",
        name: "12-Pack · Variety",
        spec: "12 × 250 ml",
        color: "#84CC16",
        inStock: true,
      },
    ],
  },
  // 7. Accessories
  {
    id: "chrono-minimal-watch",
    name: "Chrono Minimal Watch",
    brand: "Horology Studio",
    category: "accessories",
    description:
      "40 mm brushed 316L steel bi-compax chronograph with sapphire crystal, Signal sweep hand and Italian leather strap.",
    image: "/products/chrono-minimal-watch.webp",
    imageAlt:
      "Minimalist brushed steel chronograph wristwatch with matte black dial and orange hand",
    mrp: 4799_00,
    price: 3499_00,
    sku: "HS-CMW",
    variants: [
      {
        id: "40mm-steel",
        name: "40 mm · Brushed Steel",
        spec: "40 mm",
        color: "#9CA3AF",
        inStock: true,
      },
      {
        id: "40mm-black",
        name: "40 mm · Matte Black",
        spec: "40 mm",
        color: "#18181B",
        inStock: true,
      },
    ],
  },
  {
    id: "eclipse-sunglasses",
    name: "Eclipse Sunglasses",
    brand: "Optic Zero",
    category: "accessories",
    description:
      "Hand-beveled bio-acetate frame fitted with UV400 polarized amber lenses and five-barrel stainless hinges.",
    image: "/products/eclipse-sunglasses.webp",
    imageAlt: "Thick-acetate obsidian black sunglasses with warm amber tinted lenses",
    mrp: 2199_00,
    price: 1499_00,
    sku: "OZ-ECL",
    variants: [
      {
        id: "obsidian-amber",
        name: "Obsidian · Amber Lens",
        spec: "52 mm",
        color: "#D97706",
        inStock: true,
      },
      {
        id: "graphite-smoke",
        name: "Graphite · Smoke Lens",
        spec: "52 mm",
        color: "#374151",
        inStock: true,
      },
    ],
  },
  // 8. Unusual finds
  {
    id: "miniature-saturn-sculpture",
    name: "Miniature Saturn Sculpture",
    brand: "Curio Lab",
    category: "unusual",
    description:
      "Lathe-turned solid brass planet suspended within a counterweighted obsidian-chrome ring atop a honed basalt plinth.",
    image: "/products/miniature-saturn-sculpture.webp",
    imageAlt:
      "Brushed brass Saturn sculpture encircled by an obsidian-chrome orbital ring on dark stone",
    mrp: 1799_00,
    price: 1299_00,
    sku: "CL-MSS",
    variants: [
      {
        id: "anodized-brass",
        name: "Anodized Brass",
        spec: "14 cm",
        color: "#CA8A04",
        inStock: true,
      },
      {
        id: "obsidian-steel",
        name: "Obsidian Steel",
        spec: "14 cm",
        color: "#4B5563",
        inStock: true,
      },
    ],
  },
  // 9. Home & living
  {
    id: "forma-ceramic-vase",
    name: "Forma Ceramic Vase",
    brand: "Terra Craft",
    category: "home",
    description:
      "Wheel-thrown and faceted stoneware vessel finished in raw matte terracotta clay with a waterproof glazed interior.",
    image: "/products/forma-ceramic-vase.webp",
    imageAlt: "Architectural faceted matte terracotta and stoneware geometric vase",
    mrp: 1299_00,
    price: 899_00,
    sku: "TC-FCV",
    variants: [
      {
        id: "terracotta-22",
        name: "Matte Terracotta · 22 cm",
        spec: "22 cm",
        color: "#C2410C",
        inStock: true,
      },
      {
        id: "stoneware-22",
        name: "Raw Stoneware · 22 cm",
        spec: "22 cm",
        color: "#D6D3D1",
        inStock: true,
      },
    ],
  },
  // 10. Sports & fitness
  {
    id: "flow-sports-bottle",
    name: "Flow Insulated Sports Bottle",
    brand: "Aero Athletics",
    category: "sports",
    description:
      "Double-wall vacuum titanium-grade steel flask that keeps water icy for 24 hours with a quick-clip Signal cap.",
    image: "/products/flow-sports-bottle.webp",
    imageAlt:
      "Brushed titanium insulated steel sports bottle with vivid signal orange loop cap",
    mrp: 1399_00,
    price: 999_00,
    sku: "AA-FSB",
    variants: [
      {
        id: "750ml-signal",
        name: "750 ml · Signal Cap",
        spec: "750 ml",
        color: "#FF542E",
        inStock: true,
      },
      {
        id: "1000ml-titanium",
        name: "1000 ml · Titanium",
        spec: "1000 ml",
        color: "#94A3B8",
        inStock: true,
      },
    ],
  },
  // Remaining verified electronics & home instruments (keeps 100% compatibility with existing unit/E2E fixtures)
  {
    id: "pulse-mouse",
    name: "Pulse Wireless Mouse",
    brand: "Orbit Labs",
    category: "electronics",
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
    category: "home",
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
    category: "electronics",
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
    name: "Arc Sculptural Lamp",
    brand: "Form Studio",
    category: "home",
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
    category: "electronics",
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
    category: "electronics",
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
    category: "home",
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
    category: "electronics",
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
    category: "home",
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
    category: "electronics",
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

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "fashion",
    label: "Fashion",
    tagline: "Heavyweight studio silhouettes & utility layers",
    accent: "#FF542E",
    previewImage: "/products/urban-utility-hoodie.webp",
  },
  {
    id: "sneakers",
    label: "Sneakers",
    tagline: "Sculpted kinetic footwear built for motion",
    accent: "#FF542E",
    previewImage: "/products/velocity-runner.webp",
  },
  {
    id: "electronics",
    label: "Electronics",
    tagline: "Precision audio, tactile boards & mobile power",
    accent: "#38BDF8",
    previewImage: "/products/hero-orbit-v3.webp",
  },
  {
    id: "beauty",
    label: "Beauty & Fragrance",
    tagline: "Botanical chemistry in architectural glass",
    accent: "#F59E0B",
    previewImage: "/products/midnight-eau-de-parfum.webp",
  },
  {
    id: "home",
    label: "Home & Living",
    tagline: "Calm ceramics, lighting & workspace objects",
    accent: "#FB923C",
    previewImage: "/products/forma-ceramic-vase.webp",
  },
  {
    id: "food",
    label: "Food & Beverages",
    tagline: "Small-batch pantry & sparkling yuzu tonics",
    accent: "#FACC15",
    previewImage: "/products/citrus-energy-pack.webp",
  },
  {
    id: "sports",
    label: "Sports & Fitness",
    tagline: "Titanium hydration & high-output training gear",
    accent: "#4ADE80",
    previewImage: "/products/flow-sports-bottle.webp",
  },
  {
    id: "toys",
    label: "Toys & Collectibles",
    tagline: "Limited rotocast vinyl figures & desk mascots",
    accent: "#60A5FA",
    previewImage: "/products/astro-designer-figurine.webp",
  },
  {
    id: "accessories",
    label: "Accessories",
    tagline: "Bio-acetate eyewear & bi-compax horology",
    accent: "#E879F9",
    previewImage: "/products/chrono-minimal-watch.webp",
  },
  {
    id: "unusual",
    label: "Unusual Finds",
    tagline: "Kinetic brass curios & orbital artifacts",
    accent: "#FBBF24",
    previewImage: "/products/miniature-saturn-sculpture.webp",
  },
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
