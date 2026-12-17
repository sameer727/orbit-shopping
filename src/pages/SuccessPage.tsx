import { Link, Navigate } from "react-router-dom";
import { motion } from "motion/react";
import { Check, Package, Truck } from "lucide-react";
import { useShoppingStore } from "@/store/shoppingStore";
import { formatINR } from "@/domain/money";
import { formatOrderDate, formatOrderTime } from "@/domain/orders";

/** Order confirmation. Reads the immutable snapshot; refresh-safe. */
export default function SuccessPage() {
  const completedOrder = useShoppingStore((s) => s.completedOrder);
  const startNewOrder = useShoppingStore((s) => s.startNewOrder);

  if (!completedOrder) {
    return <Navigate to="/" replace />;
  }

  const order = completedOrder;

  const handleContinue = () => {
    startNewOrder(); // clears bag, coupon and transient checkout state
  };

  return (
    <div className="pt-6 sm:pt-10" data-testid="success-page">
      <div className="mx-auto max-w-2xl">
        <div className="overflow-hidden rounded-card border border-border-subtle bg-surface shadow-card">
          {/* signature ORBIT success moment: ordered objects orbiting around the central checkmark */}
          <div className="flex flex-col items-center px-4 pt-10 pb-6 text-center sm:px-10">
            <motion.div
              initial={{ scale: 0.72, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              aria-hidden="true"
              className="relative flex h-36 w-36 items-center justify-center"
            >
              <svg
                viewBox="0 0 112 112"
                className="orbit-spin-slow absolute inset-0 h-full w-full"
              >
                <circle
                  cx="56"
                  cy="56"
                  r="50"
                  fill="none"
                  stroke="#F5F2EB"
                  strokeOpacity="0.16"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <circle cx="56" cy="6" r="3.5" fill="#FF542E" />
              </svg>
              <svg
                viewBox="0 0 112 112"
                className="orbit-spin-reverse absolute inset-0 h-full w-full"
              >
                <ellipse
                  cx="56"
                  cy="56"
                  rx="48"
                  ry="20"
                  fill="none"
                  stroke="#FF542E"
                  strokeOpacity="0.7"
                  strokeWidth="1.5"
                  transform="rotate(-24 56 56)"
                />
              </svg>
              {order.items.slice(0, 3).map((item, idx) => {
                const positions = [
                  "-top-1 -left-2",
                  "-top-1 -right-2",
                  "-bottom-1 left-1/2 -translate-x-1/2",
                ];
                return (
                  <motion.img
                    key={`${item.productId}-${item.variant}`}
                    src={item.image}
                    alt=""
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      delay: 0.15 + idx * 0.08,
                      type: "spring",
                      stiffness: 320,
                      damping: 22,
                    }}
                    className={`absolute h-8 w-8 rounded-full border border-border-strong bg-surface object-cover shadow-card ${positions[idx] ?? ""}`}
                  />
                );
              })}
              <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-success shadow-[0_0_28px_-4px_rgb(34_197_94/0.6)]">
                <svg viewBox="0 0 24 24" className="h-7 w-7">
                  <path
                    className="check-draw"
                    d="M5 13l4 4L19 7"
                    fill="none"
                    stroke="#0D0E12"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </motion.div>

            <p
              className="code-label mt-5 font-semibold tracking-wide text-success-ink uppercase"
              role="status"
            >
              {order.codAmountDue ? "Order confirmed" : "Payment successful"}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {order.codAmountDue ? "Order confirmed!" : "Order placed!"}
            </h1>
            <p
              className="mt-2 max-w-md text-sm leading-relaxed text-ink-secondary"
              data-testid="success-payment-line"
            >
              {order.codAmountDue ? (
                <>
                  Pay <strong className="text-ink">{formatINR(order.totals.payable)}</strong> in
                  cash when your order arrives. Nothing has been charged yet.
                </>
              ) : (
                <>
                  We received{" "}
                  <strong className="text-ink">{formatINR(order.totals.payable)}</strong> via{" "}
                  {order.paymentLabel}. A confirmation would land in your inbox — if this store
                  were real.
                </>
              )}
            </p>

            <dl className="mt-7 grid w-full grid-cols-2 gap-px overflow-hidden rounded-xl border border-border-subtle bg-border-subtle text-left sm:grid-cols-4">
              <Fact label="Order ID">
                <span className="code-label font-bold text-ink" data-testid="order-id">
                  {order.orderId}
                </span>
              </Fact>
              <Fact label={order.codAmountDue ? "Due on delivery" : "Amount paid"}>
                <span className="tabular text-sm font-bold" data-testid="order-amount">
                  {formatINR(order.totals.payable)}
                </span>
              </Fact>
              <Fact label="Payment method">
                <span className="text-[13px] font-bold" data-testid="order-payment">
                  {order.paymentLabel}
                </span>
              </Fact>
              <Fact label="Placed">
                <span className="text-[13px] font-bold" data-testid="order-datetime">
                  {formatOrderDate(order.placedAt)}
                  <span className="block font-mono text-[11px] font-normal text-ink-muted">
                    {formatOrderTime(order.placedAt)}
                  </span>
                </span>
              </Fact>
            </dl>

            <div className="mt-4 flex w-full items-center gap-2 rounded-xl border border-success/25 bg-success-tint px-3.5 py-2.5 text-left text-sm font-medium text-success-ink">
              <Truck size={16} aria-hidden="true" />
              <span>
                Estimated delivery by{" "}
                <strong data-testid="delivery-date">
                  {formatOrderDate(order.estimatedDelivery)}
                </strong>
              </span>
            </div>
          </div>

          <ul
            className="divide-y divide-border-subtle border-t border-border-subtle bg-surface"
            data-testid="order-items"
          >
            <li className="flex items-center gap-2 px-4 py-2.5 text-[12px] text-ink-muted">
              <Package size={13} aria-hidden="true" />
              <span>
                {order.items.length} {order.items.length === 1 ? "item" : "items"} · shipping to{" "}
                {order.shipTo}
              </span>
            </li>
            {order.items.map((item) => (
              <li
                key={`${item.productId}-${item.variant}`}
                className="flex items-center gap-3.5 px-4 py-3"
              >
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  width={80}
                  height={80}
                  className="h-14 w-14 rounded-lg border border-border-subtle object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{item.name}</p>
                  <p className="text-[12px] text-ink-muted">
                    {item.brand} · {item.variant} · qty {item.quantity}
                  </p>
                </div>
                <p className="tabular text-sm font-medium">
                  {formatINR(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <div className="flex flex-col items-center gap-3 px-4 pt-6 pb-8">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/"
                onClick={handleContinue}
                data-testid="continue-shopping"
                className="inline-flex items-center gap-2 rounded-[4px] bg-accent px-7 py-3.5 font-display text-[15px] font-bold text-canvas shadow-[0_0_24px_-6px_rgb(255_84_46/0.55)] transition-all duration-150 hover:brightness-110 active:scale-[0.99]"
              >
                <Check size={17} aria-hidden="true" /> Continue shopping
              </Link>
              <Link
                to={`/track/${order.orderId}`}
                data-testid="track-this-order"
                className="inline-flex items-center gap-2 rounded-[4px] border border-border-strong bg-surface-elevated px-5 py-3.5 font-display text-[15px] font-semibold text-ink transition-colors hover:border-accent"
              >
                <Truck size={16} aria-hidden="true" /> Track order
              </Link>
            </div>
            <p className="text-[12px] text-ink-muted">
              Continue shopping clears your bag and starts a fresh order.
            </p>
            <p className="mt-4 border-t border-border-subtle pt-3 text-[12px] text-ink-muted">
              Demo receipt — ORBIT is a fictional store and no real payment was processed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface p-3.5">
      <dt className="text-[11px] font-medium tracking-wide text-ink-muted uppercase">
        {label}
      </dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}
