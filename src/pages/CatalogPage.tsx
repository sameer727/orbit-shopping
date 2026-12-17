import { useEffect, useMemo, useState } from "react";
import { ArrowDownUp, PackageOpen, Search, X, ArrowRight } from "lucide-react";
import { CATEGORIES, PRODUCTS, discountPercent } from "@/data/products";
import type { Product } from "@/types/product";
import ProductCard from "@/components/product/ProductCard";
import VariantSheet from "@/components/product/VariantSheet";
import Button from "@/components/ui/Button";

type SortKey = "featured" | "price-asc" | "price-desc" | "discount";
type FilterKey = "all" | (typeof CATEGORIES)[number]["id"];

const SORTS: { id: SortKey; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "discount", label: "Biggest discount" },
];

/** The catalogue shows a brief loading state on first visit only. */
let hasLoadedOnce = false;

export default function CatalogPage() {
  const [loading, setLoading] = useState(!hasLoadedOnce);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const [query, setQuery] = useState("");
  const [sheetProduct, setSheetProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (!hasLoadedOnce) {
      const t = window.setTimeout(() => {
        hasLoadedOnce = true;
        setLoading(false);
      }, 550);
      return () => window.clearTimeout(t);
    }
  }, []);

  const visible = useMemo(() => {
    let list = PRODUCTS.filter((p) => filter === "all" || p.category === filter);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }
    switch (sort) {
      case "price-asc":
        return [...list].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...list].sort((a, b) => b.price - a.price);
      case "discount":
        return [...list].sort(
          (a, b) => discountPercent(b.mrp, b.price) - discountPercent(a.mrp, a.price),
        );
      default:
        return list;
    }
  }, [filter, sort, query]);

  const filtered = filter !== "all" || query.trim() !== "" || sort !== "featured";

  return (
    <div className="pt-4 sm:pt-6">
      {/* ── Editorial hero: split type + lifestyle image, compact ── */}
      <section
        aria-label="Featured collection"
        className="mb-10 grid items-center gap-6 overflow-hidden rounded-2xl bg-surface shadow-card sm:mb-14 lg:grid-cols-[1.05fr_1fr]"
      >
        <div className="px-6 py-8 sm:px-10 sm:py-10">
          <p className="rise-in mb-3 flex items-center gap-2 text-[12.5px] font-medium tracking-wide text-accent-ink">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            The Everyday Setup — new season
          </p>
          <h1 className="rise-in-2 font-display text-4xl leading-[1.04] font-bold tracking-tight text-ink sm:text-5xl">
            Upgrade your everyday.
          </h1>
          <p className="rise-in-2 mt-3 max-w-md text-[15px] leading-relaxed text-ink-secondary">
            Considered technology for the spaces you work, create and live in — keyboards,
            audio and desk tools with nothing extra.
          </p>
          <div className="rise-in-3 mt-6">
            <a
              href="#collection"
              className="inline-flex items-center gap-2 rounded-[10px] bg-ink px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-night"
            >
              Explore the collection <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="relative h-44 self-stretch sm:h-56 lg:h-auto lg:min-h-[320px]">
          <img
            src="/products/hero-workspace.webp"
            alt="A styled desk with a compact mechanical keyboard, wireless mouse, laptop stand and slim desk lamp"
            width={1600}
            height={900}
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
      </section>

      {/* ── Collection toolbar ── */}
      <div id="collection" className="scroll-mt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-semibold tracking-tight">The collection</h2>
          <p className="text-sm text-ink-muted" aria-live="polite" data-testid="product-count">
            {loading ? "Loading…" : `${visible.length} ${visible.length === 1 ? "product" : "products"}`}
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center" data-testid="catalog-toolbar">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {(["all", ...CATEGORIES.map((c) => c.id)] as FilterKey[]).map((id) => {
              const label = id === "all" ? "All" : CATEGORIES.find((c) => c.id === id)!.label;
              const active = filter === id;
              return (
                <button
                  key={id}
                  onClick={() => setFilter(id)}
                  aria-pressed={active}
                  className={`shrink-0 rounded-full border px-4 py-2 text-[13px] font-medium transition-colors duration-150 ${
                    active
                      ? "border-ink bg-ink text-white"
                      : "border-border-subtle bg-surface text-ink-secondary hover:border-ink hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-1 items-center gap-2 sm:justify-end">
            <div className="relative max-w-60 flex-1">
              <Search
                size={15}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search gear"
                aria-label="Search products"
                data-testid="catalog-search"
                className="w-full rounded-full border border-border-subtle bg-surface py-2 pr-8 pl-9 text-sm placeholder:text-ink-muted focus:border-ink"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 text-ink-muted hover:text-ink"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="relative shrink-0">
              <ArrowDownUp
                size={13}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
              />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label="Sort products"
                data-testid="catalog-sort"
                className="appearance-none rounded-full border border-border-subtle bg-surface py-2 pr-8 pl-8 text-[13px] text-ink focus:border-ink"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filtered && (
          <button
            onClick={() => {
              setQuery("");
              setFilter("all");
              setSort("featured");
            }}
            className="mt-3 text-[13px] font-medium text-accent-ink underline-offset-2 hover:underline"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* ── Grid ── */}
      {loading ? (
        <SkeletonGrid />
      ) : visible.length === 0 ? (
        <EmptyResults onClear={() => { setQuery(""); setFilter("all"); }} />
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} onAdd={setSheetProduct} />
            </li>
          ))}
        </ul>
      )}

      <VariantSheet
        product={sheetProduct}
        open={sheetProduct !== null}
        onClose={() => setSheetProduct(null)}
      />
    </div>
  );
}

function SkeletonGrid() {
  return (
    <ul
      className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4"
      aria-label="Loading products"
      data-testid="catalog-skeleton"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <li key={i} className="rounded-card bg-surface shadow-card" aria-hidden="true">
          <div className="aspect-square animate-pulse rounded-t-card bg-surface-muted" />
          <div className="space-y-2 p-4">
            <div className="h-2 w-14 animate-pulse rounded bg-surface-muted" />
            <div className="h-3.5 w-3/4 animate-pulse rounded bg-surface-muted" />
            <div className="h-3.5 w-1/2 animate-pulse rounded bg-surface-muted" />
            <div className="h-9 w-full animate-pulse rounded-[10px] bg-surface-muted" />
          </div>
        </li>
      ))}
    </ul>
  );
}

function EmptyResults({ onClear }: { onClear: () => void }) {
  return (
    <div
      className="mt-6 flex flex-col items-center gap-3 rounded-card border border-dashed border-border-strong bg-surface px-6 py-16 text-center"
      data-testid="catalog-empty"
    >
      <PackageOpen size={36} aria-hidden="true" className="text-ink-muted" />
      <h3 className="text-lg font-semibold tracking-tight">Nothing matches that search</h3>
      <p className="max-w-sm text-sm text-ink-secondary">
        Try a different term, or clear your filters to see the full collection.
      </p>
      <Button variant="quiet" onClick={onClear} className="mt-1">
        Clear filters
      </Button>
    </div>
  );
}
