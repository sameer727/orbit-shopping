import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShoppingBag } from "lucide-react";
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
        <div className="flex flex-col items-center gap-4 border-2 border-dashed border-ink/40 px-6 py-20 text-center">
          <span className="flex h-20 w-20 items-center justify-center border-2 border-ink bg-orange shadow-hard">
            <ShoppingBag size={36} aria-hidden="true" />
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Your bag is weightless
          </h1>
          <p className="max-w-sm text-sm text-ink-soft">
            Nothing here yet. Wander the catalogue and grab something for your desk.
          </p>
          <Link
            to="/"
            className="mt-1 inline-flex items-center gap-2 border-2 border-ink bg-ink px-5 py-3 font-display text-sm font-bold text-cream shadow-hard-sm active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            Start shopping <ArrowRight size={16} aria-hidden="true" />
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
    <div className="pt-6">
      <div className="flex items-baseline justify-between border-b-2 border-ink pb-4">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Shopping bag
        </h1>
        <p className="mono-label text-ink-soft" data-testid="bag-line-count">
          {lines.length} {lines.length === 1 ? "line" : "lines"}
        </p>
      </div>

      {couponNotice && (
        <div
          role="status"
          className="mt-4 flex items-start justify-between gap-3 border-2 border-error/50 bg-error/10 px-3 py-2 text-sm text-error-ink"
          data-testid="coupon-notice"
        >
          <p>{couponNotice.reason}</p>
          <button onClick={dismissNotice} aria-label="Dismiss message" className="p-0.5">
            ✕
          </button>
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
        <section aria-label="Items in your bag">
          <FreeDeliveryMeter totals={totals} />
          <ul className="mt-4 border-2 border-ink bg-card px-4" data-testid="bag-lines">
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

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link
              to="/coupons"
              className="border-2 border-ink bg-card px-4 py-2 font-display text-sm font-bold shadow-hard-sm hover:bg-sand active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              {appliedCouponCode ? "Change coupon" : "Apply a coupon"}
            </Link>
            <Link to="/" className="mono-label border-b border-ink pb-px hover:text-orange-ink">
              or continue shopping
            </Link>
          </div>
        </section>

        <aside className="lg:sticky lg:top-6" aria-label="Order summary">
          <PriceSummary
            totals={totals}
            appliedCouponCode={appliedCouponCode}
            onRemoveCoupon={removeCoupon}
          />
          <Link
            to="/checkout"
            data-testid="goto-checkout"
            className="mt-4 flex w-full items-center justify-center gap-2 border-2 border-ink bg-orange px-6 py-3 font-display text-base font-bold tracking-tight shadow-hard transition-[filter] hover:brightness-105 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            Proceed to Checkout ·{" "}
            {`₹${Math.round(totals.payable / 100).toLocaleString("en-IN")}`}
          </Link>
          <p className="mono-label mt-2 text-center text-ink-soft">
            {totals.freeDelivery ? "Free delivery applied" : `Delivery ₹49 · free over ₹999`}
          </p>
        </aside>
      </div>
    </div>
  );
}
