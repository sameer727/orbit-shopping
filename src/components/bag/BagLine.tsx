import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { Product, ProductVariant } from "@/types/product";
import QuantityStepper from "@/components/ui/QuantityStepper";
import Modal from "@/components/ui/Modal";
import { useShoppingStore } from "@/store/shoppingStore";
import { formatINR } from "@/domain/money";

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
  const [justRemoved, setJustRemoved] = useState(false);

  return (
    <li
      className="flex gap-4 border-b border-ink/15 py-4 last:border-b-0"
      data-testid="bag-line"
      aria-live={justRemoved ? "polite" : undefined}
    >
      <img
        src={product.image}
        alt={product.imageAlt}
        width={160}
        height={200}
        loading="lazy"
        className="h-24 w-20 shrink-0 border-2 border-ink object-cover"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="mono-label text-ink-soft">{product.brand}</p>
            <h3 className="truncate font-display text-sm font-bold tracking-tight sm:text-base">
              {product.name}
            </h3>
            <p className="mt-0.5 text-sm text-ink-soft">
              Colour: <span className="font-medium text-ink">{variant.name}</span>
            </p>
          </div>
          <p className="shrink-0 text-right">
            <span className="font-display font-bold">
              {formatINR(product.price * quantity)}
            </span>
            {quantity > 1 && (
              <span className="mono-label block text-ink-soft">
                {formatINR(product.price)} each
              </span>
            )}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <QuantityStepper
            quantity={quantity}
            label={`${product.name} (${variant.name})`}
            compact
            onChange={(q) => setQuantity(productId, variantId, q)}
          />
          <button
            onClick={() => setSwapOpen(true)}
            className="mono-label border-2 border-ink bg-card px-2.5 py-1.5 hover:bg-sand"
            data-testid={`change-variant-${productId}-${variantId}`}
          >
            Change colour
          </button>
          <button
            onClick={() => {
              setJustRemoved(true);
              removeItem(productId, variantId);
            }}
            className="mono-label flex items-center gap-1 border-2 border-error/50 px-2.5 py-1.5 text-error-ink hover:bg-error/10"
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
        title="Change colour"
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
                className={`flex items-center gap-2 border-2 px-3 py-2 text-sm font-medium transition-colors ${
                  same
                    ? "cursor-not-allowed border-ink/25 opacity-40"
                    : "border-ink hover:bg-sand"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-4 w-4 border border-ink/40"
                  style={{ background: v.color }}
                />
                {v.name}
                {same && <span className="mono-label">current</span>}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-ink-soft">
          If the chosen colour is already in your bag, quantities merge (up to 10).
        </p>
      </Modal>
    </li>
  );
}
