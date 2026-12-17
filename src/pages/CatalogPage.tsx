import { useEffect, useMemo, useState } from "react";
import { ArrowDownUp, PackageOpen, Search, X } from "lucide-react";
import { CATEGORIES, PRODUCTS, discountPercent } from "@/data/products";
import type { Product } from "@/types/product";
import ProductCard from "@/components/product/ProductCard";
import VariantSheet from "@/components/product/VariantSheet";

type SortKey = "featured" | "price-asc" | "price-desc" | "discount";
type FilterKey = "all" | (typeof CATEGORIES)[number]["id"];

const SORTS: { id: SortKey; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low → high" },
  { id: "price-desc", label: "Price: high → low" },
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

  return (
    <div className="pt-6">
      {/* compact editorial intro — products stay immediately visible */}
      <div className="mb-6 border-b-2 border-ink pb-6">
        <p className="mono-label text-orange-ink">Catalogue — 12 objects, small batch</p>
        <h1 className="mt-1 max-w-2xl font-display text-4xl font-bold leading-[1.02] tracking-tight sm:text-5xl">
          Gear for your everyday universe<span className="text-orange">.</span>
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
          Keyboards, audio and desk tools for people who stare at screens and like nice things.
          Designed in Bengaluru, shipped everywhere.
        </p>
      </div>

      {/* filter / search / sort toolbar */}
      <div className="mb-6 flex flex-col gap-3" data-testid="catalog-toolbar">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {(["all", ...CATEGORIES.map((c) => c.id)] as FilterKey[]).map((id) => {
            const label = id === "all" ? "All" : CATEGORIES.find((c) => c.id === id)!.label;
            const active = filter === id;
            return (
              <button
                key={id}
                onClick={() => setFilter(id)}
                aria-pressed={active}
                className={`mono-label shrink-0 border-2 px-3 py-2 transition-colors ${
                  active ? "border-ink bg-ink text-cream" : "border-ink bg-card hover:bg-sand"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:max-w-64">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search gear…"
              aria-label="Search products"
              data-testid="catalog-search"
              className="w-full border-2 border-ink bg-card py-2 pl-9 pr-8 text-sm placeholder:text-ink-soft/60"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-soft hover:text-ink"
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="relative">
            <ArrowDownUp
              size={14}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="Sort products"
              data-testid="catalog-sort"
              className="appearance-none border-2 border-ink bg-card py-2 pl-8 pr-8 font-mono text-xs uppercase tracking-wider"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <p
            className="mono-label ml-auto text-ink-soft"
            aria-live="polite"
            data-testid="product-count"
          >
            {loading
              ? "Loading…"
              : `${visible.length} ${visible.length === 1 ? "item" : "items"}`}
          </p>
        </div>
      </div>

      {loading ? (
        <SkeletonGrid />
      ) : visible.length === 0 ? (
        <EmptyResults
          onClear={() => {
            setQuery("");
            setFilter("all");
          }}
        />
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((p, i) => (
            <li key={p.id}>
              <ProductCard product={p} index={i} onAdd={setSheetProduct} />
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
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      aria-label="Loading products"
      data-testid="catalog-skeleton"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <li key={i} className="border-2 border-ink/20 bg-card" aria-hidden="true">
          <div className="aspect-4/5 animate-pulse bg-sand" />
          <div className="space-y-2 p-4">
            <div className="h-2 w-16 animate-pulse bg-sand" />
            <div className="h-4 w-3/4 animate-pulse bg-sand" />
            <div className="h-4 w-1/2 animate-pulse bg-sand" />
            <div className="h-9 w-full animate-pulse bg-sand" />
          </div>
        </li>
      ))}
    </ul>
  );
}

function EmptyResults({ onClear }: { onClear: () => void }) {
  return (
    <div
      className="flex flex-col items-center gap-3 border-2 border-dashed border-ink/40 px-6 py-16 text-center"
      data-testid="catalog-empty"
    >
      <PackageOpen size={40} aria-hidden="true" className="text-ink-soft" />
      <h2 className="font-display text-xl font-bold tracking-tight">Nothing in this orbit</h2>
      <p className="max-w-sm text-sm text-ink-soft">
        No products match your search or filter. Try a different term, or clear both.
      </p>
      <button
        onClick={onClear}
        className="mt-1 border-2 border-ink bg-card px-4 py-2 font-display text-sm font-bold shadow-hard-sm active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
      >
        Clear filters
      </button>
    </div>
  );
}
