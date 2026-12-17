import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Package, Truck } from "lucide-react";
import { TRACKING_STAGES, useShoppingStore } from "@/store/shoppingStore";
import { formatINR } from "@/domain/money";
import { formatOrderDate } from "@/domain/orders";
import Button from "@/components/ui/Button";

export default function OrdersPage() {
  const orderHistory = useShoppingStore((s) => s.orderHistory);
  const seedSampleOrder = useShoppingStore((s) => s.seedSampleOrder);

  return (
    <div className="pt-6 sm:pt-8" data-testid="orders-page">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border-subtle pb-4">
        <div>
          <p className="code-label text-accent-ink">DEMO DISPATCH LOG</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            My Orders
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/track"
            className="inline-flex items-center gap-2 rounded-[4px] border border-border-strong bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent-ink"
          >
            <Truck size={15} aria-hidden="true" /> Track by Order ID
          </Link>
        </div>
      </div>

      {orderHistory.length === 0 ? (
        <div className="mx-auto mt-10 flex max-w-lg flex-col items-center gap-4 rounded-card border border-dashed border-border-strong px-6 py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-border-strong bg-surface">
            <Package size={26} className="text-accent-ink" aria-hidden="true" />
          </span>
          <h2 className="font-display text-2xl font-bold">No orders placed yet</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Complete a checkout or load our sample multi-category order to test live shipment
            tracking.
          </p>
          <div className="mt-1 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-[4px] bg-accent px-5 py-3 font-display text-sm font-bold text-canvas"
            >
              Shop marketplace <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Button variant="ghost" onClick={seedSampleOrder} data-testid="load-sample-order">
              Load sample order (ORB-DEMO01)
            </Button>
          </div>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {orderHistory.map((order) => {
            const stage = TRACKING_STAGES[order.trackingStage]!;
            return (
              <li
                key={order.orderId}
                className="rounded-card border border-border-subtle bg-surface p-5 shadow-card"
                data-testid={`order-card-${order.orderId}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="code-label font-bold text-ink">{order.orderId}</span>
                      <span className="code-label rounded-[3px] border border-success/30 bg-success-tint px-2 py-0.5 text-[11px] font-semibold text-success-ink">
                        {stage.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      Placed {formatOrderDate(order.placedAt)} · {order.paymentLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="code-label text-ink-muted">TOTAL</p>
                      <p className="tabular font-display text-lg font-bold">
                        {formatINR(order.totals.payable)}
                      </p>
                    </div>
                    <Link
                      to={`/track/${order.orderId}`}
                      className="inline-flex items-center gap-1.5 rounded-[4px] bg-accent px-4 py-2 font-display text-sm font-bold text-canvas transition-all hover:brightness-110"
                    >
                      Track <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {order.items.map((item) => (
                      <div
                        key={`${item.productId}-${item.variant}`}
                        className="flex items-center gap-2 rounded-[4px] border border-border-subtle bg-surface-elevated pr-3"
                      >
                        <img
                          src={item.image}
                          alt={item.imageAlt}
                          width={40}
                          height={40}
                          className="h-10 w-10 rounded-l-[3px] object-cover"
                        />
                        <span className="text-xs font-medium text-ink">
                          {item.name} × {item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>

                  <p className="flex items-center gap-1.5 text-xs text-ink-secondary">
                    <MapPin size={13} className="text-accent-ink" aria-hidden="true" />
                    {order.shipTo} · ETA {formatOrderDate(order.estimatedDelivery)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
