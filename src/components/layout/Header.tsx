import { Link, useLocation } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import { bagCount, useShoppingStore } from "@/store/shoppingStore";
import { SPRING_CRISP } from "@/motion/tokens";

export default function Header() {
  const items = useShoppingStore((s) => s.items);
  const count = bagCount(items);
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-canvas/90 backdrop-blur-md">
      <div className="hidden border-b border-border-subtle/70 bg-surface py-1.5 text-center sm:block">
        <p className="code-label text-ink-secondary">
          ORBIT STUDIO · FREE DELIVERY ABOVE ₹999 · OBJECTS IN MOTION
        </p>
      </div>
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="group inline-flex items-center gap-2 font-display text-[1.35rem] font-bold tracking-[-0.04em] text-ink"
          >
            <svg width="20" height="20" viewBox="0 0 64 64" aria-hidden="true">
              <circle cx="32" cy="32" r="9" fill="#FF542E" />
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

          <nav aria-label="Primary" className="hidden items-center gap-6 text-sm sm:flex">
            {[
              { to: "/", label: "Shop" },
              { to: "/coupons", label: "Coupons" },
            ].map((link) => {
              const active = pathname === link.to;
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
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-accent"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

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
