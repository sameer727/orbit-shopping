import { describe, expect, it } from "vitest";
import { CATEGORIES, PRODUCTS, discountPercent } from "@/data/products";

describe("Multi-category marketplace catalogue", () => {
  it("covers all 10 required marketplace departments", () => {
    expect(CATEGORIES.map((c) => c.id)).toEqual([
      "fashion",
      "sneakers",
      "electronics",
      "beauty",
      "home",
      "food",
      "sports",
      "toys",
      "accessories",
      "unusual",
    ]);
    for (const cat of CATEGORIES) {
      const count = PRODUCTS.filter((p) => p.category === cat.id).length;
      expect(count, `Expected at least 1 product in ${cat.id}`).toBeGreaterThanOrEqual(1);
    }
  });

  it("assigns unique IDs, unique images, valid variants, and derived discounts", () => {
    const ids = new Set(PRODUCTS.map((p) => p.id));
    const images = new Set(PRODUCTS.map((p) => p.image));
    expect(ids.size).toBe(PRODUCTS.length);
    expect(images.size).toBe(PRODUCTS.length);

    for (const product of PRODUCTS) {
      expect(product.mrp).toBeGreaterThanOrEqual(product.price);
      expect(product.variants.length).toBeGreaterThanOrEqual(2);
      expect(discountPercent(product.mrp, product.price)).toBeGreaterThanOrEqual(0);
    }
  });
});
