import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div
      className="flex flex-col items-center gap-3 px-6 py-24 text-center"
      data-testid="not-found"
    >
      <Compass size={40} aria-hidden="true" className="text-ink-soft" />
      <h1 className="font-display text-3xl font-bold tracking-tight">Lost in orbit</h1>
      <p className="max-w-sm text-sm text-ink-soft">
        This route doesn't exist. The store's five screens are: catalogue, bag, coupons,
        checkout and success.
      </p>
      <Link
        to="/"
        className="mt-1 border-2 border-ink bg-ink px-5 py-3 font-display text-sm font-bold text-cream shadow-hard-sm active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
      >
        Back to the catalogue
      </Link>
    </div>
  );
}
