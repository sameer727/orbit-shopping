import { useState, type ReactNode } from "react";
import { Link, useInRouterContext } from "react-router-dom";
import { Heart, Plus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { CATEGORIES } from "@/data/products";
import type { Product } from "@/types/product";
import PriceBlock from "@/components/ui/PriceBlock";
import { useShoppingStore } from "@/store/shoppingStore";
import { DURATION, EASE_EXPO, SPRING_CRISP } from "@/motion/tokens";

interface Props {
  product: Product;
  index?: number;
  featured?: boolean;
  onAdd: (product: Product) => void;
}

const SUPPORTS_IO = typeof IntersectionObserver !== "undefined";

function MaybeLink({
  to,
  className,
  "aria-label": ariaLabel,
  children,
}: {
  to: string;
  className?: string;
  "aria-label"?: string;
  children: ReactNode;
}) {
  const inRouter = useInRouterContext();
  return inRouter ? (
    <Link to={to} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  ) : (
    <a href={to} className={className} aria-label={ariaLabel}>
      {children}
    </a>
  );
}

export default function ProductCard({ product, index = 0, featured = false, onAdd }: Props) {
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useReducedMotion();
  const wishlist = useShoppingStore((s) => s.wishlist);
  const toggleWishlist = useShoppingStore((s) => s.toggleWishlist);
  const saved = wishlist.includes(product.id);

  const primary = product.variants[0];
  const categoryMeta = CATEGORIES.find((c) => c.id === product.category);
  const accent = categoryMeta?.accent ?? "#FF542E";
  const animateReveal = SUPPORTS_IO && !reduceMotion;

  return (
    <motion.article
      layout
      initial={animateReveal ? { opacity: 0, y: 22, rotate: 0.6 } : false}
      whileInView={animateReveal ? { opacity: 1, y: 0, rotate: 0 } : undefined}
      viewport={animateReveal ? { once: true, amount: 0.08 } : undefined}
      transition={{
        duration: DURATION.component,
        ease: EASE_EXPO,
        delay: animateReveal ? Math.min((index % 4) * 0.045, 0.18) : 0,
      }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className={`group relative flex flex-col rounded-[10px] border-2 border-border-strong bg-surface transition-shadow duration-200 ${
        hovered ? "poster-shadow-lime" : ""
      } ${featured ? "sm:col-span-2 lg:col-span-2" : ""}`}
      data-testid="product-card"
    >
      {/* Sticker index badge — rotated poster chip */}
      <span
        aria-hidden="true"
        className="code-label pointer-events-none absolute -top-2.5 -left-2 z-30 -rotate-6 rounded-[4px] border-2 border-poster-ink bg-poster-yellow px-2 py-0.5 text-[11px] font-bold text-poster-ink shadow-[3px_3px_0_0_var(--color-poster-ink)]"
      >
        {String(index + 1).padStart(2, "0")} · {product.sku}
      </span>

      <div
        className={`relative overflow-hidden rounded-t-[8px] border-b-2 border-border-strong ${
          featured ? "aspect-[16/10] sm:aspect-[16/9]" : "aspect-square"
        }`}
        style={{ backgroundColor: `${accent}1c` }}
      >
        <MaybeLink
          to={`/product/${product.id}`}
          className="block h-full w-full focus-visible:outline-accent"
          aria-label={`View ${product.name} details`}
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
              className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-[-2deg] group-hover:scale-[1.08]"
              onError={() => setImgError(true)}
            />
          )}
        </MaybeLink>

        {/* Top-right wishlist toggle — sticker button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-pressed={saved}
          aria-label={
            saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
          }
          data-testid={`wishlist-${product.id}`}
          className={`absolute top-3 right-3 z-20 flex h-9 w-9 rotate-3 items-center justify-center rounded-full border-2 transition-all duration-150 hover:rotate-0 hover:scale-110 active:scale-95 ${
            saved
              ? "border-poster-ink bg-poster-pink text-poster-ink shadow-[3px_3px_0_0_var(--color-poster-ink)]"
              : "border-poster-ink bg-white text-poster-ink shadow-[3px_3px_0_0_var(--color-poster-ink)]"
          }`}
        >
          <Heart size={15} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
        </button>

        {/* Bottom-right variant palette — sticker strip */}
        {primary && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 bottom-3 flex -rotate-2 items-center gap-1.5 rounded-[4px] border-2 border-poster-ink bg-poster px-2 py-1 shadow-[3px_3px_0_0_var(--color-poster-ink)]"
          >
            {product.variants.slice(0, 4).map((v) => (
              <span
                key={v.id}
                className="h-2.5 w-2.5 rounded-full border border-poster-ink/40 transition-transform duration-200 group-hover:scale-125"
                style={{ background: v.color }}
              />
            ))}
            {primary.spec && (
              <span className="code-label ml-0.5 text-[10px] text-poster-ink">
                {product.variants.length} opts
              </span>
            )}
          </span>
        )}
      </div>

      <div className="relative z-10 flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <p className="code-label min-w-0 truncate text-ink-muted uppercase">
            {product.brand}
          </p>
          <span
            className="code-label flex max-w-full min-w-0 items-center gap-1.5 rounded-full border border-border-subtle px-2 py-0.5 text-[10px] whitespace-nowrap uppercase"
            style={{ color: accent }}
          >
            <span
              className="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: accent }}
              aria-hidden="true"
            />
            <span className="min-w-0 truncate">{categoryMeta?.label ?? product.category}</span>
          </span>
        </div>
        <h3 className="font-display text-[17px] leading-snug font-bold tracking-tight text-ink">
          <MaybeLink
            to={`/product/${product.id}`}
            className="transition-colors hover:text-accent-ink"
          >
            {product.name}
          </MaybeLink>
        </h3>
        {featured && (
          <p className="mt-0.5 line-clamp-2 text-sm text-ink-secondary">
            {product.description}
          </p>
        )}
        <div className="mt-auto pt-2">
          <PriceBlock mrp={product.mrp} price={product.price} />
        </div>
        <motion.button
          type="button"
          whileTap={reduceMotion ? undefined : { scale: 0.96 }}
          transition={SPRING_CRISP}
          onClick={() => onAdd(product)}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-[5px] border-2 border-poster-ink bg-poster-lime px-3 py-2.5 font-display text-sm font-bold text-poster-ink shadow-[3px_3px_0_0_var(--color-poster-ink)] transition-all duration-150 hover:bg-poster-yellow hover:shadow-[5px_5px_0_0_var(--color-poster-ink)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_0_var(--color-poster-ink)]"
          aria-label={`Add to Bag — ${product.name} (choose a colour)`}
        >
          <Plus
            size={15}
            strokeWidth={2.8}
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:rotate-90"
          />
          Add to Bag
        </motion.button>
      </div>
    </motion.article>
  );
}
