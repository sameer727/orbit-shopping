import { useState } from "react";
import { Plus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { Product } from "@/types/product";
import PriceBlock from "@/components/ui/PriceBlock";
import { DURATION, EASE_EXPO } from "@/motion/tokens";

interface Props {
  product: Product;
  index?: number;
  featured?: boolean;
  onAdd: (product: Product) => void;
}

export default function ProductCard({ product, index = 0, featured = false, onAdd }: Props) {
  const [imgError, setImgError] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const reduceMotion = useReducedMotion();
  const primary = product.variants[0];

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduceMotion || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 4, ry: px * 4 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <motion.article
      layout
      transition={{ duration: DURATION.component, ease: EASE_EXPO }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      style={
        reduceMotion
          ? undefined
          : {
              transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: "transform 180ms ease-out",
            }
      }
      className={`group relative flex flex-col rounded-card border border-border-subtle bg-surface shadow-card transition-colors duration-200 hover:border-border-strong hover:shadow-pop ${
        featured ? "sm:col-span-2 lg:col-span-2" : ""
      }`}
      data-testid="product-card"
    >
      <div
        className={`relative overflow-hidden rounded-t-card bg-surface-muted ${
          featured ? "aspect-[16/10] sm:aspect-[16/9]" : "aspect-square"
        }`}
      >
        {imgError ? (
          <div className="flex h-full w-full items-center justify-center">
            <span className="text-sm text-ink-muted">Image unavailable</span>
          </div>
        ) : (
          <img
            src={product.image}
            alt={product.imageAlt}
            width={800}
            height={800}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
            onError={() => setImgError(true)}
          />
        )}

        {/* Top-left object index tag */}
        <span
          aria-hidden="true"
          className="code-label absolute top-3 left-3 rounded-[3px] border border-white/10 bg-night/80 px-2 py-0.5 text-ink-secondary backdrop-blur-sm"
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        {/* Bottom-right variant palette strip */}
        {primary && (
          <span
            aria-hidden="true"
            className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-[3px] border border-white/10 bg-night/85 px-2 py-1 backdrop-blur-sm"
          >
            {product.variants.slice(0, 4).map((v) => (
              <span
                key={v.id}
                className="h-2.5 w-2.5 rounded-full border border-white/25"
                style={{ background: v.color }}
              />
            ))}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="code-label text-ink-muted uppercase">{product.brand}</p>
          <span className="code-label text-ink-muted uppercase">{product.category}</span>
        </div>
        <h3 className="font-display text-[17px] leading-snug font-bold tracking-tight text-ink">
          {product.name}
        </h3>
        {featured && (
          <p className="mt-0.5 line-clamp-2 text-sm text-ink-secondary">
            {product.description}
          </p>
        )}
        <div className="mt-auto pt-2">
          <PriceBlock mrp={product.mrp} price={product.price} />
        </div>
        <button
          type="button"
          onClick={() => onAdd(product)}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-[4px] border border-border-strong bg-surface-elevated px-3 py-2.5 font-display text-sm font-semibold text-ink transition-all duration-150 hover:border-accent hover:bg-accent hover:text-canvas active:scale-[0.98]"
          aria-label={`Add to Bag — ${product.name} (choose a colour)`}
        >
          <Plus size={15} strokeWidth={2.4} aria-hidden="true" /> Add to Bag
        </button>
      </div>
    </motion.article>
  );
}
