import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShoppingBag, Ticket } from "lucide-react";
import { useShoppingStore } from "@/store/shoppingStore";
import { computeTotals } from "@/domain/pricing";
import { getProduct, getVariant } from "@/data/products";
import BagLine from "@/components/bag/BagLine";
import PriceSummary from "@/components/bag/PriceSummary";
import FreeDeliveryMeter from "@/components/bag/FreeDeliveryMeter";

export default function BagPage() {
  const items = useShoppingStore((s) => s.items);
  const appliedCouponCode = useShoppingStore((s) => s.appliedCouponCode);
  const couponNotice = useShoppingStore((s) => s.couponNotice);
  const removeCoupon = useShoppingStore((s) => s.removeCoupon);
  const dismissNotice = useShoppingStore((s) => s.dismissCouponNotice);

  const totals = computeTotals(items, appliedCouponCode);

  // auto-dismiss the coupon-removal notice after a while
  useEffect(() => {
    if (!couponNotice) return;
    const t = window.setTimeout(dismissNotice, 6000);
    return () => window.clearTimeout(t);
  }, [couponNotice, dismissNotice]);

  if (items.length === 0) {
    return (
      <div className="pt-6" data-testid="bag-empty">
        <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-6 py-16 text-center sm:py-24">
          <span
            aria-hidden="true"
            className="relative flex h-24 w-24 items-center justify-center rounded-full bg-surface shadow-card"
          >
            <ShoppingBag size={34} strokeWidth={1.6} className="text-ink-secondary" />
            <span className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full bg-accent-tint">
              <Ticket size={15} className="text-accent-ink" aria-hidden="true" />
            </span>
          </span>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Your bag is empty
          </h1>
          <p className="max-w-sm text-sm leading-relaxed text-ink-secondary">
            Nothing here yet. Have a look through the collection — there's something for every
            desk.
          </p>
          <Link
            to="/"
            className="mt-1 inline-flex items-center gap-2 rounded-[4px] bg-ink px-6 py-3 font-display text-sm font-semibold text-canvas transition-colors hover:bg-white"
          >
            Continue shopping <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const lines = items.flatMap((item) => {
    const product = getProduct(item.productId);
    const variant = product ? getVariant(product, item.variantId) : undefined;
    if (!product || !variant) return [];
    return [{ item, product, variant }];
  });

  return (
    <div className="pt-6 sm:pt-8">
      <div className="flex items-end justify-between border-b border-border-subtle pb-4">
        <div>
          <p className="code-label text-accent-ink">ACTIVE MANIFEST</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            YOUR ORBIT.
          </h1>
        </div>
        <p
          className="code-label rounded-[3px] border border-border-subtle bg-surface px-2.5 py-1 text-ink-secondary"
          data-testid="bag-line-count"
        >
          {lines.length} {lines.length === 1 ? "item" : "items"}
        </p>
      </div>

      {couponNotice && (
        <div
          role="status"
          className="mt-4 flex items-start justify-between gap-3 rounded-card border border-error/25 bg-error-tint px-4 py-3 text-sm text-error-ink"
          data-testid="coupon-notice"
        >
          <p>{couponNotice.reason}</p>
          <button onClick={dismissNotice} aria-label="Dismiss message" className="p-0.5">
            ✕
          </button>
        </div>
      )}

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_21rem] lg:items-start">
        <section aria-label="Items in your bag">
          <FreeDeliveryMeter totals={totals} />
          <ul className="mt-2 divide-y divide-border-subtle" data-testid="bag-lines">
            {lines.map(({ item, product, variant }) => (
              <BagLine
                key={`${item.productId}::${item.variantId}`}
                productId={item.productId}
                variantId={item.variantId}
                product={product}
                variant={variant}
                quantity={item.quantity}
              />
            ))}
          </ul>

          <div className="mt-2 flex flex-wrap items-center gap-4">
            <Link
              to="/coupons"
              className="inline-flex items-center gap-2 rounded-[4px] border border-border-strong bg-surface px-4 py-2.5 text-sm font-medium transition-colors hover:border-accent hover:text-accent-ink"
            >
              <Ticket size={15} aria-hidden="true" />
              {appliedCouponCode ? "Change coupon" : "Apply a coupon"}
            </Link>
            <Link
              to="/"
              className="text-[13px] font-medium text-ink-secondary underline-offset-2 hover:text-ink hover:underline"
            >
              or continue shopping
            </Link>
          </div>
        </section>

        <aside className="lg:sticky lg:top-24" aria-label="Order summary">
          <PriceSummary
            totals={totals}
            appliedCouponCode={appliedCouponCode}
            onRemoveCoupon={removeCoupon}
          />
          <Link
            to="/checkout"
            data-testid="goto-checkout"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-[4px] bg-accent px-6 py-3.5 font-display text-[15px] font-bold text-canvas shadow-[0_0_24px_-6px_rgb(255_84_46/0.55)] transition-all duration-150 hover:brightness-110 active:scale-[0.99]"
          >
            Proceed to Checkout ·{" "}
            {`₹${Math.round(totals.payable / 100).toLocaleString("en-IN")}`}
          </Link>
          <p className="mt-2.5 text-center text-[12.5px] text-ink-muted">
            {totals.freeDelivery
              ? "Free delivery applied"
              : `Delivery ₹49 · free on orders over ₹999`}
          </p>
        </aside>
      </div>
    </div>
  );
}
