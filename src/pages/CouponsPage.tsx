import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Check, Copy, Lock, Ticket, TriangleAlert } from "lucide-react";
import { COUPONS } from "@/data/coupons";
import { evaluateCoupon, formatExpiry } from "@/domain/coupons";
import { bestOfferCode } from "@/domain/coupons";
import { useShoppingStore } from "@/store/shoppingStore";
import { computeTotals } from "@/domain/pricing";
import { formatINR } from "@/domain/money";

export default function CouponsPage() {
  const navigate = useNavigate();
  const items = useShoppingStore((s) => s.items);
  const appliedCouponCode = useShoppingStore((s) => s.appliedCouponCode);
  const applyCoupon = useShoppingStore((s) => s.applyCoupon);
  const subtotal = computeTotals(items, null).merchandiseSubtotal;

  const [manual, setManual] = useState("");
  const [manualError, setManualError] = useState<string | null>(null);
  const [appliedFlash, setAppliedFlash] = useState<string | null>(null);

  const best = bestOfferCode(COUPONS, subtotal);

  const eligible = COUPONS.filter((c) => {
    if (appliedCouponCode === c.code) return false;
    const r = evaluateCoupon(c.code, subtotal);
    return r.ok;
  });
  const unavailable = COUPONS.filter((c) => {
    if (appliedCouponCode === c.code) return false;
    const r = evaluateCoupon(c.code, subtotal);
    return !r.ok;
  });

  const handleApply = (code: string) => {
    const result = applyCoupon(code);
    if (result.ok) {
      setAppliedFlash(code);
      setManualError(null);
      // navigate back to the bag after a short confirmation beat
      window.setTimeout(() => {
        navigate("/bag");
      }, 700);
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
    const result = applyCoupon(code);
    if (result.ok) {
      setAppliedFlash(code.toUpperCase());
      setManualError(null);
      window.setTimeout(() => {
        navigate("/bag");
      }, 700);
    } else {
      setManualError(result.reason ?? "This coupon can't be applied.");
    }
  };

  return (
    <div className="pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-4">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Coupons</h1>
        <Link to="/bag" className="mono-label border-b border-ink pb-px hover:text-orange-ink">
          ← Back to bag
        </Link>
      </div>
      <p className="mt-3 max-w-lg text-sm text-ink-soft">
        One coupon per order. Applying a new one replaces the old. Discounts apply to the
        merchandise subtotal before delivery.
      </p>

      {/* manual entry */}
      <div className="mt-5 border-2 border-ink bg-card p-4">
        <label htmlFor="coupon-code" className="mono-label text-ink-soft">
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
            className="w-full max-w-xs border-2 border-ink bg-cream px-3 py-2 font-mono text-sm uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-soft/50"
          />
          <button
            onClick={handleManual}
            data-testid="coupon-apply-btn"
            className="border-2 border-ink bg-ink px-4 py-2 font-display text-sm font-bold text-cream shadow-hard-sm active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
          >
            Apply
          </button>
        </div>
        {manualError && (
          <p id="coupon-error" role="alert" className="mt-2 text-sm font-medium text-error-ink">
            {manualError}
          </p>
        )}
        {appliedFlash && (
          <p
            role="status"
            className="mt-2 text-sm font-medium text-success"
            data-testid="coupon-applied-flash"
          >
            <Check size={14} className="mr-1 inline" aria-hidden="true" />
            {appliedFlash} applied — taking you back to your bag…
          </p>
        )}
      </div>

      {appliedCouponCode && (
        <div
          className="mt-4 border-2 border-success/50 bg-success/10 p-3"
          data-testid="currently-applied"
        >
          <p className="text-sm font-medium text-success">
            <Check size={14} className="mr-1 inline" aria-hidden="true" />
            {appliedCouponCode} is applied to your bag.
          </p>
        </div>
      )}

      <CouponList
        title="Available now"
        coupons={eligible}
        subtotal={subtotal}
        bestCode={best?.code ?? null}
        appliedCode={appliedCouponCode}
        onApply={handleApply}
        emptyText="Nothing unlocked yet — add more to your bag to qualify."
      />
      {appliedCouponCode && (
        <CouponList
          title="Applied"
          coupons={COUPONS.filter((c) => c.code === appliedCouponCode)}
          subtotal={subtotal}
          bestCode={null}
          appliedCode={appliedCouponCode}
          onApply={handleApply}
          emptyText=""
        />
      )}
      <CouponList
        title="Unavailable"
        coupons={unavailable}
        subtotal={subtotal}
        bestCode={null}
        appliedCode={appliedCouponCode}
        onApply={handleApply}
        emptyText=""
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
  emptyText: string;
}

function CouponList({
  title,
  coupons,
  subtotal,
  bestCode,
  appliedCode,
  onApply,
  emptyText,
}: ListProps) {
  if (coupons.length === 0) return emptyText ? <SectionTitle>{title}</SectionTitle> : null;
  return (
    <section className="mt-8" aria-label={title}>
      <SectionTitle>{title}</SectionTitle>
      <ul className="mt-3 grid gap-4 sm:grid-cols-2">
        {coupons.map((c, i) => (
          <CouponTicket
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
      {coupons.length === 0 && emptyText && (
        <p className="text-sm text-ink-soft">{emptyText}</p>
      )}
    </section>
  );
}

function SectionTitle({ children }: { children: string }) {
  return <h2 className="mono-label border-b border-ink/20 pb-2 text-ink-soft">{children}</h2>;
}

function CouponTicket({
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

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable — non-critical */
    }
  };

  return (
    <motion.li
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.25 }}
      data-testid={`coupon-${coupon.code}`}
      className={`relative flex overflow-hidden border-2 border-ink ${unlocked ? "bg-card" : "bg-sand/70 opacity-80"}`}
    >
      {/* ticket stub */}
      <div
        className={`flex w-14 shrink-0 flex-col items-center justify-center gap-1 border-r-2 border-dashed py-4 ${
          unlocked ? "border-ink/40 bg-orange text-ink" : "border-ink/25 bg-muted text-ink-soft"
        }`}
      >
        <Ticket size={18} aria-hidden="true" />
        <span className="mono-label font-bold">
          {coupon.type === "flat" ? "FLAT" : `${coupon.value}%`}
        </span>
      </div>

      <div className="min-w-0 flex-1 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-mono text-sm font-bold tracking-wider">{coupon.code}</p>
            <h3 className="font-display text-base font-bold tracking-tight">{coupon.title}</h3>
          </div>
          {isBest && (
            <span
              className="mono-label bg-ink px-1.5 py-0.5 font-bold text-cream"
              data-testid="best-offer-badge"
            >
              Best offer
            </span>
          )}
          {isApplied && (
            <span className="mono-label bg-success px-1.5 py-0.5 font-bold text-cream">
              Applied
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-ink-soft">{coupon.description}</p>
        <p className="mono-label mt-2 text-ink-soft">
          Min. order {formatINR(coupon.minSubtotal)} · Expires {formatExpiry(coupon.expiry)}
        </p>

        <details className="mt-2 text-sm">
          <summary className="cursor-pointer select-none font-medium underline decoration-dotted underline-offset-2">
            Terms &amp; conditions
          </summary>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-ink-soft">
            {coupon.terms.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </details>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {unlocked || isApplied ? (
            <button
              onClick={() => onApply(coupon.code)}
              data-testid={`apply-${coupon.code}`}
              className="border-2 border-ink bg-ink px-4 py-1.5 font-display text-sm font-bold text-cream shadow-hard-sm active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              {isApplied ? "Applied ✓" : "Apply"}
            </button>
          ) : expired ? (
            <span
              className="flex items-center gap-1.5 text-sm font-medium text-error-ink"
              data-testid={`reason-${coupon.code}`}
            >
              <TriangleAlert size={14} aria-hidden="true" /> Expired on{" "}
              {formatExpiry(coupon.expiry)}
            </span>
          ) : (
            <span
              className="flex items-center gap-1.5 text-sm font-medium text-ink"
              data-testid={`reason-${coupon.code}`}
            >
              <Lock size={14} aria-hidden="true" />
              Add {formatINR(unlockRemaining)} more to unlock
            </span>
          )}
          <button
            onClick={copy}
            className="mono-label flex items-center gap-1 border-b border-ink pb-px hover:text-orange-ink"
            aria-label={`Copy code ${coupon.code}`}
          >
            {copied ? (
              <Check size={12} aria-hidden="true" />
            ) : (
              <Copy size={12} aria-hidden="true" />
            )}
            {copied ? "Copied" : "Copy code"}
          </button>
        </div>
      </div>
    </motion.li>
  );
}
