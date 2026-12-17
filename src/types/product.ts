export interface ProductVariant {
  id: string;
  name: string;
  /** hex used for swatches */
  color: string;
  /** optional category-specific attribute e.g. "UK 8", "50 ml", "Size M", "4-Pack" */
  spec?: string;
  inStock: boolean;
}

export type Category =
  | "fashion"
  | "sneakers"
  | "electronics"
  | "beauty"
  | "home"
  | "food"
  | "sports"
  | "toys"
  | "accessories"
  | "unusual";

export interface CategoryMeta {
  id: Category;
  label: string;
  tagline: string;
  accent: string;
  previewImage: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  description: string;
  /** path under /products */
  image: string;
  imageAlt: string;
  /** MRP in paise */
  mrp: number;
  /** selling price in paise */
  price: number;
  variants: ProductVariant[];
  /** short mono identifier shown on cards, e.g. "OL-K75" */
  sku: string;
  /** optional highlight flag for asymmetric editorial placement */
  featured?: boolean;
}
