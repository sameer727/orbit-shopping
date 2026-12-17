export interface ProductVariant {
  id: string;
  name: string;
  /** hex used for swatches */
  color: string;
  inStock: boolean;
}

export type Category = "keyboards" | "audio" | "desk" | "power" | "cables";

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
}
