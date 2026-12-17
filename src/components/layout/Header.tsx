import { Link, useLocation } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { bagCount, useShoppingStore } from "@/store/shoppingStore";

export default function Header() {
  const items = useShoppingStore((s) => s.items);
  const location = useLocation();
  const count = bagCount(items);

  const navLink = (to: string, label: string) => {
    const active = location.pathname === to;
    return (
      <Link
        to={to}
        aria-current={active ? "page" : undefined}
        className={`mono-label border-b-2 pb-1 transition-colors ${
          active ? "border-orange text-ink" : "border-transparent text-ink-soft hover:text-ink"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="border-b-2 border-ink bg-cream">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link to="/" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          ORBIT<span className="align-super text-[0.55em] font-medium">®</span>
        </Link>

        <div className="flex items-center gap-5 sm:gap-8">
          <nav aria-label="Primary" className="hidden items-center gap-6 sm:flex">
            {navLink("/", "Shop")}
            {navLink("/coupons", "Coupons")}
          </nav>

          <Link
            to="/bag"
            className="relative flex items-center gap-2 border-2 border-ink bg-card px-3 py-2 shadow-hard-sm transition-transform active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`}
          >
            <ShoppingBag size={20} strokeWidth={2.4} aria-hidden="true" />
            <span
              className="min-w-6 text-center font-mono text-sm font-bold"
              data-testid="bag-count"
            >
              {count}
            </span>
            {/* live region announces bag changes to screen readers */}
            <span aria-live="polite" className="sr-only">
              {count === 0
                ? "Bag is empty"
                : `Bag updated, ${count} ${count === 1 ? "item" : "items"} in bag`}
            </span>
          </Link>
        </div>
      </div>
      <div className="border-t border-ink/15">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-1.5 sm:px-6">
          <p className="mono-label text-ink-soft">Gear for your everyday universe</p>
          <p className="mono-label hidden text-ink-soft sm:block">Free delivery over ₹999</p>
        </div>
      </div>
    </header>
  );
}
