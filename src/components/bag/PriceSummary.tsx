import { formatINR } from "@/domain/money";
import type { Totals } from "@/types";

interface Props {
  totals: Totals;
  appliedCouponCode: string | null;
  onRemoveCoupon?: () => void;
  /** checkout page keeps this compact inside the summary panel */
  compact?: boolean;
  showSavings?: boolean;
}

/** Single source of pricing rows — the same component on bag and checkout. */
export default function PriceSummary({
  totals,
  appliedCouponCode,
  onRemoveCoupon,
  showSavings = true,
}: Props) {
  const rows: { label: string; value: string; emphasis?: boolean; id?: string }[] = [
    { label: "Total MRP", value: formatINR(totals.totalMrp), id: "total-mrp" },
    {
      label: "Product discount",
      value: `− ${formatINR(totals.productDiscount)}`,
      id: "product-discount",
    },
  ];

  if (appliedCouponCode) {
    rows.push({
      label: `Coupon ${appliedCouponCode}`,
      value: `− ${formatINR(totals.couponDiscount)}`,
      id: "coupon-discount",
    });
  }

  rows.push({
    label: totals.freeDelivery ? "Delivery" : "Delivery fee",
    value: totals.freeDelivery ? "FREE" : formatINR(totals.deliveryFee),
    id: "delivery-fee",
  });

  return (
    <div className="border-2 border-ink bg-card" data-testid="price-summary">
      <h2 className="border-b border-ink/15 px-4 py-3 font-display text-base font-bold tracking-tight">
        Price details
      </h2>
      <dl className="space-y-2 px-4 py-3 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3">
            <dt className="text-ink-soft">{row.label}</dt>
            <dd className="font-mono font-medium" data-testid={row.id}>
              {row.value}
            </dd>
          </div>
        ))}
        {showSavings && totals.totalSavings > 0 && (
          <div className="flex items-center justify-between gap-3 border-t border-dashed border-ink/30 pt-2">
            <dt className="font-medium text-success">You save</dt>
            <dd className="font-mono font-bold text-success" data-testid="total-savings">
              {formatINR(totals.totalSavings)}
            </dd>
          </div>
        )}
        <div className="flex items-center justify-between gap-3 border-t-2 border-ink pt-3">
          <dt className="font-display text-base font-bold">Amount payable</dt>
          <dd
            className="font-display text-lg font-bold tracking-tight"
            data-testid="amount-payable"
          >
            {formatINR(totals.payable)}
          </dd>
        </div>
      </dl>
      {appliedCouponCode && onRemoveCoupon && (
        <div className="flex items-center justify-between gap-2 border-t border-ink/15 bg-sand/60 px-4 py-2">
          <p className="mono-label text-ink-soft">
            <span className="font-bold text-ink">{appliedCouponCode}</span> applied
          </p>
          <button
            onClick={onRemoveCoupon}
            className="mono-label border-b border-ink pb-px hover:text-orange-ink"
            data-testid="remove-coupon"
          >
            Remove
          </button>
        </div>
      )}
    </div>
  );
}
