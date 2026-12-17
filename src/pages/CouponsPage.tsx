import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { BadgeCheck, Check, Lock, Ticket, TriangleAlert } from "lucide-react";
import { useShoppingStore } from "@/store/shoppingStore";
import { computeTotals } from "@/domain/pricing";
import { evaluateCoupon, formatExpiry } from "@/domain/coupons";
import { COUPONS } from "@/data/coupons";
import { formatINR } from "@/domain/money";
import Button from "@/components/ui/Button";

export default function CouponsPage() {
  const navigate = useNavigate();
  const items = useShoppingStore((s) => s.items);
  const appliedCouponCode = useShoppingStore((s) => s.appliedCouponCode);
  const applyCoupon = useShoppingStore((s) => s.applyCoupon);
  const subtotal = computeTotals(items, null).merchandiseSubtotal;

  const [manual, setManual] = useState("");
  const [manualError, setManualError] = useState<string | null>(null);
  const [appliedFlash, setAppliedFlash] = useState<string | null>(null);

  const evaluate = (code: string) => evaluateCoupon(code, subtotal);
  const eligible = COUPONS.filter((c) => appliedCouponCode !== c.code && evaluate(c.code).ok);
  const unavailable = COUPONS.filter(
    (c) => appliedCouponCode !== c.code && !evaluate(c.code).ok,
  );
  const appliedCoupon = COUPONS.find((c) => c.code === appliedCouponCode);

  const bestEligible = eligible.reduce<{ code: string; discount: number } | null>((best, c) => {
    const r = evaluate(c.code);
    if (!r.ok) return best;
    if (!best || r.discount > best.discount) best = { code: c.code, discount: r.discount };
    return best;
  }, null);

  const handleApply = (code: string) => {
    const result = applyCoupon(code);
    if (result.ok) {
      setAppliedFlash(code.toUpperCase());
      setManualError(null);
      window.setTimeout(() => navigate("/bag"), 700);
    } else {
      setManualError(result.reason ?? "This coupon can't be applied.");
    }
  };

  const handleManual = () => {
    const code = manual.trim();
    if (!code) {
      setManualError("Enter a coupon code first.");
      return;
    }
    handleApply(code);
  };

  return (
    <div className="pt-6 sm:pt-8">
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border-subtle pb-4">
        <div>
          <p className="code-label text-accent-ink">ACCESS PASSES</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Coupons
          </h1>
        </div>
        <Link
          to="/bag"
          className="text-sm font-medium text-ink-secondary underline-offset-2 hover:text-ink hover:underline"
        >
          ← Back to bag
        </Link>
      </div>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-secondary">
        One coupon per order — applying a new one replaces the old. Discounts apply to your
        merchandise subtotal.
        {subtotal > 0 && (
          <>
            {" "}
            Current subtotal: <strong className="text-ink">{formatINR(subtotal)}</strong>.
          </>
        )}
      </p>

      {/* manual entry */}
      <div className="mt-5 rounded-card border border-border-subtle bg-surface p-4 sm:p-5">
        <label htmlFor="coupon-code" className="text-[13px] font-medium text-ink-secondary">
          Have a code?
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="coupon-code"
            value={manual}
            onChange={(e) => {
              setManual(e.target.value);
              setManualError(null);
            }}
            onKeyDown={(e) => e.key === "Enter" && handleManual()}
            placeholder="e.g. LAUNCH15"
            aria-invalid={manualError ? true : undefined}
            aria-describedby={manualError ? "coupon-error" : undefined}
            data-testid="coupon-input"
            className="code-label w-full max-w-xs rounded-[4px] border border-border-strong bg-surface-elevated px-3.5 py-2.5 text-ink uppercase placeholder:normal-case placeholder:text-ink-muted focus:border-accent"
          />
          <Button onClick={handleManual} data-testid="coupon-apply-btn">
            Apply
          </Button>
        </div>
        {manualError && (
          <p id="coupon-error" role="alert" className="mt-2 text-sm font-medium text-error-ink">
            {manualError}
          </p>
        )}
        {appliedFlash && (
          <p
            role="status"
            className="mt-2 flex items-center gap-1.5 text-sm font-medium text-success-ink"
            data-testid="coupon-applied-flash"
          >
            <Check size={14} aria-hidden="true" />
            {appliedFlash} applied — taking you back to your bag…
          </p>
        )}
      </div>

      {appliedCoupon && (
        <div
          className="mt-4 flex items-center gap-2.5 rounded-card border border-success/25 bg-success-tint p-4 text-sm font-medium text-success-ink"
          data-testid="currently-applied"
        >
          <BadgeCheck size={17} aria-hidden="true" />
          {appliedCoupon.code} is applied to your bag.
        </div>
      )}

      <CouponList
        title="Available now"
        coupons={eligible}
        subtotal={subtotal}
        bestCode={bestEligible?.code ?? null}
        appliedCode={appliedCouponCode}
        onApply={handleApply}
      />
      {appliedCoupon && (
        <CouponList
          title="Applied"
          coupons={[appliedCoupon]}
          subtotal={subtotal}
          bestCode={null}
          appliedCode={appliedCouponCode}
          onApply={handleApply}
        />
      )}
      <CouponList
        title="Unavailable"
        coupons={unavailable}
        subtotal={subtotal}
        bestCode={null}
        appliedCode={appliedCouponCode}
        onApply={handleApply}
      />
    </div>
  );
}

