import { Minus, Plus } from "lucide-react";
import { MAX_QTY_PER_LINE } from "@/types";

interface Props {
  quantity: number;
  label: string;
  compact?: boolean;
  onChange: (quantity: number) => void;
}

export default function QuantityStepper({ quantity, label, compact = false, onChange }: Props) {
  const btn =
    "flex items-center justify-center rounded-[3px] text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent";
  const size = compact ? "h-8 w-8" : "h-9 w-9";
  return (
    <div
      className={`inline-flex items-center rounded-[4px] border border-border-strong bg-surface-elevated ${
        compact ? "h-8" : "h-9"
      }`}
    >
      <button
        type="button"
        className={`${btn} ${size}`}
        onClick={() => onChange(quantity - 1)}
        disabled={quantity <= 1}
        aria-label={`Decrease quantity of ${label}`}
      >
        <Minus size={14} aria-hidden="true" />
      </button>
      <output
        className={`tabular flex items-center justify-center text-center font-semibold ${
          compact ? "h-8 w-8 text-[13px]" : "h-9 w-9 text-sm"
        }`}
        aria-label={`Quantity of ${label}`}
      >
        {quantity}
      </output>
      <button
        type="button"
        className={`${btn} ${size}`}
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= MAX_QTY_PER_LINE}
        aria-label={`Increase quantity of ${label}`}
      >
        <Plus size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
