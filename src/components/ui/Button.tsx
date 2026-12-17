import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "accent" | "ghost" | "quiet" | "danger";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  children: ReactNode;
}

const base =
  "inline-flex items-center justify-center gap-2 font-medium rounded-[10px] transition-[background-color,box-shadow,transform] duration-150 active:scale-[0.98] disabled:cursor-not-allowed";

const styles: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-night disabled:bg-ink/20 disabled:text-white/60",
  accent:
    "bg-accent-deep text-white hover:brightness-[1.08] shadow-[0_1px_2px_rgb(214_58_20/0.35)] disabled:bg-ink/10 disabled:text-ink/35 disabled:shadow-none",
  ghost: "bg-transparent text-ink border border-border-strong hover:border-ink disabled:opacity-40",
  quiet: "bg-surface-muted text-ink hover:bg-border-subtle disabled:opacity-40",
  danger: "bg-transparent text-error-ink hover:bg-error-tint disabled:opacity-40",
};

const sizes = {
  sm: "px-3 py-1.5 text-[13px]",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3.5 text-[15px]",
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
      className={`${base} ${sizes[size]} ${styles[variant]} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Loader2 size={17} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
