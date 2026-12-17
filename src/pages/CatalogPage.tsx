import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowDownUp, PackageOpen, Search, Sparkles, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { CATEGORIES, PRODUCTS, discountPercent, getProduct } from "@/data/products";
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

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroCenterY = useTransform(heroScroll, [0, 1], reduceMotion ? [0, 0] : [0, -48]);
  const heroSatLeftX = useTransform(heroScroll, [0, 1], reduceMotion ? [0, 0] : [0, -40]);
  const heroSatRightX = useTransform(heroScroll, [0, 1], reduceMotion ? [0, 0] : [0, 40]);

  const spotlightRef = useRef<HTMLElement>(null);
  const { scrollYProgress: spotlightScroll } = useScroll({
    target: spotlightRef,
    offset: ["start end", "end start"],
  });
  const ribbonX = useTransform(spotlightScroll, [0, 1], reduceMotion ? [0, 0] : [40, -140]);
  const spotlightImgY = useTransform(
    spotlightScroll,
    [0, 1],
    reduceMotion ? [0, 0] : [18, -18],
  );

  const sneaker = getProduct("velocity-runner") ?? PRODUCTS[0]!;
  const astro = getProduct("astro-designer-figurine") ?? PRODUCTS[0]!;
  const perfume = getProduct("midnight-eau-de-parfum") ?? PRODUCTS[0]!;
  const citrus = getProduct("citrus-energy-pack") ?? PRODUCTS[0]!;
  const headphones = getProduct("halo-anc-headphones") ?? PRODUCTS[0]!;
  const saturn = getProduct("miniature-saturn-sculpture") ?? PRODUCTS[0]!;

  useEffect(() => {
    if (!hasLoadedOnce) {
      const t = window.setTimeout(() => {
        hasLoadedOnce = true;
        setLoading(false);
      }, 350);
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
          p.category.toLowerCase().includes(q) ||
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

  const activeCategoryMeta =
    filter === "all" ? null : (CATEGORIES.find((c) => c.id === filter) ?? null);
  const filtered = filter !== "all" || query.trim() !== "" || sort !== "featured";

  const handleHeroPointer = (e: React.PointerEvent<HTMLElement>) => {
    if (reduceMotion || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    setHeroTilt({ x: nx * 24, y: ny * 16 });
  };

  return (
    <div className="pt-4 sm:pt-6">
      {/* ── Poster Collage Hero — sticker-editorial language from MEW / Khaosiki ── */}
      <section
        ref={heroRef}
        aria-label="Featured marketplace showcase"
        onPointerMove={handleHeroPointer}
        onPointerLeave={() => setHeroTilt({ x: 0, y: 0 })}
        className="poster-shadow relative mb-10 overflow-hidden rounded-[14px] border-2 border-border-strong bg-poster text-poster-ink sm:mb-14"
      >
        {/* Halftone dot texture + tilted accent blocks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: "radial-gradient(#14141a 1px, transparent 1px)",
            backgroundSize: "14px 14px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rotate-12 rounded-[36px] bg-poster-lime/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 -rotate-6 rounded-[40px] bg-poster-pink/60"
        />

        {/* Tape marquee strip */}
        <div
          aria-hidden="true"
          className="relative z-20 overflow-hidden border-b-2 border-poster-ink bg-poster-ink py-2"
        >
          <div className="tape-track">
            {[0, 1].map((n) => (
              <p
                key={n}
                className="code-label shrink-0 pr-8 whitespace-nowrap text-poster-lime uppercase"
              >
                ✹ 10 DEPARTMENTS · {PRODUCTS.length} OBJECTS · FREE DELIVERY ABOVE ₹999 ·
                EVERYTHING YOU LOVE · NOTHING ORDINARY · ✹ 10 DEPARTMENTS · {PRODUCTS.length}{" "}
                OBJECTS · FREE DELIVERY ABOVE ₹999 · EVERYTHING YOU LOVE · NOTHING ORDINARY ·
              </p>
            ))}
          </div>
        </div>

        {/* Poster head: sticker chips + giant rotated headline */}
        <div className="relative z-10 px-5 pt-5 sm:px-9 sm:pt-7">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.component, ease: EASE_EXPO }}
            className="flex flex-wrap items-center gap-2"
          >
            <motion.span
              whileHover={reduceMotion ? undefined : { rotate: 6, scale: 1.06 }}
              className="sticker-wiggle code-label inline-flex -rotate-3 items-center gap-1.5 rounded-[5px] border-2 border-poster-ink bg-poster-yellow px-2.5 py-1 font-bold uppercase shadow-[3px_3px_0_0_var(--color-poster-ink)]"
            >
              <Sparkles size={12} aria-hidden="true" /> NEW DROP · 2026
            </motion.span>
            <motion.span
              whileHover={reduceMotion ? undefined : { rotate: -5, scale: 1.06 }}
              className="code-label inline-flex rotate-2 items-center gap-1.5 rounded-[5px] border-2 border-poster-ink bg-white px-2.5 py-1 font-bold uppercase shadow-[3px_3px_0_0_var(--color-poster-ink)]"
            >
              10 DEPTS · {PRODUCTS.length} OBJECTS
            </motion.span>
            <motion.span
              whileHover={reduceMotion ? undefined : { rotate: -6, scale: 1.06 }}
              className="code-label hidden -rotate-2 items-center gap-1.5 rounded-[5px] border-2 border-poster-ink bg-poster-blue px-2.5 py-1 font-bold uppercase shadow-[3px_3px_0_0_var(--color-poster-ink)] sm:inline-flex"
            >
              MADE FOR CURIOUS PEOPLE
            </motion.span>
          </motion.div>

          <motion.h1
            initial={reduceMotion ? false : { opacity: 0, y: 26, rotate: 1.2 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: DURATION.hero, ease: EASE_EXPO, delay: 0.05 }}
            className="poster-title pointer-events-none relative z-0 mt-5 text-[clamp(3.1rem,12.5vw,9.5rem)] select-none"
          >
            <span className="block">DISCOVER</span>
            <span className="relative inline-block -rotate-2">
              <span className="absolute inset-0 -translate-x-1 translate-y-1 text-poster-ink/15">
                BEYOND
              </span>
              <span className="relative">BEYOND</span>
            </span>
            <span className="block text-right sm:pr-10">ORDINARY.</span>
          </motion.h1>
        </div>

        {/* Product collage stage */}
        <div className="relative z-10 mt-4 flex min-h-[360px] items-center justify-center px-4 pb-8 sm:min-h-[440px]">
          {/* Tilted paper frame behind the hero product */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.9, rotate: -3 }}
            animate={{ opacity: 1, scale: 1, rotate: -2 }}
            transition={{ duration: DURATION.hero, ease: EASE_EXPO, delay: 0.1 }}
            className="absolute top-1/2 left-1/2 aspect-square w-[min(78vw,380px)] -translate-x-1/2 -translate-y-1/2 rounded-[16px] border-2 border-poster-ink bg-white shadow-[10px_10px_0_0_var(--color-poster-ink)]"
            aria-hidden="true"
          >
            <div className="absolute inset-3 rounded-[10px] border border-poster-ink/20" />
            <span className="spin-slow absolute -top-6 -right-6 flex h-16 w-16 items-center justify-center rounded-full border-2 border-poster-ink bg-poster-yellow">
              <span className="poster-title text-[9px] leading-tight text-center text-poster-ink">
                SHOP
                <br />
                ALL
              </span>
            </span>
          </motion.div>

          {/* Orbital rings, now ink-on-paper */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.86 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: DURATION.hero, ease: EASE_EXPO, delay: 0.14 }}
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center text-poster-ink"
          >
            <OrbitalMark
              size={460}
              className="h-[280px] w-[280px] opacity-70 sm:h-[460px] sm:w-[460px]"
            />
          </motion.div>

          {/* Centerpiece sneaker, taped to the page */}
          <motion.div
            style={
              reduceMotion
                ? undefined
                : {
                    y: heroCenterY,
                    transform: `translate3d(${heroTilt.x}px, ${heroTilt.y}px, 0)`,
                    transition: "transform 200ms cubic-bezier(0.16, 1, 0.3, 1)",
                  }
            }
            className="relative z-20"
          >
            <motion.button
              type="button"
              onClick={() => setSheetProduct(sneaker)}
              aria-label={`Quick shop ${sneaker.name} — ₹3,499`}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.84, y: 20, rotate: -6 }}
              animate={
                reduceMotion
                  ? { opacity: 1 }
                  : { opacity: 1, scale: 1, y: [0, -10, 0], rotate: [-2, 1, -2] }
              }
              transition={
                reduceMotion
                  ? undefined
                  : {
                      opacity: { duration: DURATION.hero, ease: EASE_EXPO, delay: 0.12 },
                      scale: { duration: DURATION.hero, ease: EASE_EXPO, delay: 0.12 },
                      y: { duration: 4.4, repeat: Infinity, ease: "easeInOut" },
                      rotate: { duration: 5.6, repeat: Infinity, ease: "easeInOut" },
                    }
              }
              whileHover={reduceMotion ? undefined : { scale: 1.05, rotate: 0 }}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              className="group relative block w-[min(64vw,300px)] cursor-pointer rounded-full focus-visible:outline-accent lg:w-[340px]"
            >
              <img
                src={sneaker.image}
                alt={sneaker.imageAlt}
                width={800}
                height={800}
                fetchPriority="high"
                className="h-auto w-full object-contain [mask-image:radial-gradient(circle,black_56%,transparent_74%)] drop-shadow-[0_24px_24px_rgba(20,20,26,0.35)]"
              />
            </motion.button>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-4 top-2 hidden -rotate-12 rounded-[3px] border-2 border-poster-ink bg-poster-yellow px-2 py-0.5 font-display text-xs font-bold text-poster-ink shadow-[2px_2px_0_0_var(--color-poster-ink)] sm:block"
            >
              -27% OFF
            </span>
          </motion.div>

          {/* Satellite sticker products */}
          <HeroSatellite
            product={astro}
            label="TOYS"
            tone="pink"
            className="top-2 left-1 hidden md:block lg:left-4"
            scrollX={heroSatLeftX}
            tilt={{ x: heroTilt.x * -0.55, y: heroTilt.y * -0.55 }}
            delay={0.22}
            floatOffset={-7}
            reduceMotion={!!reduceMotion}
            onClick={() => setSheetProduct(astro)}
          />
          <HeroSatellite
            product={perfume}
            label="BEAUTY"
            tone="blue"
            className="top-3 right-1 hidden -rotate-2 md:block lg:right-4"
            scrollX={heroSatRightX}
            tilt={{ x: heroTilt.x * 0.65, y: heroTilt.y * -0.45 }}
            delay={0.28}
            floatOffset={8}
            reduceMotion={!!reduceMotion}
            onClick={() => setSheetProduct(perfume)}
          />
          <HeroSatellite
            product={citrus}
            label="FOOD"
            tone="yellow"
            className="bottom-3 left-3 hidden lg:block lg:left-10"
            scrollX={heroSatLeftX}
            tilt={{ x: heroTilt.x * -0.45, y: heroTilt.y * 0.6 }}
            delay={0.34}
            floatOffset={7}
            reduceMotion={!!reduceMotion}
            onClick={() => setSheetProduct(citrus)}
          />
          <HeroSatellite
            product={headphones}
            label="AUDIO"
            tone="lime"
            className="right-3 bottom-4 hidden rotate-2 lg:block lg:right-10"
            scrollX={heroSatRightX}
            tilt={{ x: heroTilt.x * 0.5, y: heroTilt.y * 0.55 }}
            delay={0.4}
            floatOffset={-8}
            reduceMotion={!!reduceMotion}
            onClick={() => setSheetProduct(headphones)}
          />
        </div>

        {/* Poster footer bar */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.component, ease: EASE_EXPO, delay: 0.25 }}
          className="relative z-30 flex flex-col items-start justify-between gap-4 border-t-2 border-poster-ink bg-white px-5 py-5 sm:flex-row sm:items-center sm:px-9"
        >
          <div>
            <p className="code-label font-bold text-poster-ink">
              CURATED ACROSS FASHION · SNEAKERS · TECH · BEAUTY · HOME · CURIOS
            </p>
            <p className="mt-1 max-w-lg text-sm leading-relaxed text-poster-ink/70">
              Ten creative departments in one kinetic storefront — from sculpted runners and
              smoked vetiver parfum to mechanical boards and brass desk artifacts.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setSheetProduct(sneaker)}
              className="inline-flex items-center gap-2 rounded-[6px] border-2 border-poster-ink bg-poster-lime px-5 py-3 font-display text-[15px] font-bold text-poster-ink shadow-[4px_4px_0_0_var(--color-poster-ink)] transition-all duration-150 hover:bg-poster-yellow hover:shadow-[6px_6px_0_0_var(--color-poster-ink)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_0_var(--color-poster-ink)]"
            >
              Shop Velocity Runner — ₹3,499
            </button>
            <a
              href="#collection"
              className="inline-flex items-center gap-2 rounded-[6px] border-2 border-poster-ink bg-poster px-5 py-3 font-display text-[15px] font-bold text-poster-ink shadow-[4px_4px_0_0_var(--color-poster-ink)] transition-all duration-150 hover:bg-white hover:shadow-[6px_6px_0_0_var(--color-poster-ink)]"
            >
              Explore {PRODUCTS.length} objects <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
        </motion.div>
      </section>

      {/* ── Scroll-Driven Cross-Category Tape & Curator Spotlight ── */}
      <section
        ref={spotlightRef}
        aria-label="Marketplace spotlight"
        className="mb-12 overflow-hidden rounded-[12px] border-2 border-border-strong bg-surface sm:mb-14"
      >
        <div className="overflow-hidden border-b-2 border-border-strong bg-poster-lime py-2">
          <motion.p
            style={{ x: ribbonX }}
            className="code-label whitespace-nowrap font-bold text-poster-ink uppercase"
          >
            FASHION · SNEAKERS · ELECTRONICS · BEAUTY &amp; FRAGRANCE · HOME &amp; LIVING · FOOD
            &amp; BEVERAGES · SPORTS &amp; FITNESS · TOYS &amp; COLLECTIBLES · ACCESSORIES ·
            UNUSUAL FINDS · FASHION · SNEAKERS · ELECTRONICS · BEAUTY
          </motion.p>
        </div>

        <div className="grid items-center gap-6 px-5 py-7 md:grid-cols-[1.2fr_0.8fr] sm:px-8">
          <div>
            <p className="code-label flex items-center gap-1.5 text-accent-ink">
              <Sparkles size={13} aria-hidden="true" /> CURATOR SPOTLIGHT // UNUSUAL FINDS
            </p>
            <h2 className="mt-2 font-display text-2xl leading-tight font-bold tracking-tight text-ink sm:text-3xl">
              {saturn.name} — Solid brushed brass in perpetual counterweighted balance.
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-secondary">
              {saturn.description} A tactile centrepiece designed to turn any shelf or studio
              desk into an exhibition.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button variant="ghost" size="sm" onClick={() => setSheetProduct(saturn)}>
                Select finish · ₹1,299
              </Button>
              <button
                type="button"
                onClick={() => {
                  setFilter("unusual");
                  document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="code-label text-accent-ink underline-offset-4 hover:underline"
              >
                VIEW UNUSUAL FINDS →
              </button>
            </div>
          </div>

          <motion.div
            style={{ y: spotlightImgY }}
            className="relative mx-auto w-full max-w-[280px]"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 rotate-3 rounded-[10px] border-2 border-poster-ink bg-poster-lime"
            />
            <div className="relative -rotate-2 overflow-hidden rounded-[10px] border-2 border-poster-ink bg-surface-muted shadow-[5px_5px_0_0_var(--color-poster-ink)]">
              <img
                src={saturn.image}
                alt={saturn.imageAlt}
                width={800}
                height={800}
                loading="lazy"
                className="aspect-square w-full object-cover"
              />
              <span className="code-label absolute bottom-2 left-2 -rotate-3 rounded-[4px] border-2 border-poster-ink bg-poster-yellow px-2 py-0.5 font-bold text-poster-ink">
                ₹1,299
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Interactive 10-Category Explorer & Collection Grid ── */}
      <div id="collection" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-border-strong pb-4">
          <div>
            <p className="code-label text-ink-muted">INTERACTIVE DEPARTMENT EXPLORER</p>
            <h2 className="poster-title mt-2 text-4xl text-ink sm:text-6xl">
              THE CURATED{" "}
              <span className="relative inline-block -rotate-1 text-[var(--color-lime)]">
                MARKETPLACE
              </span>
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

        {/* Visual Category Carousel / Explorer */}
        <div className="mt-5" data-testid="catalog-toolbar">
          <div
            className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
            role="group"
            aria-label="Browse by department"
          >
            <button
              type="button"
              onClick={() => setFilter("all")}
              aria-pressed={filter === "all"}
              className={`relative flex shrink-0 items-center gap-2.5 rounded-[6px] border-2 px-3.5 py-2 text-left transition-all duration-150 ${
                filter === "all"
                  ? "border-poster-ink text-poster-ink shadow-[3px_3px_0_0_var(--color-poster-ink)]"
                  : "border-border-subtle bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
              }`}
            >
              {filter === "all" && (
                <motion.span
                  layoutId="catalog-filter-pill"
                  transition={SPRING_CRISP}
                  className="absolute inset-0 z-0 rounded-[4px] bg-poster-lime"
                />
              )}
              <span className="relative z-10 font-display text-[13px] font-bold">All</span>
              <span
                className={`code-label relative z-10 rounded-[3px] px-1.5 py-px text-[11px] ${
                  filter === "all"
                    ? "bg-poster-ink text-poster"
                    : "bg-surface-muted text-ink-muted"
                }`}
              >
                {PRODUCTS.length}
              </span>
            </button>

            {CATEGORIES.map((cat) => {
              const active = filter === cat.id;
              const catCount = PRODUCTS.filter((p) => p.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilter(cat.id)}
                  aria-pressed={active}
                  data-testid={`cat-${cat.id}`}
                  className={`relative flex shrink-0 items-center gap-2.5 rounded-[6px] border-2 py-1.5 pr-3.5 pl-1.5 text-left transition-all duration-150 ${
                    active
                      ? "border-poster-ink text-poster-ink shadow-[3px_3px_0_0_var(--color-poster-ink)]"
                      : "border-border-subtle bg-surface text-ink-secondary hover:border-border-strong hover:text-ink"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-filter-pill"
                      transition={SPRING_CRISP}
                      className="absolute inset-0 z-0 rounded-[4px] bg-poster-lime"
                    />
                  )}
                  <img
                    src={cat.previewImage}
                    alt=""
                    aria-hidden="true"
                    width={40}
                    height={40}
                    className="relative z-10 h-8 w-8 rounded-[4px] border-2 border-poster-ink object-cover"
                  />
                  <span className="relative z-10 font-display text-[13px] font-semibold whitespace-nowrap">
                    {cat.label}
                  </span>
                  <span
                    className={`code-label relative z-10 rounded-[3px] px-1.5 py-px text-[11px] ${
                      active ? "bg-poster-ink text-poster" : "bg-surface-muted text-ink-muted"
                    }`}
                  >
                    {catCount}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Department Editorial Banner */}
          <AnimatePresence mode="wait">
            {activeCategoryMeta && (
              <motion.div
                key={activeCategoryMeta.id}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: DURATION.micro, ease: EASE_EXPO }}
                className="mt-3 flex items-center justify-between gap-4 rounded-[8px] border-2 border-poster-ink bg-poster px-4 py-3 text-poster-ink shadow-[4px_4px_0_0_var(--color-poster-ink)]"
                data-testid="category-banner"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border border-poster-ink"
                    style={{ backgroundColor: activeCategoryMeta.accent }}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-display text-sm font-bold">{activeCategoryMeta.label}</p>
                    <p className="text-xs text-poster-ink/70">{activeCategoryMeta.tagline}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className="code-label shrink-0 font-bold text-poster-ink underline-offset-4 hover:underline"
                >
                  ALL DEPARTMENTS
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Search & Sort Controls */}
          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative max-w-sm flex-1">
              <Search
                size={15}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search across all 10 departments"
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

            <div className="flex items-center gap-3">
              {filtered && (
                <button
                  onClick={() => {
                    setQuery("");
                    setFilter("all");
                    setSort("featured");
                  }}
                  className="text-[13px] font-medium text-accent-ink underline-offset-2 hover:underline"
                >
                  Clear all filters
                </button>
              )}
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
        </div>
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
            <li
              key={p.id}
              className={p.featured && !filtered ? "col-span-2 lg:col-span-2" : ""}
            >
              <ProductCard
                product={p}
                index={idx}
                featured={!!p.featured && !filtered}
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

interface SatelliteProps {
  product: Product;
  label: string;
  tone: "lime" | "pink" | "blue" | "yellow";
  className: string;
  scrollX: ReturnType<typeof useTransform<number, number>>;
  tilt: { x: number; y: number };
  delay: number;
  floatOffset: number;
  reduceMotion: boolean;
  onClick: () => void;
}

const SATELLITE_TONES: Record<SatelliteProps["tone"], string> = {
  lime: "bg-poster-lime",
  pink: "bg-poster-pink",
  blue: "bg-poster-blue",
  yellow: "bg-poster-yellow",
};

function HeroSatellite({
  product,
  label,
  tone,
  className,
  scrollX,
  tilt,
  delay,
  floatOffset,
  reduceMotion,
  onClick,
}: SatelliteProps) {
  return (
    <motion.div
      style={
        reduceMotion
          ? undefined
          : {
              x: scrollX,
              transform: `translate3d(${tilt.x}px, ${tilt.y}px, 0)`,
              transition: "transform 220ms cubic-bezier(0.16, 1, 0.3, 1)",
            }
      }
      className={`absolute z-20 ${className}`}
    >
      <motion.button
        type="button"
        onClick={onClick}
        initial={reduceMotion ? false : { opacity: 0, scale: 0.7, rotate: -6 }}
        animate={
          reduceMotion
            ? { opacity: 1 }
            : { opacity: 1, scale: 1, rotate: 0, y: [0, floatOffset, 0] }
        }
        whileHover={reduceMotion ? undefined : { scale: 1.06, rotate: 2 }}
        whileTap={reduceMotion ? undefined : { scale: 0.95 }}
        transition={
          reduceMotion
            ? undefined
            : {
                opacity: { duration: 0.5, ease: EASE_EXPO, delay },
                scale: { duration: 0.5, ease: EASE_EXPO, delay },
                rotate: { duration: 0.5, ease: EASE_EXPO, delay },
                y: { duration: 4.8 + delay * 2, repeat: Infinity, ease: "easeInOut" },
              }
        }
        className={`group flex items-center gap-2.5 rounded-[8px] border-2 border-poster-ink p-1.5 pr-3 text-poster-ink shadow-[4px_4px_0_0_var(--color-poster-ink)] transition-shadow hover:shadow-[7px_7px_0_0_var(--color-poster-ink)] ${SATELLITE_TONES[tone]}`}
      >
        <img
          src={product.image}
          alt=""
          aria-hidden="true"
          width={56}
          height={56}
          className="h-11 w-11 rounded-[5px] border-2 border-poster-ink object-cover transition-transform duration-300 group-hover:rotate-3 group-hover:scale-105"
        />
        <span className="text-left">
          <span className="sr-only">Quick view </span>
          <span className="code-label block text-[10px] font-bold text-poster-ink/70">
            {label}
          </span>
          <span className="block font-display text-xs font-bold text-poster-ink">
            {product.name}
          </span>
        </span>
      </motion.button>
    </motion.div>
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
          className="rounded-[10px] border-2 border-border-strong bg-surface"
          aria-hidden="true"
        >
          <div className="aspect-square animate-pulse rounded-t-[8px] bg-surface-muted" />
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
        Try a different term, or clear your filters to see all 10 departments.
      </p>
      <Button variant="quiet" onClick={onClear} className="mt-1">
        Clear filters
      </Button>
    </div>
  );
}
