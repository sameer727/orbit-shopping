import { Link, useLocation } from "react-router-dom";
import { Heart, ShoppingBag, Truck, User } from "lucide-react";
import { motion } from "motion/react";
import { bagCount, useShoppingStore } from "@/store/shoppingStore";
import { SPRING_CRISP } from "@/motion/tokens";

const NAV_LINKS = [
  { to: "/", label: "Shop" },
  { to: "/coupons", label: "Coupons" },
  { to: "/track", label: "Track" },
  { to: "/orders", label: "Orders" },
];

export default function Header() {
  const items = useShoppingStore((s) => s.items);
  const wishlistCount = useShoppingStore((s) => s.wishlist.length);
  const count = bagCount(items);
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-canvas/90 backdrop-blur-md">
      <div className="hidden border-b border-border-subtle/70 bg-surface py-1.5 text-center sm:block">
        <p className="code-label text-ink-secondary">
          ORBIT MARKETPLACE · DISCOVER BEYOND ORDINARY · FREE DELIVERY ABOVE ₹999
        </p>
      </div>
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6 lg:gap-8">
          <Link
            to="/"
            className="group inline-flex items-center gap-2 font-display text-[1.35rem] font-bold tracking-[-0.04em] text-ink"
          >
            <svg width="20" height="20" viewBox="0 0 64 64" aria-hidden="true">
              <circle cx="32" cy="32" r="9" fill="#B8FF3D" />
              <ellipse
                cx="32"
                cy="32"
                rx="26"
                ry="10"
                fill="none"
                stroke="#F5F2EB"
                strokeWidth="4"
                transform="rotate(-24 32 32)"
                className="transition-transform duration-500 group-hover:rotate-12"
                style={{ transformOrigin: "32px 32px" }}
              />
            </svg>
            <span>ORBIT</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-5 text-sm md:flex">
            {NAV_LINKS.map((link) => {
              const active = link.to === "/" ? pathname === "/" : pathname.startsWith(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`relative py-1 font-medium transition-colors ${
                    active ? "text-ink" : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-bar"
                      transition={SPRING_CRISP}
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[var(--color-lime)]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/wishlist"
            className="relative flex items-center gap-1.5 rounded-[4px] border border-border-subtle bg-surface px-2.5 py-1.5 text-sm text-ink transition-colors hover:border-border-strong hover:bg-surface-elevated"
          >
            <Heart
              size={16}
              className={wishlistCount > 0 ? "text-accent-ink" : "text-ink-secondary"}
              fill={wishlistCount > 0 ? "currentColor" : "none"}
              aria-hidden="true"
            />
            <span className="sr-only text-xs font-medium lg:not-sr-only">Saved</span>
            {wishlistCount > 0 && (
              <span className="code-label rounded-[3px] bg-surface-muted px-1 text-[11px] font-bold text-ink">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/profile"
            className="flex items-center gap-1.5 rounded-[4px] border border-border-subtle bg-surface px-2.5 py-1.5 text-sm text-ink transition-colors hover:border-border-strong hover:bg-surface-elevated"
          >
            <User size={16} className="text-ink-secondary" aria-hidden="true" />
            <span className="sr-only text-xs font-medium lg:not-sr-only">Profile</span>
          </Link>

          <Link
            to="/bag"
            className="group relative flex items-center gap-2.5 rounded-[4px] border border-border-subtle bg-surface px-3 py-1.5 text-sm text-ink transition-colors hover:border-border-strong hover:bg-surface-elevated"
          >
            <span className="hidden font-medium sm:inline">Bag</span>
            <span className="relative flex items-center justify-center">
              <motion.span
                key={`bag-icon-${count}`}
                initial={{ scale: 0.85, rotate: -8 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={SPRING_CRISP}
                className="inline-flex"
              >
                <ShoppingBag size={18} strokeWidth={1.9} aria-hidden="true" />
              </motion.span>
              <motion.span
                key={`bag-count-${count}`}
                initial={{ scale: 1.35 }}
                animate={{ scale: 1 }}
                transition={SPRING_CRISP}
                className={`code-label -top-2 -right-2.5 ml-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-[3px] px-1 font-bold ${
                  count > 0 ? "bg-accent text-canvas" : "bg-surface-muted text-ink-secondary"
                }`}
                data-testid="bag-count"
              >
                {count}
              </motion.span>
            </span>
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
      </div>

      {/* Compact mobile sub-navigation strip so Track, Orders, Coupons remain 1-tap away */}
      <nav
        aria-label="Mobile quick links"
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-border-subtle/70 px-4 py-1.5 md:hidden"
      >
        {NAV_LINKS.map((link) => {
          const active = link.to === "/" ? pathname === "/" : pathname.startsWith(link.to);
          return (
            <Link
              key={link.to}
              to={link.to}
              className={`inline-flex shrink-0 items-center gap-1 rounded-[3px] px-2.5 py-1 text-xs font-semibold transition-colors ${
                active
                  ? "bg-[var(--color-lime)] text-canvas"
                  : "bg-surface text-ink-secondary hover:text-ink"
              }`}
            >
              {link.to === "/track" && <Truck size={11} aria-hidden="true" />}
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
