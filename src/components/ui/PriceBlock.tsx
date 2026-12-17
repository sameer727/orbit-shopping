import { formatINR } from "@/domain/money";
import { discountPercent } from "@/data/products";

interface Props {
  mrp: number;
  price: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/** Selling price + struck-through MRP + derived discount %. */
export default function PriceBlock({ mrp, price, size = "md", className = "" }: Props) {
  const pct = discountPercent(mrp, price);
  const priceCls = size === "lg" ? "text-xl" : size === "sm" ? "text-[15px]" : "text-[17px]";
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 gap-y-0.5 ${className}`}>
      <span className={`font-semibold tracking-tight ${priceCls}`}>{formatINR(price)}</span>
      <s className={`tabular text-ink-muted ${size === "sm" ? "text-xs" : "text-[13px]"}`}>
        {formatINR(mrp)}
      </s>
      {pct > 0 && (
        <span
          className={`rounded-full bg-accent-tint px-1.5 py-px text-[11.5px] font-semibold text-accent-ink ${
            size === "sm" ? "text-[11px]" : ""
          }`}
        >
          {pct}% off
        </span>
      )}
    </p>
  );
}
