import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { bagCount, useShoppingStore } from "@/store/shoppingStore";

export default function Header() {
  const items = useShoppingStore((s) => s.items);
  const count = bagCount(items);

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-canvas/85 backdrop-blur-md">
      <p className="announcement hidden text-center text-[12.5px] leading-relaxed text-ink-secondary py-1.5 sm:block">
        Free delivery on orders over ₹999
      </p>
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-8">
          <Link to="/" className="font-display text-[1.35rem] font-bold tracking-tight">
            ORBIT
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-6 text-sm sm:flex">
            <Link to="/" className="text-ink hover:text-accent-ink transition-colors">
              Shop
            </Link>
            <Link
              to="/coupons"
              className="text-ink-secondary hover:text-ink transition-colors"
            >
              Coupons
            </Link>
          </nav>
        </div>

        <Link
          to="/bag"
          className="flex items-center gap-2 rounded-full py-2 pr-1.5 pl-3 text-sm text-ink transition-colors hover:bg-surface-muted"
          aria-label={undefined}
        >
          <span className="hidden sm:inline">Bag</span>
          <span className="relative">
            <ShoppingBag size={19} strokeWidth={1.9} aria-hidden="true" />
            <span
              className={`code-label absolute -top-1.5 -right-2 flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 font-semibold ${
                count > 0 ? "bg-accent-deep text-white" : "bg-surface-muted text-ink-secondary"
              }`}
              data-testid="bag-count"
            >
              {count}
            </span>
          </span>
          {/* live region announces bag changes to screen readers */}
          <span className="sr-only">
            {count === 0
              ? "items — bag is empty, view shopping bag"
              : `items in bag — view shopping bag`}
          </span>
          <span aria-live="polite" className="sr-only">
            {count === 0 ? "Bag is empty" : `Bag updated, ${count} in bag`}
          </span>
        </Link>
      </div>
    </header>
  );
}
