import { useState } from "react";
import { Trash2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { CATEGORIES } from "@/data/products";
import type { Product, ProductVariant } from "@/types/product";
import QuantityStepper from "@/components/ui/QuantityStepper";
import Modal from "@/components/ui/Modal";
import { useShoppingStore } from "@/store/shoppingStore";
import { formatINR } from "@/domain/money";
import { DURATION, EASE_EXPO } from "@/motion/tokens";

interface Props {
  productId: string;
  variantId: string;
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

export default function BagLine({ productId, variantId, product, variant, quantity }: Props) {
  const setQuantity = useShoppingStore((s) => s.setQuantity);
  const removeItem = useShoppingStore((s) => s.removeItem);
  const changeVariant = useShoppingStore((s) => s.changeVariant);
  const [swapOpen, setSwapOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const categoryLabel =
    CATEGORIES.find((c) => c.id === product.category)?.label ?? product.category;

  return (
    <motion.li
      layout
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, x: -16 }}
      transition={{ duration: DURATION.component, ease: EASE_EXPO }}
      className="flex gap-4 py-5 first:pt-0"
      data-testid="bag-line"
    >
      <img
        src={product.image}
        alt={product.imageAlt}
        width={160}
        height={160}
        loading="lazy"
        className="h-24 w-24 shrink-0 rounded-[4px] border border-border-subtle bg-surface-muted object-cover sm:h-28 sm:w-28"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="code-label text-ink-muted uppercase">
              {product.brand} · {categoryLabel}
            </p>
            <h3 className="mt-0.5 font-display text-[16px] leading-snug font-bold">
              {product.name}
            </h3>
            <p className="mt-0.5 text-[13px] text-ink-secondary">
              Option: <span className="font-medium text-ink">{variant.name}</span>
            </p>
          </div>
          <p className="shrink-0 text-right">
            <span className="tabular font-semibold">{formatINR(product.price * quantity)}</span>
            {quantity > 1 && (
              <span className="tabular block text-[12px] text-ink-muted">
                {formatINR(product.price)} each
              </span>
            )}
          </p>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
          <QuantityStepper
            quantity={quantity}
            label={`${product.name} (${variant.name})`}
            compact
            onChange={(q) => setQuantity(productId, variantId, q)}
          />
          <button
            onClick={() => setSwapOpen(true)}
            className="text-[13px] font-medium text-ink-secondary underline-offset-2 transition-colors hover:text-ink hover:underline"
            data-testid={`change-variant-${productId}-${variantId}`}
          >
            Change option
          </button>
          <button
            onClick={() => removeItem(productId, variantId)}
            className="ml-auto flex items-center gap-1 text-[13px] font-medium text-ink-muted transition-colors hover:text-error-ink"
            aria-label={`Remove ${product.name} (${variant.name}) from bag`}
            data-testid={`remove-${productId}-${variantId}`}
          >
            <Trash2 size={13} aria-hidden="true" /> Remove
          </button>
        </div>
      </div>

      <Modal
        open={swapOpen}
        onClose={() => setSwapOpen(false)}
        title="Change option"
        description={`${product.name} — this replaces the ${variant.name} line`}
      >
        <div className="flex flex-wrap gap-2">
          {product.variants.map((v) => {
            const same = v.id === variantId;
            return (
              <button
                key={v.id}
                disabled={same}
                onClick={() => {
                  changeVariant(productId, variantId, v.id);
                  setSwapOpen(false);
                }}
                aria-pressed={same}
                className={`flex items-center gap-2 rounded-[4px] border px-3.5 py-2 text-sm font-medium transition-colors ${
                  same
                    ? "cursor-not-allowed border-border-subtle bg-surface-muted text-ink-muted"
                    : "border-border-strong bg-surface-elevated hover:border-accent"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-4 w-4 rounded-full border border-white/25"
                  style={{ background: v.color }}
                />
                {v.name}
                {same && <span className="text-[11px] font-medium">current</span>}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-ink-secondary">
          If the chosen option is already in your bag, quantities merge (up to 10).
        </p>
      </Modal>
    </motion.li>
  );
}
