import { formatINR } from "@/domain/money";
import type { Totals } from "@/types";

interface Props {
  totals: Totals;
  appliedCouponCode: string | null;
  onRemoveCoupon?: () => void;
  showSavings?: boolean;
}

/** Single source of pricing rows — the same component on bag and checkout. */
export default function PriceSummary({
  totals,
  appliedCouponCode,
  onRemoveCoupon,
  showSavings = true,
}: Props) {
  const rows: { label: string; value: string; id?: string; accent?: boolean }[] = [
    { label: "Total MRP", value: formatINR(totals.totalMrp), id: "total-mrp" },
    {
      label: "Product discount",
      value: `− ${formatINR(totals.productDiscount)}`,
      id: "product-discount",
      accent: true,
    },
  ];

  if (appliedCouponCode) {
    rows.push({
      label: `Coupon ${appliedCouponCode}`,
      value: `− ${formatINR(totals.couponDiscount)}`,
      id: "coupon-discount",
      accent: true,
    });
  }

  rows.push({
    label: totals.freeDelivery ? "Delivery" : "Delivery fee",
    value: totals.freeDelivery ? "Free" : formatINR(totals.deliveryFee),
    id: "delivery-fee",
    accent: totals.freeDelivery,
  });

  return (
    <div
      className="rounded-card border border-border-subtle bg-surface"
      data-testid="price-summary"
    >
      <h2 className="px-5 pt-4 pb-1 text-base font-semibold tracking-tight">Price details</h2>
      <dl className="space-y-2.5 px-5 py-3 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3">
            <dt className="text-ink-secondary">{row.label}</dt>
            <dd
              className={`tabular font-medium ${row.accent ? "text-success-ink" : "text-ink"}`}
              data-testid={row.id}
            >
              {row.value}
            </dd>
          </div>
        ))}
        {showSavings && totals.totalSavings > 0 && (
          <div className="flex items-center justify-between gap-3 border-t border-dashed border-border-subtle pt-2.5">
            <dt className="font-medium text-success-ink">You save</dt>
            <dd className="tabular font-semibold text-success-ink" data-testid="total-savings">
              {formatINR(totals.totalSavings)}
            </dd>
          </div>
        )}
        <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-3">
          <dt className="text-[15px] font-semibold">Amount payable</dt>
          <dd className="tabular text-xl font-bold tracking-tight" data-testid="amount-payable">
            {formatINR(totals.payable)}
          </dd>
        </div>
      </dl>
      {appliedCouponCode && onRemoveCoupon && (
        <div className="flex items-center justify-between gap-2 rounded-b-card border-t border-border-subtle bg-surface-muted px-5 py-2.5 text-sm">
          <p className="text-ink-secondary">
            <span className="code-label font-semibold text-ink">{appliedCouponCode}</span>{" "}
            applied
          </p>
          <button
            onClick={onRemoveCoupon}
            className="font-medium text-accent-ink underline-offset-2 hover:underline"
            data-testid="remove-coupon"
          >
            Remove
          </button>
        </div>
      )}
    </div>
  );
}
