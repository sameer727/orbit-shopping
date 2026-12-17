import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, Check, MapPin, Package, Search, Truck } from "lucide-react";
import { motion } from "motion/react";
import { TRACKING_STAGES, useShoppingStore } from "@/store/shoppingStore";
import { formatINR } from "@/domain/money";
import { formatOrderDate, formatOrderTime } from "@/domain/orders";
import Button from "@/components/ui/Button";
import { DURATION, EASE_EXPO } from "@/motion/tokens";

export default function TrackOrderPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const orderHistory = useShoppingStore((s) => s.orderHistory);
  const advanceOrderTracking = useShoppingStore((s) => s.advanceOrderTracking);
  const seedSampleOrder = useShoppingStore((s) => s.seedSampleOrder);

  const [lookup, setLookup] = useState(orderId ?? "");
  const [lookupError, setLookupError] = useState<string | null>(null);

  const activeOrder =
    (orderId
      ? orderHistory.find((o) => o.orderId.toUpperCase() === orderId.toUpperCase())
      : orderHistory[0]) ?? null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookup.trim().toUpperCase();
    if (!cleaned) {
      setLookupError("Enter an Order ID (e.g. ORB-DEMO01).");
      return;
    }
    const found = orderHistory.find((o) => o.orderId.toUpperCase() === cleaned);
    if (!found) {
      setLookupError(
        `No order matching ${cleaned} in this browser. Place an order or load the sample order below.`,
      );
      return;
    }
    setLookupError(null);
    navigate(`/track/${found.orderId}`);
  };

  const handleLoadSample = () => {
    const sample = seedSampleOrder();
    setLookup(sample.orderId);
    setLookupError(null);
    navigate(`/track/${sample.orderId}`);
  };

  const progressPct = activeOrder ? (activeOrder.trackingStage / 4) * 100 : 0;

  return (
    <div className="pt-6 sm:pt-8" data-testid="track-order-page">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border-subtle pb-4">
        <div>
          <p className="code-label text-accent-ink">LIVE ORBITAL TELEMETRY</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Track Order
          </h1>
        </div>
        <Link
          to="/orders"
          className="text-sm font-medium text-ink-secondary underline-offset-2 hover:text-ink hover:underline"
        >
          View all orders →
        </Link>
      </div>

      {/* Order ID lookup bar */}
      <form
        onSubmit={handleSearch}
        className="mt-5 flex flex-col gap-3 rounded-card border border-border-subtle bg-surface p-4 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="text"
            value={lookup}
            onChange={(e) => {
              setLookup(e.target.value);
              setLookupError(null);
            }}
            placeholder="Enter Order ID (e.g. ORB-DEMO01)"
            aria-label="Order ID"
            data-testid="track-id-input"
            className="code-label w-full rounded-[4px] border border-border-strong bg-surface-elevated py-2.5 pr-3 pl-9 text-ink uppercase placeholder:normal-case placeholder:text-ink-muted focus:border-accent"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="primary" data-testid="track-search-btn">
            Locate shipment
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={handleLoadSample}
            data-testid="track-load-sample"
          >
            Load sample (ORB-DEMO01)
          </Button>
        </div>
      </form>

      {lookupError && (
        <p role="alert" className="mt-2.5 text-sm font-medium text-error-ink">
          {lookupError}
        </p>
      )}

      {!activeOrder ? (
        <div className="mx-auto mt-10 flex max-w-lg flex-col items-center gap-4 rounded-card border border-dashed border-border-strong px-6 py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-border-strong bg-surface">
            <Truck size={26} className="text-accent-ink" aria-hidden="true" />
          </span>
          <h2 className="font-display text-2xl font-bold">No active shipment selected</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Place a demo order at checkout or click{" "}
            <strong className="text-ink">Load sample (ORB-DEMO01)</strong> above to inspect the
            5-stage orbital tracker.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-[4px] bg-accent px-5 py-3 font-display text-sm font-bold text-canvas"
          >
            Browse marketplace <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          {/* Left: 5-Stage Orbital Shipment Timeline */}
          <section
            aria-label="Shipment milestones"
            className="rounded-card border border-border-subtle bg-surface p-5 shadow-card sm:p-7"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <p className="code-label text-ink-muted">TRACKING ID</p>
                <h2
                  className="mt-0.5 font-display text-2xl font-bold"
                  data-testid="tracked-order-id"
                >
                  {activeOrder.orderId}
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-secondary">
                  <MapPin size={13} className="text-accent-ink" aria-hidden="true" />
                  Route: Bengaluru Studio → {activeOrder.shipTo}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <span className="code-label inline-block rounded-[3px] border border-success/30 bg-success-tint px-2.5 py-1 font-bold text-success-ink">
                  {TRACKING_STAGES[activeOrder.trackingStage]!.label}
                </span>
                <p className="mt-1.5 text-xs text-ink-muted">
                  ETA {formatOrderDate(activeOrder.estimatedDelivery)}
                </p>
              </div>
            </div>

            {/* Route Progress Bar */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span className="code-label">ORBIT EXPRESS TRANSIT</span>
                <span className="code-label font-semibold text-ink">{progressPct}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted">
                <motion.div
                  className="h-full bg-accent"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(progressPct, 8)}%` }}
                  transition={{ duration: DURATION.component, ease: EASE_EXPO }}
                />
              </div>
            </div>

            {/* 5 Milestones */}
            <ol className="mt-6 space-y-5" data-testid="tracking-timeline">
              {TRACKING_STAGES.map((stage) => {
                const done = activeOrder.trackingStage >= stage.stage;
                const current = activeOrder.trackingStage === stage.stage;
                const recorded = activeOrder.trackingHistory.find(
                  (h) => h.stage === stage.stage,
                );
                return (
                  <li key={stage.stage} className="relative flex items-start gap-4">
                    <span
                      className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors ${
                        current
                          ? "border-accent bg-accent text-canvas shadow-[0_0_20px_rgb(255_84_46/0.55)]"
                          : done
                            ? "border-success bg-success text-canvas"
                            : "border-border-strong bg-surface-elevated text-ink-muted"
                      }`}
                    >
                      {done ? <Check size={14} aria-hidden="true" /> : stage.stage + 1}
                    </span>
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p
                          className={`font-display text-base font-bold ${
                            done ? "text-ink" : "text-ink-muted"
                          }`}
                        >
                          {stage.label}
                        </p>
                        {recorded && (
                          <span className="code-label text-[11px] text-ink-muted">
                            {formatOrderDate(recorded.timestamp)} ·{" "}
                            {formatOrderTime(recorded.timestamp)}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-ink-secondary">
                        {recorded?.location ?? stage.location}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-5">
              <p className="text-xs text-ink-muted">
                Demo shipment simulator — advance milestones to test live tracking updates.
              </p>
              <Button
                variant="accent"
                size="sm"
                disabled={activeOrder.trackingStage >= 4}
                onClick={() => advanceOrderTracking(activeOrder.orderId)}
                data-testid="advance-tracking-btn"
              >
                {activeOrder.trackingStage >= 4
                  ? "Delivered ✓"
                  : "Simulate next delivery milestone"}
              </Button>
            </div>
          </section>

          {/* Right: Order Manifest & Summary */}
          <aside className="rounded-card border border-border-subtle bg-surface p-5 shadow-card">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold">
              <Package size={17} className="text-accent-ink" aria-hidden="true" /> Package
              contents
            </h3>
            <ul className="mt-4 divide-y divide-border-subtle">
              {activeOrder.items.map((item) => (
                <li
                  key={`${item.productId}-${item.variant}`}
                  className="flex items-center gap-3 py-3 first:pt-0"
                >
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    width={64}
                    height={64}
                    className="h-12 w-12 shrink-0 rounded-[4px] border border-border-subtle object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{item.name}</p>
                    <p className="text-xs text-ink-muted">
                      {item.variant} · qty {item.quantity}
                    </p>
                  </div>
                  <p className="tabular text-sm font-semibold">
                    {formatINR(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-border-subtle pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-secondary">Payment</dt>
                <dd className="font-medium">{activeOrder.paymentLabel}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-secondary">
                  {activeOrder.codAmountDue ? "Due on delivery" : "Amount paid"}
                </dt>
                <dd className="tabular font-display font-bold">
                  {formatINR(activeOrder.totals.payable)}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      )}
    </div>
  );
}
