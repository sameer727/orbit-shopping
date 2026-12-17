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
    // direct navigation to /success without a valid order
    return <Navigate to="/" replace />;
  }

  const order = completedOrder;

  const handleContinue = () => {
    startNewOrder(); // clears bag, coupon and transient checkout state
  };

  return (
    <div className="pt-6" data-testid="success-page">
      <div className="mx-auto max-w-2xl">
        <div className="flex flex-col items-center border-2 border-ink bg-card px-4 py-8 text-center sm:px-8">
          {/* success mark: drawn check inside an orbit ring (reduced-motion safe via CSS) */}
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            aria-hidden="true"
            className="relative flex h-24 w-24 items-center justify-center"
          >
            <svg viewBox="0 0 96 96" className="absolute inset-0 h-full w-full">
              <circle cx="48" cy="48" r="44" fill="#18794E" opacity="0.12" />
              <ellipse
                cx="48"
                cy="48"
                rx="46"
                ry="17"
                fill="none"
                stroke="#FF542E"
                strokeWidth="2.5"
                transform="rotate(-24 48 48)"
              />
            </svg>
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-success">
              <svg viewBox="0 0 24 24" className="h-8 w-8">
                <path
                  className="check-draw"
                  d="M5 13l4 4L19 7"
                  fill="none"
                  stroke="#F5F2E9"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </motion.div>

          <p className="mono-label mt-4 text-success" role="status">
            {order.codAmountDue ? "Order confirmed" : "Payment successful"}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {order.codAmountDue ? "Order confirmed!" : "Order placed!"}
          </h1>
          <p className="mt-2 max-w-md text-sm text-ink-soft" data-testid="success-payment-line">
            {order.codAmountDue ? (
              <>
                Pay <strong>{formatINR(order.totals.payable)}</strong> in cash when your order
                arrives. Nothing has been charged yet.
              </>
            ) : (
              <>
                We received <strong>{formatINR(order.totals.payable)}</strong> via{" "}
                {order.paymentLabel}. A confirmation would land in your inbox — if this store
                were real.
              </>
            )}
          </p>

          <dl className="mt-6 grid w-full grid-cols-2 gap-px border border-ink/20 bg-ink/20 text-left sm:grid-cols-4">
            <Fact label="Order ID">
              <span className="font-mono text-sm font-bold" data-testid="order-id">
                {order.orderId}
              </span>
            </Fact>
            <Fact label={order.codAmountDue ? "Due on delivery" : "Amount paid"}>
              <span className="font-mono text-sm font-bold" data-testid="order-amount">
                {formatINR(order.totals.payable)}
              </span>
            </Fact>
            <Fact label="Payment method">
              <span className="text-sm font-bold" data-testid="order-payment">
                {order.paymentLabel}
              </span>
            </Fact>
            <Fact label="Placed">
              <span className="text-sm font-bold" data-testid="order-datetime">
                {formatOrderDate(order.placedAt)}
                <span className="block font-mono text-xs font-normal text-ink-soft">
                  {formatOrderTime(order.placedAt)}
                </span>
              </span>
            </Fact>
          </dl>

          <div className="mt-4 flex w-full items-center gap-2 border-2 border-success/40 bg-success/10 px-3 py-2 text-left text-sm font-medium text-success">
            <Truck size={16} aria-hidden="true" />
            Estimated delivery by{" "}
            <strong data-testid="delivery-date">
              {formatOrderDate(order.estimatedDelivery)}
            </strong>
          </div>

          <ul
            className="mt-4 w-full border-2 border-ink bg-card text-left"
            data-testid="order-items"
          >
            <li className="flex items-center gap-2 border-b border-ink/15 px-3 py-2">
              <Package size={14} aria-hidden="true" />
              <span className="mono-label text-ink-soft">
                {order.items.length} {order.items.length === 1 ? "item" : "items"} · shipping to{" "}
                {order.shipTo}
              </span>
            </li>
            {order.items.map((item) => (
              <li
                key={`${item.productId}-${item.variant}`}
                className="flex items-center gap-3 px-3 py-2.5"
              >
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  width={80}
                  height={100}
                  className="h-14 w-11 border border-ink/30 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{item.name}</p>
                  <p className="mono-label text-ink-soft">
                    {item.brand} · {item.variant} · qty {item.quantity}
                  </p>
                </div>
                <p className="font-mono text-sm">{formatINR(item.price * item.quantity)}</p>
              </li>
            ))}
          </ul>

          <Link
            to="/"
            onClick={handleContinue}
            data-testid="continue-shopping"
            className="mt-6 inline-flex items-center gap-2 border-2 border-ink bg-orange px-6 py-3 font-display text-base font-bold tracking-tight shadow-hard active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            <Check size={18} aria-hidden="true" /> Continue shopping
          </Link>
          <p className="mono-label mt-3 text-ink-soft">
            Continue shopping clears your bag and starts a fresh order.
          </p>
          <p className="mono-label mt-6 border-t border-ink/15 pt-3 text-ink-soft">
            Demo receipt — ORBIT® is a fictional store and no real payment was processed.
          </p>
        </div>
      </div>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-card p-3">
      <dt className="mono-label text-ink-soft">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}