interface ListProps {
  title: string;
  coupons: typeof COUPONS;
  subtotal: number;
  bestCode: string | null;
  appliedCode: string | null;
  onApply: (code: string) => void;
}

function CouponList({ title, coupons, subtotal, bestCode, appliedCode, onApply }: ListProps) {
  if (coupons.length === 0) return null;
  return (
    <section className="mt-8" aria-label={title}>
      <h2 className="border-b border-border-subtle pb-2 text-[13px] font-semibold tracking-wide text-ink-muted uppercase">
        {title}
      </h2>
      <ul className="mt-3 grid gap-4 sm:grid-cols-2">
        {coupons.map((c, i) => (
          <CouponCard
            key={c.code}
            coupon={c}
            index={i}
            subtotal={subtotal}
            isBest={c.code === bestCode}
            isApplied={c.code === appliedCode}
            onApply={onApply}
          />
        ))}
      </ul>
    </section>
  );
}

function CouponCard({
  coupon,
  index,
  subtotal,
  isBest,
  isApplied,
  onApply,
}: {
  coupon: (typeof COUPONS)[number];
  index: number;
  subtotal: number;
  isBest: boolean;
  isApplied: boolean;
  onApply: (code: string) => void;
}) {
  const evaluation = evaluateCoupon(coupon.code, subtotal);
  const unlocked = evaluation.ok;
  const unlockRemaining =
    !unlocked && "unlockRemaining" in evaluation ? evaluation.unlockRemaining : 0;
  const reason = !unlocked && "reason" in evaluation ? evaluation.reason : "";
  const expired = !unlocked && "reason" in evaluation && /expired/i.test(reason);
  const [copied, setCopied] = useState(false);

  const headline = coupon.type === "flat" ? formatINR(coupon.value) : `${coupon.value}% off`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable — non-critical */
    }
  };

  const accentCard = isBest || isApplied;

  return (
    <motion.li
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.25 }}
      data-testid={`coupon-${coupon.code}`}
      className={`ticket-notch-l ticket-notch-r relative overflow-hidden rounded-card border bg-surface ${
        accentCard ? "border-accent/60 shadow-pop" : "border-border-subtle"
      } ${!unlocked && !isApplied ? "bg-surface/70 opacity-90" : ""}`}
    >
      {isBest && (
        <span
          className="code-label absolute top-0 right-0 rounded-bl-[4px] bg-accent px-2.5 py-1 font-bold tracking-wide text-canvas uppercase"
          data-testid="best-offer-badge"
        >
          Best offer
        </span>
      )}
      {isApplied && (
        <span className="code-label absolute top-0 right-0 rounded-bl-[4px] bg-success px-2.5 py-1 font-bold tracking-wide text-canvas uppercase">
          Applied
        </span>
      )}

      <div className="flex">
        {/* discount headline block */}
        <div
          className={`flex w-28 shrink-0 flex-col items-center justify-center gap-1 border-r border-dashed px-2 py-5 text-center ${
            accentCard
              ? "border-accent/40 bg-accent-tint"
              : "border-border-strong bg-surface-muted"
          }`}
        >
          <span
            className={`font-display text-xl leading-tight font-bold tracking-tight ${
              unlocked || isApplied ? "text-accent-ink" : "text-ink-secondary"
            }`}
          >
            {headline}
          </span>
          <span className="code-label flex items-center gap-1 text-[10px] text-ink-muted uppercase">
            <Ticket size={11} aria-hidden="true" /> pass
          </span>
        </div>

        <div className="min-w-0 flex-1 p-4">
          <p className="code-label font-semibold text-ink">{coupon.code}</p>
          <h3 className="mt-0.5 text-[15px] font-semibold tracking-tight">{coupon.title}</h3>
          <p className="mt-0.5 text-[13px] leading-snug text-ink-secondary">
            {coupon.description}
          </p>
          <p className="mt-1.5 text-[12px] text-ink-muted">
            Min. order {formatINR(coupon.minSubtotal)} · Expires {formatExpiry(coupon.expiry)}
          </p>

          <details className="mt-1.5 text-[13px]">
            <summary className="cursor-pointer font-medium text-ink-secondary underline decoration-dotted underline-offset-2 select-none">
              Terms &amp; conditions
            </summary>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[12.5px] text-ink-muted">
              {coupon.terms.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </details>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            {unlocked || isApplied ? (
              <Button
                variant={accentCard ? "accent" : "primary"}
                size="sm"
                onClick={() => onApply(coupon.code)}
                data-testid={`apply-${coupon.code}`}
              >
                {isApplied ? "Applied ✓" : "Apply"}
              </Button>
            ) : expired ? (
              <span
                className="flex items-center gap-1.5 text-[13px] font-medium text-error-ink"
                data-testid={`reason-${coupon.code}`}
              >
                <TriangleAlert size={13} aria-hidden="true" /> Expired on{" "}
                {formatExpiry(coupon.expiry)}
              </span>
            ) : (
              <span
                className="flex items-center gap-1.5 text-[13px] font-medium text-ink"
                data-testid={`reason-${coupon.code}`}
              >
                <Lock size={13} aria-hidden="true" />
                Add {formatINR(unlockRemaining)} more to unlock
              </span>
            )}
            <button
              onClick={copy}
              className="text-[13px] font-medium text-ink-secondary underline-offset-2 hover:text-ink hover:underline"
              aria-label={`Copy code ${coupon.code}`}
            >
              {copied ? "Copied ✓" : "Copy code"}
            </button>
          </div>
        </div>
      </div>
    </motion.li>
  );
}
