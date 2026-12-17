import { useState } from "react";
import { Plus } from "lucide-react";
import type { Product } from "@/types/product";
import PriceBlock from "@/components/ui/PriceBlock";

interface Props {
  product: Product;
  onAdd: (product: Product) => void;
}

export default function ProductCard({ product, onAdd }: Props) {
  const [imgError, setImgError] = useState(false);
  const primary = product.variants[0];

  return (
    <article
      className="group relative flex flex-col rounded-card bg-surface shadow-card transition-shadow duration-200 hover:shadow-pop"
      data-testid="product-card"
    >
      <div className="relative overflow-hidden rounded-t-card bg-surface-muted">
        {imgError ? (
          <div className="flex aspect-square items-center justify-center">
            <span className="text-sm text-ink-muted">Image unavailable</span>
          </div>
        ) : (
          <img
            src={product.image}
            alt={product.imageAlt}
            width={800}
            height={800}
            loading="lazy"
            className="aspect-square w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
            onError={() => setImgError(true)}
          />
        )}
        {primary && (
          <span
            aria-hidden="true"
            className="absolute right-3 bottom-3 flex gap-1 rounded-full bg-surface/90 px-2 py-1 shadow-sm backdrop-blur-sm"
          >
            {product.variants.slice(0, 4).map((v) => (
              <span
                key={v.id}
                className="h-3 w-3 rounded-full border border-ink/10"
                style={{ background: v.color }}
              />
            ))}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-[12px] font-medium tracking-wide text-ink-muted uppercase">
          {product.brand}
        </p>
        <h3 className="text-[15px] leading-snug font-semibold text-ink">{product.name}</h3>
        <div className="mt-auto pt-2">
          <PriceBlock mrp={product.mrp} price={product.price} />
        </div>
        <button
          type="button"
          onClick={() => onAdd(product)}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-[10px] bg-ink px-3 py-2.5 text-sm font-medium text-white transition-all duration-150 hover:bg-night active:scale-[0.98]"
          aria-label={`Add to Bag — ${product.name} (choose a colour)`}
        >
          <Plus size={15} strokeWidth={2.4} aria-hidden="true" /> Add to Bag
        </button>
      </div>
    </article>
  );
}
