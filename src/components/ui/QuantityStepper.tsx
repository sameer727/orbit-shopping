import { Minus, Plus } from "lucide-react";
import { MAX_QTY_PER_LINE } from "@/types";

interface Props {
  quantity: number;
  onChange: (quantity: number) => void;
  onRemove?: () => void;
  compact?: boolean;
  label: string;
}

export default function QuantityStepper({ quantity, onChange, compact, label }: Props) {
  const btn =
    "flex items-center justify-center border-2 border-ink bg-card text-ink transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-35";
  const size = compact ? "h-8 w-8" : "h-9 w-9";

  return (
    <div className="inline-flex items-center" role="group" aria-label={`Quantity for ${label}`}>
      <button
        type="button"
        className={`${btn} ${size} rounded-none`}
        onClick={() => onChange(quantity - 1)}
        disabled={quantity <= 1}
        aria-label={`Decrease quantity of ${label}`}
      >
        <Minus size={14} aria-hidden="true" />
      </button>
      <output
        className={`flex ${compact ? "h-8 w-10 text-sm" : "h-9 w-12"} items-center justify-center border-2 border-y-ink border-x-0 bg-card font-mono font-bold`}
        aria-label={`Quantity of ${label}`}
      >
        {quantity}
      </output>
      <button
        type="button"
        className={`${btn} ${size} rounded-none`}
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= MAX_QTY_PER_LINE}
        aria-label={`Increase quantity of ${label}`}
      >
        <Plus size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
