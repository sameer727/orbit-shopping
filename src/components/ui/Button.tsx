import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "accent" | "ghost" | "danger";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "md" | "lg";
  loading?: boolean;
  children: ReactNode;
}

const styles: Record<Variant, string> = {
  primary:
    "bg-ink text-cream border-2 border-ink hover:bg-ink-soft disabled:bg-ink/30 disabled:border-ink/30",
  accent:
    "bg-orange text-ink border-2 border-ink hover:brightness-105 disabled:bg-muted disabled:text-ink/40 disabled:border-ink/20",
  ghost:
    "bg-transparent text-ink border-2 border-ink hover:bg-sand disabled:border-ink/20 disabled:text-ink/30",
  danger:
    "bg-transparent text-error-ink border-2 border-error/60 hover:bg-error/10 disabled:opacity-40",
};

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className = "",
  children,
  disabled,
  ...rest
}: Props) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-display font-bold tracking-tight transition-[filter,background-color,transform,box-shadow] active:translate-x-[1px] active:translate-y-[1px] disabled:cursor-not-allowed disabled:shadow-none ${
        size === "lg" ? "px-6 py-3 text-base" : "px-4 py-2 text-sm"
      } ${styles[variant]} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
