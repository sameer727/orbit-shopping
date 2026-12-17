import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, Heart, Plus, ShieldCheck, Truck } from "lucide-react";
import { motion } from "motion/react";
import { CATEGORIES, PRODUCTS, getProduct } from "@/data/products";
import PriceBlock from "@/components/ui/PriceBlock";
import Button from "@/components/ui/Button";
import ProductCard from "@/components/product/ProductCard";
import VariantSheet from "@/components/product/VariantSheet";
import { useShoppingStore } from "@/store/shoppingStore";
import type { Product } from "@/types/product";
import { DURATION, EASE_EXPO } from "@/motion/tokens";

export default function ProductDetailPage() {
  const { id } = useParams();
  const product = id ? getProduct(id) : undefined;

  const addItem = useShoppingStore((s) => s.addItem);
  const wishlist = useShoppingStore((s) => s.wishlist);
  const toggleWishlist = useShoppingStore((s) => s.toggleWishlist);

  const [selectedVariant, setSelectedVariant] = useState<string | null>(
    product?.variants[0]?.id ?? null,
  );
  const [addedFlash, setAddedFlash] = useState(false);
  const [sheetProduct, setSheetProduct] = useState<Product | null>(null);

  if (!product) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center" data-testid="product-not-found">
        <p className="code-label text-accent-ink">404 // OBJECT NOT FOUND</p>
        <h1 className="mt-2 font-display text-3xl font-bold">Product unavailable</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          That object isn't in the current ORBIT exhibition.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-[4px] bg-ink px-5 py-3 font-display text-sm font-semibold text-canvas"
        >
          <ArrowLeft size={15} aria-hidden="true" /> Back to catalogue
        </Link>
      </div>
    );
  }

  const saved = wishlist.includes(product.id);
  const categoryMeta = CATEGORIES.find((c) => c.id === product.category);
  const activeVariantId =
    selectedVariant && product.variants.some((v) => v.id === selectedVariant)
      ? selectedVariant
      : product.variants[0]!.id;

  const related = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id,
  ).slice(0, 4);

  const handleAdd = () => {
    addItem(product.id, activeVariantId, 1);
    setAddedFlash(true);
    window.setTimeout(() => setAddedFlash(false), 1400);
  };

  return (
    <div className="pt-6 sm:pt-8" data-testid="product-detail-page">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-secondary transition-colors hover:text-ink"
        >
          <ArrowLeft size={15} aria-hidden="true" /> Back to marketplace
        </Link>
        <span className="code-label text-ink-muted">
          {categoryMeta?.label.toUpperCase()} // {product.sku}
        </span>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: DURATION.component, ease: EASE_EXPO }}
          className="overflow-hidden rounded-card border border-border-subtle bg-surface"
        >
          <img
            src={product.image}
            alt={product.imageAlt}
            width={1000}
            height={1000}
            className="aspect-square w-full object-cover"
          />
        </motion.div>

        <div className="rounded-card border border-border-subtle bg-surface p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <p className="code-label text-accent-ink uppercase">{product.brand}</p>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-pressed={saved}
              className={`inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-xs font-semibold transition-colors ${
                saved
                  ? "border-accent bg-accent text-canvas"
                  : "border-border-strong bg-surface-elevated text-ink hover:border-accent"
              }`}
            >
              <Heart size={13} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
              {saved ? "Saved" : "Save"}
            </button>
          </div>

          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-4">
            <PriceBlock mrp={product.mrp} price={product.price} size="lg" />
          </div>

          <p className="mt-4 text-[15px] leading-relaxed text-ink-secondary">
            {product.description}
          </p>

          <fieldset className="mt-6">
            <legend className="code-label mb-2.5 text-ink-muted uppercase">
              Select Option ({product.variants.length} available)
            </legend>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => {
                const active = activeVariantId === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariant(v.id)}
                    aria-pressed={active}
                    className={`flex items-center gap-2 rounded-[4px] border px-3.5 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "border-accent bg-accent text-canvas font-semibold"
                        : "border-border-strong bg-surface-elevated text-ink hover:border-ink"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 rounded-full border ${
                        active ? "border-canvas" : "border-white/25"
                      }`}
                      style={{ background: v.color }}
                    />
                    {v.name}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button
              variant="accent"
              size="lg"
              className="flex-1"
              onClick={handleAdd}
              data-testid="pdp-add-to-bag"
            >
              {addedFlash ? (
                <>
                  <Check size={17} aria-hidden="true" /> Added to bag
                </>
              ) : (
                <>
                  <Plus size={17} aria-hidden="true" /> Add to Bag
                </>
              )}
            </Button>
            <Link
              to="/bag"
              className="inline-flex items-center justify-center rounded-[4px] border border-border-strong bg-surface-elevated px-5 py-3.5 font-display text-sm font-semibold text-ink transition-colors hover:border-ink"
            >
              View Bag
            </Link>
          </div>

          <ul className="mt-7 space-y-2.5 border-t border-border-subtle pt-5 text-[13px] text-ink-secondary">
            <li className="flex items-center gap-2.5">
              <Truck size={15} className="text-accent-ink" aria-hidden="true" />
              Free express delivery on orders above ₹999 (otherwise ₹49).
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck size={15} className="text-success-ink" aria-hidden="true" />
              Demo marketplace listing — live pricing, coupons and tracking included.
            </li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14" aria-label="More in this department">
          <h2 className="font-display text-2xl font-bold tracking-tight">
            More in {categoryMeta?.label}
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {related.map((p, idx) => (
              <li key={p.id}>
                <ProductCard product={p} index={idx} onAdd={setSheetProduct} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <VariantSheet
        product={sheetProduct}
        open={sheetProduct !== null}
        onClose={() => setSheetProduct(null)}
      />
    </div>
  );
}
