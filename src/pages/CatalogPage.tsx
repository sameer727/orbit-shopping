import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownUp, ArrowDown, PackageOpen, Search, X } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { CATEGORIES, PRODUCTS, discountPercent } from "@/data/products";
import type { Product } from "@/types/product";
import ProductCard from "@/components/product/ProductCard";
import VariantSheet from "@/components/product/VariantSheet";
import OrbitalMark from "@/components/motion/OrbitalMark";
import Button from "@/components/ui/Button";
import { DURATION, EASE_EXPO, SPRING_CRISP } from "@/motion/tokens";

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
  const [heroTilt, setHeroTilt] = useState({ x: 0, y: 0 });
  const reduceMotion = useReducedMotion();

  const spotlightRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: spotlightRef,
    offset: ["start end", "end start"],
  });
  const spotlightTextX = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? [0, 0] : [-24, 24],
  );
  const spotlightImgY = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? [0, 0] : [18, -18],
  );

  const flagship = PRODUCTS.find((p) => p.id === "halo-anc-headphones") ?? PRODUCTS[0]!;
  const keyboard = PRODUCTS.find((p) => p.id === "k75-mechanical-keyboard") ?? PRODUCTS[0]!;

  useEffect(() => {
    if (!hasLoadedOnce) {
      const t = window.setTimeout(() => {
        hasLoadedOnce = true;
        setLoading(false);
      }, 450);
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

  const handleHeroPointer = (e: React.PointerEvent<HTMLElement>) => {
    if (reduceMotion || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    setHeroTilt({ x: nx * 18, y: ny * 14 });
  };

  return (
    <div className="pt-4 sm:pt-6">
      {/* ── V3 Sculptural Exhibition Hero: Monumental Overlapping Poster Composition ── */}
      <section
        aria-label="Featured collection"
        onPointerMove={handleHeroPointer}
        onPointerLeave={() => setHeroTilt({ x: 0, y: 0 })}
        className="relative mb-12 overflow-hidden rounded-card border border-border-subtle bg-night px-5 py-7 shadow-elevated sm:mb-16 sm:px-10 sm:py-10"
      >
        {/* Subtle radial accent glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/15 blur-[120px]"
        />

        {/* Top technical telemetry bar */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.component, ease: EASE_EXPO }}
          className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3.5"
        >
          <p className="code-label flex items-center gap-2 text-accent-ink">
            <span className="inline-block h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
            ORBIT EXHIBITION // SEASON 03
          </p>
          <p className="code-label text-ink-muted">HALO ANC · 40MM TITANIUM · 42H</p>
        </motion.div>

        {/* Central layered poster stage: giant full-width type BEHIND overlapping headphones + orbital trajectory */}
        <div className="relative flex flex-col items-center justify-center py-6 sm:min-h-[450px] sm:py-10">
          {/* Monumental background typography */}
          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.hero, ease: EASE_EXPO, delay: 0.06 }}
            className="pointer-events-none relative z-0 text-center font-display text-[clamp(3.1rem,12.5vw,9.8rem)] leading-[0.84] font-bold tracking-[-0.045em] text-ink uppercase select-none"
          >
            <span className="block">OBJECTS</span>
            <span className="block text-accent">IN MOTION.</span>
          </motion.h1>

          {/* Tilted Orbital trajectory */}
          <motion.div
            initial={{ opacity: 0, scale: 0.86 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: DURATION.hero, ease: EASE_EXPO, delay: 0.16 }}
            className="pointer-events-none relative z-10 mt-2 flex items-center justify-center text-ink sm:absolute sm:inset-0 sm:mt-0"
          >
            <OrbitalMark size={420} className="h-[240px] w-[240px] sm:h-[420px] sm:w-[420px]" />

            {/* Overlapping sculptural flagship product with soft radial edge fade */}
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 16, rotate: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
              transition={{ duration: DURATION.hero, ease: EASE_EXPO, delay: 0.12 }}
              style={
                reduceMotion
                  ? undefined
                  : {
                      transform: `translate3d(${heroTilt.x}px, ${heroTilt.y}px, 0)`,
                      transition: "transform 220ms cubic-bezier(0.16, 1, 0.3, 1)",
                    }
              }
              className="pointer-events-none absolute w-[195px] sm:w-[270px] lg:w-[300px]"
            >
              <img
                src="/products/hero-orbit-v3.webp"
                alt="Halo ANC wireless over-ear headphones in matte obsidian with signal orange hinge ring"
                width={1200}
                height={1200}
                fetchPriority="high"
                className="h-auto w-full object-contain [mask-image:radial-gradient(circle,black_52%,transparent_74%)] drop-shadow-[0_24px_44px_rgba(0,0,0,0.9)]"
              />
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom editorial anchor bar: subtitle + primary CTA */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.component, ease: EASE_EXPO, delay: 0.28 }}
          className="relative z-20 flex flex-col items-start justify-between gap-4 border-t border-border-subtle pt-5 sm:flex-row sm:items-center"
        >
          <div>
            <p className="code-label text-ink-muted">01 / DESIGNED TO MOVE YOU</p>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-ink-secondary">
              Precision-machined audio, tactile keyboards, and modular desk instruments built
              for the space you create in.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="accent" size="lg" onClick={() => setSheetProduct(flagship)}>
              Shop Halo ANC — ₹4,999
            </Button>
            <a
              href="#collection"
              className="inline-flex items-center gap-2 rounded-[4px] border border-border-strong bg-surface/80 px-5 py-3.5 font-display text-[15px] font-semibold text-ink transition-colors hover:border-ink hover:bg-surface-elevated"
            >
              Explore 12 objects <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
        </motion.div>
      </section>

      {/* ── Scroll-Driven Editorial Spotlight ── */}
      <section
        ref={spotlightRef}
        aria-label="Design spotlight"
        className="mb-12 overflow-hidden rounded-card border border-border-subtle bg-surface px-5 py-7 sm:mb-16 sm:px-8 sm:py-9"
      >
        <div className="grid items-center gap-6 md:grid-cols-[1.2fr_0.8fr]">
          <motion.div style={{ x: spotlightTextX }}>
            <p className="code-label text-accent-ink">SPOTLIGHT // DESK ARCHITECTURE</p>
            <h2 className="mt-2 font-display text-2xl leading-tight font-bold tracking-tight text-ink sm:text-3xl">
              {keyboard.name} — Gasket-mounted aluminium, zero flex.
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-secondary">
              {keyboard.description} Built to anchor the desk with quiet acoustic precision.
            </p>
            <div className="mt-4 flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => setSheetProduct(keyboard)}>
                Select colour · ₹4,499
              </Button>
              <span className="code-label text-ink-muted">4 FINISHES AVAILABLE</span>
            </div>
          </motion.div>
          <motion.div
            style={{ y: spotlightImgY }}
            className="overflow-hidden rounded-[4px] border border-border-subtle bg-surface-muted"
          >
            <img
              src={keyboard.image}
              alt={keyboard.imageAlt}
              width={800}
              height={500}
              loading="lazy"
              className="aspect-[16/10] w-full object-cover"
            />
          </motion.div>
        </div>
      </section>

      {/* ── Collection Heading & Animated Filter Toolbar ── */}
      <div id="collection" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border-subtle pb-4">
          <div>
            <p className="code-label text-ink-muted">CATALOGUE INDEX</p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              THE EVERYDAY COLLECTION
            </h2>
          </div>
          <p
            className="code-label rounded-[3px] border border-border-subtle bg-surface px-2.5 py-1 text-ink-secondary"
            aria-live="polite"
            data-testid="product-count"
          >
            {loading
              ? "LOADING…"
              : `${visible.length} ${visible.length === 1 ? "product" : "products"}`}
          </p>
        </div>

        <div
          className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center"
          data-testid="catalog-toolbar"
        >
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {(["all", ...CATEGORIES.map((c) => c.id)] as FilterKey[]).map((id) => {
              const label = id === "all" ? "All" : CATEGORIES.find((c) => c.id === id)!.label;
              const active = filter === id;
              return (
                <button
                  key={id}
                  onClick={() => setFilter(id)}
                  aria-pressed={active}
                  className={`relative shrink-0 rounded-[4px] border px-4 py-2 text-[13px] font-semibold transition-colors duration-150 ${
                    active
                      ? "border-accent text-canvas"
                      : "border-border-subtle bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-filter-pill"
                      transition={SPRING_CRISP}
                      className="absolute inset-0 -z-0 rounded-[3px] bg-accent"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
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
                className="w-full rounded-[4px] border border-border-subtle bg-surface py-2 pr-8 pl-9 text-sm text-ink placeholder:text-ink-muted focus:border-accent"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-ink-muted hover:text-ink"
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
                className="appearance-none rounded-[4px] border border-border-subtle bg-surface py-2 pr-8 pl-8 text-[13px] text-ink focus:border-accent"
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
        <EmptyResults
          onClear={() => {
            setQuery("");
            setFilter("all");
          }}
        />
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((p, idx) => (
            <li key={p.id} className={idx === 0 && !filtered ? "col-span-2 lg:col-span-2" : ""}>
              <ProductCard
                product={p}
                index={idx}
                featured={idx === 0 && !filtered}
                onAdd={setSheetProduct}
              />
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
        <li
          key={i}
          className="rounded-card border border-border-subtle bg-surface shadow-card"
          aria-hidden="true"
        >
          <div className="aspect-square animate-pulse rounded-t-card bg-surface-muted" />
          <div className="space-y-2 p-4">
            <div className="h-2 w-14 animate-pulse rounded bg-surface-muted" />
            <div className="h-3.5 w-3/4 animate-pulse rounded bg-surface-muted" />
            <div className="h-3.5 w-1/2 animate-pulse rounded bg-surface-muted" />
            <div className="h-9 w-full animate-pulse rounded-[4px] bg-surface-muted" />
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
      <h3 className="font-display text-lg font-bold tracking-tight">
        Nothing matches that search
      </h3>
      <p className="max-w-sm text-sm text-ink-secondary">
        Try a different term, or clear your filters to see the full collection.
      </p>
      <Button variant="quiet" onClick={onClear} className="mt-1">
        Clear filters
      </Button>
    </div>
  );
}
