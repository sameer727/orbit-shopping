import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import type { Product } from "@/types/product";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import PriceBlock from "@/components/ui/PriceBlock";
import { useShoppingStore } from "@/store/shoppingStore";

interface Props {
  product: Product | null;
  open: boolean;
  onClose: () => void;
}

/** Focused variant selection before an item can enter the bag. */
export default function VariantSheet({ product, open, onClose }: Props) {
  const addItem = useShoppingStore((s) => s.addItem);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (open) {
      setSelected(null);
      setError(false);
      setJustAdded(false);
    }
  }, [open, product?.id]);

  if (!product) return null;

  const handleAdd = () => {
    if (!selected) {
      setError(true);
      return;
    }
    addItem(product.id, selected);
    setJustAdded(true);
    // brief confirmation, then close so the shopper stays in context
    window.setTimeout(onClose, 700);
  };

  const optionLabel =
    product.category === "sneakers"
      ? "UK Size & Colourway"
      : product.category === "fashion"
        ? "Size & Finish"
        : product.category === "beauty"
          ? "Volume & Scent"
          : product.category === "food"
            ? "Pack & Flavour"
            : product.category === "toys" || product.category === "unusual"
              ? "Edition & Finish"
              : "Colour & Option";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Select ${optionLabel.toLowerCase()}`}
      description={product.name}
      testId="variant-sheet"
    >
      <div className="flex gap-4">
        <img
          src={product.image}
          alt={product.imageAlt}
          width={160}
          height={160}
          className="h-24 w-24 shrink-0 rounded-[4px] border border-border-subtle bg-surface-muted object-cover"
        />
        <div className="min-w-0 pt-1">
          <PriceBlock mrp={product.mrp} price={product.price} />
          <p className="mt-1.5 text-[13px] leading-snug text-ink-secondary">
            {product.description}
          </p>
        </div>
      </div>

      <fieldset className="mt-5" aria-describedby={error ? "variant-error" : undefined}>
        <legend className="code-label mb-2 font-medium text-ink-secondary uppercase">
          {optionLabel}
        </legend>
        <div className="flex flex-wrap gap-2">
          {product.variants.map((v) => {
            const active = selected === v.id;
            return (
              <button
                key={v.id}
                type="button"
                disabled={!v.inStock}
                onClick={() => {
                  setSelected(v.id);
                  setError(false);
                }}
                aria-pressed={active}
                data-testid={`variant-${v.id}`}
                className={`flex items-center gap-2 rounded-[4px] border px-3.5 py-2 text-sm font-medium transition-all duration-150 ${
                  active
                    ? "border-accent bg-accent text-canvas font-semibold"
                    : "border-border-strong bg-surface-elevated text-ink hover:border-ink"
                } ${!v.inStock ? "cursor-not-allowed opacity-40" : ""}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-4 w-4 rounded-full border ${
                    active ? "border-canvas ring-2 ring-canvas/40" : "border-white/25"
                  }`}
                  style={{ background: v.color }}
                />
                {v.name}
                {active && <Check size={14} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </fieldset>
      {error && (
        <p
          id="variant-error"
          role="alert"
          className="mt-2.5 text-sm font-medium text-error-ink"
        >
          Choose a colour or option before adding to bag.
        </p>
      )}

      <div className="mt-6 flex items-center justify-end gap-3">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="accent" onClick={handleAdd} data-testid="variant-add">
          {justAdded ? (
            <>
              <Check size={16} aria-hidden="true" /> Added to bag
            </>
          ) : (
            "Add to bag"
          )}
        </Button>
      </div>
      <p aria-live="polite" className="sr-only">
        {justAdded ? `${product.name} added to bag` : ""}
      </p>
    </Modal>
  );
}
