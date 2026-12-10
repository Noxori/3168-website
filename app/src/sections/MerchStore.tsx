import { useId, useMemo, useState } from "react";
import { PRODUCTS, type Product } from "@/data/content";
import JoinList from "@/components/JoinList";

/* ------------------------------------------------------------------ */
/* Filter model                                                        */
/* ------------------------------------------------------------------ */

type Category = "all" | Product["category"];
type Availability = "all" | Product["status"];
type Sort = "featured" | "price-asc" | "price-desc";

const CATEGORY_OPTIONS: { value: Category; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Apparel", label: "Apparel" },
  { value: "Vinyl", label: "Vinyl" },
];

const AVAILABILITY_OPTIONS: { value: Availability; label: string }[] = [
  { value: "all", label: "All" },
  { value: "in-stock", label: "In stock" },
  { value: "sold-out", label: "Sold out" },
];

const SORT_OPTIONS: { value: Sort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

/** Position of the red promo tile among the products (0-based). */
const PROMO_INDEX = 3;

const formatPrice = (value: number) => `$${value}`;

/* ------------------------------------------------------------------ */
/* Controls                                                            */
/* ------------------------------------------------------------------ */

const eyebrow = "font-sub text-[11px] font-bold uppercase tracking-[0.22em]";

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const labelId = useId();
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <span
        id={labelId}
        className={`${eyebrow} whitespace-nowrap text-white/70`}
      >
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={labelId}
        className="flex border border-coal-line"
      >
        {options.map(option => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={`min-h-[44px] flex-1 whitespace-nowrap px-4 font-sub text-[11px] font-bold uppercase tracking-[0.16em] transition-colors duration-200 focus-visible:relative focus-visible:z-10 sm:flex-none ${
                active
                  ? "bg-white text-black"
                  : "text-white/70 hover:bg-coal hover:text-white"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function SortSelect({
  value,
  onChange,
}: {
  value: Sort;
  onChange: (value: Sort) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <label
        htmlFor={id}
        className={`${eyebrow} whitespace-nowrap text-white/70`}
      >
        Sort by
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={e => onChange(e.target.value as Sort)}
          className="min-h-[44px] w-full cursor-pointer appearance-none border border-coal-line bg-black pl-4 pr-10 font-sub text-[11px] font-bold uppercase tracking-[0.16em] text-white transition-colors duration-200 hover:border-white/40 sm:w-auto"
        >
          {SORT_OPTIONS.map(option => (
            <option
              key={option.value}
              value={option.value}
              className="bg-black text-white"
            >
              {option.label}
            </option>
          ))}
        </select>
        <svg
          aria-hidden="true"
          viewBox="0 0 10 6"
          className="pointer-events-none absolute right-4 top-1/2 h-1.5 w-2.5 -translate-y-1/2 text-gold"
        >
          <path
            d="M1 1l4 4 4-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Tiles                                                               */
/* ------------------------------------------------------------------ */

function ProductCard({ item }: { item: Product }) {
  const soldOut = item.status === "sold-out";
  return (
    <article className="group relative flex h-full flex-col outline-offset-4 has-[a:focus-visible]:outline has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-gold">
      <div className="relative aspect-[4/5] overflow-hidden bg-coal">
        <img
          src={item.image}
          alt={item.alt}
          width={1024}
          height={1024}
          loading="lazy"
          decoding="async"
          className={`h-full w-full object-cover transition-transform duration-700 ease-out ${
            soldOut ? "opacity-45 grayscale" : "group-hover:scale-[1.03]"
          }`}
        />
        {(item.badge || soldOut) && (
          <div className="absolute left-3 top-3 flex gap-1.5">
            {item.badge && (
              <span className="bg-blood px-2 py-1.5 font-sub text-[11px] font-bold uppercase leading-none tracking-[0.18em] text-black">
                {item.badge}
              </span>
            )}
            {soldOut && (
              <span className="bg-white px-2 py-1.5 font-sub text-[11px] font-bold uppercase leading-none tracking-[0.18em] text-black">
                Sold out
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-start justify-between gap-4">
          <h3
            className={`font-sub text-[13px] font-bold uppercase leading-snug tracking-[0.08em] ${
              soldOut ? "text-white/70" : "text-white"
            }`}
          >
            <a
              href="#drop-list"
              className="decoration-gold decoration-1 underline-offset-[5px] transition-colors duration-200 after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-hover:text-gold group-hover:underline"
            >
              {item.name}
              {soldOut && <span className="sr-only"> (sold out)</span>}
            </a>
          </h3>
          <p
            className={`font-display shrink-0 text-2xl leading-none tabular-nums ${
              soldOut ? "text-white/60 line-through decoration-1" : "text-gold"
            }`}
          >
            {formatPrice(item.price)}
          </p>
        </div>
        <p className="mt-2 text-[13px] leading-relaxed text-white/70">
          {item.spec}
        </p>
        <p className="mt-auto pt-1 text-[13px] leading-relaxed text-white/60">
          {item.edition}
        </p>
      </div>
    </article>
  );
}

function PromoTile() {
  return (
    <aside
      aria-label="3168 Label merch division"
      className="flex h-full min-h-[360px] flex-col justify-between bg-blood p-6 sm:min-h-0 md:p-8"
    >
      <img
        src="/brand/logo-tag.png"
        alt="3168"
        width={383}
        height={221}
        className="h-auto w-36 brightness-0 invert md:w-44"
      />
      <div>
        <p className="font-display text-[2.6rem] leading-[0.92] text-white md:text-5xl">
          Built from concrete.
          <br />
          Worn worldwide.
        </p>
        <p className="mt-5 font-sub text-[11px] font-bold uppercase tracking-[0.16em] text-black">
          — 3168 Label · Merch Division
        </p>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

export default function MerchStore() {
  const [category, setCategory] = useState<Category>("all");
  const [availability, setAvailability] = useState<Availability>("all");
  const [sort, setSort] = useState<Sort>("featured");

  const items = useMemo(() => {
    const filtered = PRODUCTS.filter(
      item =>
        (category === "all" || item.category === category) &&
        (availability === "all" || item.status === availability)
    );
    if (sort === "price-asc")
      return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === "price-desc")
      return [...filtered].sort((a, b) => b.price - a.price);
    return filtered;
  }, [category, availability, sort]);

  const filtersActive = category !== "all" || availability !== "all";
  const reset = () => {
    setCategory("all");
    setAvailability("all");
    setSort("featured");
  };

  const promoAt = Math.min(PROMO_INDEX, items.length);

  return (
    <>
      {/* Page header */}
      <section aria-labelledby="merch-title" className="relative bg-black">
        <div className="mx-auto max-w-[1600px] px-5 pb-10 pt-16 md:px-10 md:pb-14 md:pt-24">
          <header>
            <h1
              id="merch-title"
              className="font-display text-[clamp(5rem,16vw,13rem)] leading-[0.8] text-white"
            >
              MERCH<span className="text-blood">.</span>
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-[15px] leading-relaxed text-white/70 md:mt-8 md:text-base">
              Drop 001. The first run is cut, printed and pressed — nothing
              ships until it's right. Prices are final; the drop opens to the
              list first, 48 hours before the store.
            </p>
          </header>
        </div>
      </section>

      {/* Store */}
      <section
        id="store"
        aria-labelledby="store-title"
        className="relative scroll-mt-24 border-t border-coal-line bg-black"
      >
        <div className="mx-auto max-w-[1600px] px-5 pb-20 pt-12 md:px-10 md:pb-28 md:pt-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
            <h2
              id="store-title"
              className="font-display text-[clamp(2.5rem,7vw,4.5rem)] leading-[0.85] text-white"
            >
              THE STORE<span className="text-blood">.</span>
            </h2>
            <p className={`${eyebrow} text-white/70 sm:pb-2 sm:text-right`}>
              <span className="tabular-nums">{PRODUCTS.length}</span> items —
              USD
            </p>
          </div>

          {/* Filter + sort */}
          <div
            role="search"
            aria-label="Filter and sort products"
            className="mt-10 flex flex-col gap-5 border-y border-coal-line py-5 lg:flex-row lg:items-center lg:gap-6"
          >
            <span className={`${eyebrow} hidden text-gold lg:inline`}>
              Filter
            </span>
            <Segmented
              label="Category"
              value={category}
              options={CATEGORY_OPTIONS}
              onChange={setCategory}
            />
            <Segmented
              label="Availability"
              value={availability}
              options={AVAILABILITY_OPTIONS}
              onChange={setAvailability}
            />
            <SortSelect value={sort} onChange={setSort} />
            <div className="flex items-center justify-between gap-4 lg:ml-auto">
              <p
                role="status"
                aria-live="polite"
                className="whitespace-nowrap font-sub text-[11px] font-bold uppercase tracking-[0.24em] text-gold"
              >
                <span className="tabular-nums">{items.length}</span>{" "}
                {items.length === 1 ? "product" : "products"}
              </p>
              {filtersActive && (
                <button
                  type="button"
                  onClick={reset}
                  className="min-h-[44px] px-1 font-sub text-[11px] font-bold uppercase tracking-[0.2em] text-white/60 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Grid */}
          {items.length === 0 ? (
            <div className="mt-12 border border-coal-line px-6 py-14 text-center">
              <p className="font-display text-4xl text-white">
                Nothing in that cut.
              </p>
              <p className="mt-3 text-sm text-white/60">
                No product matches both filters. The full drop is one tap away.
              </p>
              <button
                type="button"
                onClick={reset}
                className="mt-6 min-h-[44px] bg-gold px-6 font-sub text-[11px] font-bold uppercase tracking-[0.2em] text-black transition-colors hover:bg-gold-bright"
              >
                Show all products
              </button>
            </div>
          ) : (
            <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 md:mt-12 lg:grid-cols-4 lg:gap-y-14">
              {items.slice(0, promoAt).map(item => (
                <li key={item.id}>
                  <ProductCard item={item} />
                </li>
              ))}
              <li>
                <PromoTile />
              </li>
              {items.slice(promoAt).map(item => (
                <li key={item.id}>
                  <ProductCard item={item} />
                </li>
              ))}
            </ul>
          )}

          <p className="mt-10 text-[13px] leading-relaxed text-white/60">
            Numbered editions are never restocked. Sold-out lines belong to the
            crew allocation.
          </p>
        </div>
      </section>

      {/* Drop list */}
      <section
        id="drop-list"
        aria-labelledby="drop-list-title"
        className="relative scroll-mt-24 bg-black"
      >
        <div className="mx-auto max-w-[1600px] px-5 pb-24 md:px-10 md:pb-32">
          <div className="border border-coal-line bg-coal p-6 md:p-10">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center md:gap-10">
              <div className="md:col-span-5">
                <h2
                  id="drop-list-title"
                  className="font-display text-4xl text-white md:text-5xl"
                >
                  THE DROP LIST<span className="text-blood">.</span>
                </h2>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/65">
                  One email when Drop 001 opens, 48 hours before it goes public.
                  No restocks, no noise.
                </p>
              </div>
              <div className="md:col-span-7">
                <JoinList context="drop" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
