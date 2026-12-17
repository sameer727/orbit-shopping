import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart } from "lucide-react";
import { getProduct } from "@/data/products";
import { useShoppingStore } from "@/store/shoppingStore";
import ProductCard from "@/components/product/ProductCard";
import VariantSheet from "@/components/product/VariantSheet";
import type { Product } from "@/types/product";

export default function WishlistPage() {
  const wishlist = useShoppingStore((s) => s.wishlist);
  const [sheetProduct, setSheetProduct] = useState<Product | null>(null);

  const savedProducts = wishlist.flatMap((id) => {
    const p = getProduct(id);
    return p ? [p] : [];
  });

  return (
    <div className="pt-6 sm:pt-8" data-testid="wishlist-page">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border-subtle pb-4">
        <div>
          <p className="code-label text-accent-ink">SAVED OBJECTS</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Wishlist
          </h1>
        </div>
        <p className="code-label rounded-[3px] border border-border-subtle bg-surface px-2.5 py-1 text-ink-secondary">
          {savedProducts.length} {savedProducts.length === 1 ? "item" : "items"}
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <div className="mx-auto mt-10 flex max-w-lg flex-col items-center gap-4 rounded-card border border-dashed border-border-strong px-6 py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-border-strong bg-surface">
            <Heart size={26} className="text-accent-ink" aria-hidden="true" />
          </span>
          <h2 className="font-display text-2xl font-bold">Nothing saved yet</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Tap the heart icon on any sneaker, fragrance, timepiece or desk instrument to keep
            it here for later.
          </p>
          <Link
            to="/"
            className="mt-1 inline-flex items-center gap-2 rounded-[4px] bg-accent px-5 py-3 font-display text-sm font-bold text-canvas"
          >
            Explore marketplace <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {savedProducts.map((p, idx) => (
            <li key={p.id}>
              <ProductCard product={p} index={idx} onAdd={setSheetProduct} />
            </li>
          ))}
        </ul>
      )}

      <VariantSheet
        product={sheetProduct}
        open={sheetProduct !== null}
        onClose={() => setSheetProduct(null)}
      />
    </div>
  );
}
