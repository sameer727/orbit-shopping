import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div
      className="flex flex-col items-center gap-3 px-6 py-24 text-center"
      data-testid="not-found"
    >
      <span
        aria-hidden="true"
        className="flex h-16 w-16 items-center justify-center rounded-full bg-surface shadow-card"
      >
        <Compass size={28} strokeWidth={1.6} className="text-ink-secondary" />
      </span>
      <h1 className="text-3xl font-semibold tracking-tight">Lost in orbit</h1>
      <p className="max-w-sm text-sm leading-relaxed text-ink-secondary">
        This route doesn't exist. The store's five screens are: catalogue, bag, coupons,
        checkout and success.
      </p>
      <Link
        to="/"
        className="mt-1 rounded-[4px] bg-ink px-5 py-3 font-display text-sm font-semibold text-canvas transition-colors hover:bg-white"
      >
        Back to the catalogue
      </Link>
    </div>
  );
}
