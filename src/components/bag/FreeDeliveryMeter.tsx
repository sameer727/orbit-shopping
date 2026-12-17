import { Truck } from "lucide-react";
import { formatRupeeNumber } from "@/domain/money";
import type { Totals } from "@/types";

/** Progress toward free delivery (strictly above ₹999). */
export default function FreeDeliveryMeter({ totals }: { totals: Totals }) {
  if (totals.merchandiseSubtotal === 0) return null;

  if (totals.freeDelivery) {
    return (
      <div
        className="flex items-center gap-2 border-2 border-success/40 bg-success/10 px-3 py-2 text-sm font-medium text-success"
        data-testid="free-delivery-earned"
      >
        <Truck size={16} aria-hidden="true" />
        You've unlocked free delivery
      </div>
    );
  }

  const remaining = totals.freeDeliveryRemaining;
  const pct = Math.min(100, (totals.merchandiseSubtotal / 1000_00) * 100);

  return (
    <div className="border-2 border-ink/25 bg-card px-3 py-2" data-testid="free-delivery-meter">
      <p className="text-sm">
        Add{" "}
        <strong data-testid="free-delivery-remaining">{formatRupeeNumber(remaining)}</strong>{" "}
        more for free delivery
      </p>
      <div
        className="mt-1.5 h-1.5 w-full bg-muted"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progress toward free delivery"
      >
        <div className="h-full bg-orange" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
