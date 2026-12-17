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
  const priceCls = size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-lg";
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 gap-y-0.5 ${className}`}>
      <span className={`font-display font-bold tracking-tight ${priceCls}`}>
        {formatINR(price)}
      </span>
      <s className={`text-ink-soft/80 ${size === "sm" ? "text-xs" : "text-sm"}`}>
        {formatINR(mrp)}
      </s>
      <span
        className={`mono-label bg-orange px-1 py-px font-bold text-ink ${
          size === "sm" ? "text-[0.625rem]" : ""
        }`}
      >
        {pct}% off
      </span>
    </p>
  );
}
