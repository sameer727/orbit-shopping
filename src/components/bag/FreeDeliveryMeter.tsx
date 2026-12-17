import { Truck } from "lucide-react";
import { formatRupeeNumber } from "@/domain/money";
import type { Totals } from "@/types";

/** Progress toward free delivery (strictly above ₹999). */
export default function FreeDeliveryMeter({ totals }: { totals: Totals }) {
  if (totals.merchandiseSubtotal === 0) return null;

  if (totals.freeDelivery) {
    return (
      <div
        className="flex items-center gap-2 rounded-card border border-success/25 bg-success-tint px-3.5 py-2.5 text-sm font-medium text-success-ink"
        data-testid="free-delivery-earned"
      >
        <Truck size={16} aria-hidden="true" />
        Free delivery unlocked
      </div>
    );
  }

  const remaining = totals.freeDeliveryRemaining;
  const pct = Math.min(100, (totals.merchandiseSubtotal / 1000_00) * 100);

  return (
    <div
      className="rounded-card border border-border-subtle bg-surface px-3.5 py-2.5"
      data-testid="free-delivery-meter"
    >
      <p className="text-sm text-ink-secondary">
        Add{" "}
        <strong className="font-semibold text-ink" data-testid="free-delivery-remaining">
          {formatRupeeNumber(remaining)}
        </strong>{" "}
        more for free delivery
      </p>
      <div
        className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-muted"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progress toward free delivery"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
