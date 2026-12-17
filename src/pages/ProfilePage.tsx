import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Heart, MapPin, Package, RotateCcw, Ticket, Truck, User } from "lucide-react";
import { ADDRESSES } from "@/data/addresses";
import { useShoppingStore } from "@/store/shoppingStore";
import { formatINR } from "@/domain/money";
import Button from "@/components/ui/Button";

export default function ProfilePage() {
  const demoProfile = useShoppingStore((s) => s.demoProfile);
  const updateProfile = useShoppingStore((s) => s.updateProfile);
  const wishlist = useShoppingStore((s) => s.wishlist);
  const orderHistory = useShoppingStore((s) => s.orderHistory);
  const customAddresses = useShoppingStore((s) => s.customAddresses);
  const selectedAddressId = useShoppingStore((s) => s.selectedAddressId);
  const selectAddress = useShoppingStore((s) => s.selectAddress);
  const resetDemoData = useShoppingStore((s) => s.resetDemoData);

  const [name, setName] = useState(demoProfile.name);
  const [handle, setHandle] = useState(demoProfile.handle);
  const [email, setEmail] = useState(demoProfile.email);
  const [savedFlash, setSavedFlash] = useState(false);

  const allAddresses = [...ADDRESSES, ...customAddresses];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || "Aarav Sharma",
      handle: handle.trim() || "@aarav.orbit",
      email: email.trim() || "aarav.demo@orbit.store",
    });
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1800);
  };

  return (
    <div className="pt-6 sm:pt-8" data-testid="profile-page">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border-subtle pb-4">
        <div>
          <p className="code-label text-accent-ink">DEMO MEMBER SPACE · NO LOGIN REQUIRED</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Profile
          </h1>
        </div>
        <Button variant="quiet" size="sm" onClick={resetDemoData} data-testid="reset-demo-btn">
          <RotateCcw size={14} aria-hidden="true" /> Reset demo data
        </Button>
      </div>

      {/* Quick stats & navigation shortcuts */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          to="/orders"
          className="rounded-card border border-border-subtle bg-surface p-4 transition-colors hover:border-accent"
        >
          <p className="code-label flex items-center gap-1.5 text-ink-muted">
            <Package size={13} className="text-accent-ink" aria-hidden="true" /> ORDERS
          </p>
          <p className="mt-2 font-display text-2xl font-bold">{orderHistory.length}</p>
          <p className="mt-0.5 text-xs text-ink-secondary">View order history →</p>
        </Link>

        <Link
          to="/track"
          className="rounded-card border border-border-subtle bg-surface p-4 transition-colors hover:border-accent"
        >
          <p className="code-label flex items-center gap-1.5 text-ink-muted">
            <Truck size={13} className="text-accent-ink" aria-hidden="true" /> TRACKING
          </p>
          <p className="mt-2 font-display text-2xl font-bold">
            {orderHistory[0]?.orderId ?? "Ready"}
          </p>
          <p className="mt-0.5 text-xs text-ink-secondary">Live 5-stage tracker →</p>
        </Link>

        <Link
          to="/wishlist"
          className="rounded-card border border-border-subtle bg-surface p-4 transition-colors hover:border-accent"
        >
          <p className="code-label flex items-center gap-1.5 text-ink-muted">
            <Heart size={13} className="text-accent-ink" aria-hidden="true" /> WISHLIST
          </p>
          <p className="mt-2 font-display text-2xl font-bold">{wishlist.length}</p>
          <p className="mt-0.5 text-xs text-ink-secondary">Saved objects →</p>
        </Link>

        <Link
          to="/coupons"
          className="rounded-card border border-border-subtle bg-surface p-4 transition-colors hover:border-accent"
        >
          <p className="code-label flex items-center gap-1.5 text-ink-muted">
            <Ticket size={13} className="text-accent-ink" aria-hidden="true" /> PASSES
          </p>
          <p className="mt-2 font-display text-2xl font-bold">6 Offers</p>
          <p className="mt-0.5 text-xs text-ink-secondary">Browse active passes →</p>
        </Link>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2 lg:items-start">
        {/* Identity editor */}
        <section className="rounded-card border border-border-subtle bg-surface p-5 shadow-card sm:p-6">
          <div className="flex items-center gap-3 border-b border-border-subtle pb-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent font-display text-lg font-bold text-canvas">
              <User size={20} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold">{demoProfile.name}</h2>
              <p className="code-label text-ink-muted">{demoProfile.handle}</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div>
              <label htmlFor="profile-name" className="code-label block text-ink-secondary">
                DISPLAY NAME
              </label>
              <input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-[4px] border border-border-strong bg-surface-elevated px-3.5 py-2.5 text-sm text-ink focus:border-accent"
              />
            </div>
            <div>
              <label htmlFor="profile-handle" className="code-label block text-ink-secondary">
                ORBIT HANDLE
              </label>
              <input
                id="profile-handle"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                className="mt-1.5 w-full rounded-[4px] border border-border-strong bg-surface-elevated px-3.5 py-2.5 text-sm text-ink focus:border-accent"
              />
            </div>
            <div>
              <label htmlFor="profile-email" className="code-label block text-ink-secondary">
                DEMO EMAIL (STORED LOCALLY ONLY)
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-[4px] border border-border-strong bg-surface-elevated px-3.5 py-2.5 text-sm text-ink focus:border-accent"
              />
            </div>
            <div className="flex items-center gap-3">
              <Button type="submit" variant="accent" data-testid="save-profile-btn">
                Save profile
              </Button>
              {savedFlash && (
                <span
                  role="status"
                  className="flex items-center gap-1 text-sm text-success-ink"
                >
                  <Check size={14} aria-hidden="true" /> Saved locally
                </span>
              )}
            </div>
          </form>
        </section>

        {/* Saved delivery addresses */}
        <section className="rounded-card border border-border-subtle bg-surface p-5 shadow-card sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-4">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold">
              <MapPin size={18} className="text-accent-ink" aria-hidden="true" /> Saved
              Addresses
            </h2>
            <span className="code-label text-ink-muted">SYNTHETIC DEMO</span>
          </div>

          <ul className="mt-4 space-y-3">
            {allAddresses.map((addr) => {
              const selected = addr.id === selectedAddressId;
              return (
                <li
                  key={addr.id}
                  className={`rounded-[6px] border p-4 transition-colors ${
                    selected ? "border-accent bg-accent-tint/30" : "border-border-subtle"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="code-label font-bold text-accent-ink uppercase">
                        {addr.label}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-ink">{addr.fullName}</p>
                      <p className="mt-0.5 text-xs text-ink-secondary">
                        {addr.line1}, {addr.city}, {addr.state} — {addr.pin}
                      </p>
                    </div>
                    <Button
                      variant={selected ? "accent" : "ghost"}
                      size="sm"
                      onClick={() => selectAddress(addr.id)}
                    >
                      {selected ? "Default" : "Set default"}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>

          {orderHistory.length > 0 && (
            <div className="mt-6 border-t border-border-subtle pt-4">
              <p className="code-label text-ink-muted">LATEST ORDER</p>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="font-semibold">{orderHistory[0]!.orderId}</span>
                <span className="tabular font-bold">
                  {formatINR(orderHistory[0]!.totals.payable)}
                </span>
                <Link
                  to={`/track/${orderHistory[0]!.orderId}`}
                  className="text-accent-ink hover:underline"
                >
                  Track →
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
