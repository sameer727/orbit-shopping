import { useState } from "react";
import { Plus } from "lucide-react";
import type { Product } from "@/types/product";
import PriceBlock from "@/components/ui/PriceBlock";

interface Props {
  product: Product;
  index: number;
  onAdd: (product: Product) => void;
}

export default function ProductCard({ product, index, onAdd }: Props) {
  const [imgError, setImgError] = useState(false);
  return (
    <article
      className="group relative flex flex-col border-2 border-ink bg-card transition-shadow hover:shadow-hard"
      data-testid="product-card"
    >
      <div className="relative overflow-hidden border-b-2 border-ink bg-sand">
        {imgError ? (
          <div className="flex aspect-4/5 items-center justify-center">
            <span className="mono-label text-ink-soft">Image unavailable</span>
          </div>
        ) : (
          <img
            src={product.image}
            alt={product.imageAlt}
            width={800}
            height={1000}
            loading="lazy"
            className="aspect-4/5 w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            onError={() => setImgError(true)}
          />
        )}
        <span className="mono-label absolute left-3 top-3 bg-cream px-1.5 py-0.5 font-bold">
          P/{String(index + 1).padStart(2, "0")}
        </span>
        <span className="mono-label absolute right-3 top-3 hidden bg-ink px-1.5 py-0.5 text-cream sm:block">
          {product.sku}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="mono-label text-ink-soft">{product.brand}</p>
        <h3 className="font-display text-base font-bold leading-snug tracking-tight">
          {product.name}
        </h3>
        <p className="line-clamp-2 text-sm text-ink-soft">{product.description}</p>
        <div className="mt-auto pt-2">
          <PriceBlock mrp={product.mrp} price={product.price} />
        </div>
        <button
          type="button"
          onClick={() => onAdd(product)}
          className="mt-3 inline-flex items-center justify-center gap-1.5 border-2 border-ink bg-orange px-3 py-2 font-display text-sm font-bold tracking-tight shadow-hard-sm transition-all hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          aria-label={`Add ${product.name} to bag — choose a colour first`}
        >
          <Plus size={16} aria-hidden="true" /> Add to Bag
        </button>
      </div>
    </article>
  );
}
