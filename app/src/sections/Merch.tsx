import { useMemo, useState } from "react";
import { PRODUCTS, type Product } from "@/data/content";
import Reveal, { SectionTag } from "@/components/Reveal";
import JoinList from "@/components/JoinList";

const CATEGORIES = ["All", "Apparel", "Vinyl"] as const;
const AVAILABILITY = ["All", "In stock", "Sold out"] as const;
const SORTS = ["Featured", "Price: low to high", "Price: high to low"] as const;

type Category = (typeof CATEGORIES)[number];
type Availability = (typeof AVAILABILITY)[number];
type Sort = (typeof SORTS)[number];

function Select({
  label,
  value,
  options,
  onChange,
  id,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  id: string;
}) {
  return (
    <div className="flex items-center gap-3 border border-coal-line px-3 py-2.5 md:px-4">
      <label
        htmlFor={id}
        className="font-sub text-[9px] font-bold uppercase tracking-[0.28em] text-white/50"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="cursor-pointer appearance-none bg-transparent pr-5 font-sub text-[10px] font-bold uppercase tracking-[0.18em] text-white transition-colors hover:text-gold focus:outline-none focus-visible:text-gold"
        >
          {options.map((option) => (
            <option key={option} value={option} className="bg-black text-white">
              {option}
            </option>
          ))}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-[8px] text-gold"
        >
          ▾
        </span>
      </div>
    </div>
  );
}

function ProductCard({ item }: { item: Product }) {
  const soldOut = item.status === "sold-out";
  return (
    <article
      aria-label={`${item.name}, $${item.price}${soldOut ? ", sold out" : ""}`}
      className={`group relative flex h-full flex-col border border-coal-line bg-black transition-colors duration-500 ${
        soldOut ? "opacity-70" : "hover:border-gold/45"
      }`}
    >
      <div className="relative overflow-hidden">
        <img
          src={item.image}
          alt={item.alt}
          loading="lazy"
          className={`aspect-square w-full object-cover transition-transform duration-700 ease-out ${
            soldOut ? "grayscale-[0.5]" : "group-hover:scale-[1.04]"
          }`}
        />
        <div className="absolute left-3 top-3 flex gap-2">
          {item.badge && (
            <span className="bg-blood px-2 py-1 font-sub text-[9px] font-bold uppercase tracking-[0.22em] text-white">
              {item.badge}
            </span>
          )}
        </div>
        {soldOut && (
          <span className="absolute bottom-3 right-3 border border-white/40 bg-black/80 px-2.5 py-1 font-sub text-[9px] font-bold uppercase tracking-[0.25em] text-white/80 backdrop-blur-sm">
            Sold out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 md:p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-sub text-[11px] font-bold uppercase leading-snug tracking-[0.12em] text-white md:text-xs">
            <a
              href="#drop-list"
              className={`decoration-gold decoration-1 underline-offset-4 transition-colors duration-300 ${
                soldOut ? "text-white/70" : "hover:text-gold hover:underline"
              }`}
            >
              {item.name}
            </a>
          </h3>
          <span className="font-display shrink-0 text-xl leading-none text-gold tabular-nums md:text-2xl">
            ${item.price}
          </span>
        </div>
        <p className="mt-3 font-sub text-[10px] leading-relaxed tracking-[0.06em] text-white/60">
          {item.spec}
        </p>
        <p className="mt-auto pt-3 font-sub text-[9px] font-bold uppercase tracking-[0.22em] text-white/50">
          {item.edition}
        </p>
      </div>
    </article>
  );
}

function PromoTile() {
  return (
    <a
      href="#drop-list"
      className="group flex min-h-[280px] flex-col justify-between bg-blood p-6 transition-colors duration-300 hover:bg-[#e60d0d] md:p-8"
      aria-label="Drop 001 — join the list"
    >
      <img
        src="/brand/logo-tag.png"
        alt=""
        width={383}
        height={221}
        className="h-14 w-auto brightness-0 invert md:h-16"
      />
      <div>
        <p className="font-display text-3xl leading-[0.95] text-white md:text-4xl">
          BUILT FROM CONCRETE.
          <br />
          WORN WORLDWIDE.
        </p>
        <p className="mt-4 font-sub text-[9px] font-bold uppercase tracking-[0.3em] text-white/85">
          3168 Label · Merch Division
        </p>
        <span className="mt-6 inline-flex items-center gap-2 font-sub text-[10px] font-bold uppercase tracking-[0.24em] text-white underline decoration-white/50 underline-offset-4">
          Get the drop first
          <span aria-hidden="true">→</span>
        </span>
      </div>
    </a>
  );
}

export default function Merch() {
  const [category, setCategory] = useState<Category>("All");
  const [availability, setAvailability] = useState<Availability>("All");
  const [sort, setSort] = useState<Sort>("Featured");

  const items = useMemo(() => {
    const filtered = PRODUCTS.filter((item) => {
      const categoryOk = category === "All" || item.category === category;
      const availabilityOk =
        availability === "All" ||
        (availability === "In stock" && item.status === "in-stock") ||
        (availability === "Sold out" && item.status === "sold-out");
      return categoryOk && availabilityOk;
    });
    if (sort === "Price: low to high") return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === "Price: high to low") return [...filtered].sort((a, b) => b.price - a.price);
    return filtered;
  }, [category, availability, sort]);

  const cells: ({ kind: "item"; key: string; item: Product } | { kind: "promo"; key: string })[] = items.map(
    (item) => ({ kind: "item" as const, key: item.id, item }),
  );
  // the red promo tile sits inside the grid, after the third product
  cells.splice(Math.min(3, cells.length), 0, { kind: "promo", key: "promo" });

  return (
    <section id="merch" className="relative bg-black" aria-label="Merch">
      <div className="mx-auto max-w-[1600px] px-5 pb-24 pt-24 md:px-10 md:pb-32 md:pt-32">
        <SectionTag label="Drop 001" />

        <h1 className="font-display mt-8 text-[clamp(4rem,13vw,11rem)] leading-[0.82] text-white">
          MERCH<span className="text-blood">.</span>
        </h1>

        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <p className="max-w-xl text-sm leading-relaxed text-white/65 md:text-base">
            The first run is cut, printed and pressed — nothing ships until it's right.
            Prices are final; the drop opens to the list first, 48 hours before the store.
          </p>
          <p className="font-sub text-[11px] font-bold uppercase tracking-[0.28em] text-gold md:text-right">
            <span className="tabular-nums">{PRODUCTS.length}</span> items — USD
          </p>
        </div>

        {/* filter / sort */}
        <div className="mt-10 flex flex-col gap-3 border-y border-coal-line py-3 md:mt-14 md:flex-row md:items-center md:gap-4">
          <span className="font-sub text-[9px] font-bold uppercase tracking-[0.3em] text-gold">
            Filter
          </span>
          <div className="flex flex-wrap gap-2">
            <Select
              id="filter-category"
              label="Category"
              value={category}
              options={CATEGORIES}
              onChange={(v) => setCategory(v as Category)}
            />
            <Select
              id="filter-availability"
              label="Availability"
              value={availability}
              options={AVAILABILITY}
              onChange={(v) => setAvailability(v as Availability)}
            />
            <Select
              id="sort-by"
              label="Sort by"
              value={sort}
              options={SORTS}
              onChange={(v) => setSort(v as Sort)}
            />
          </div>
          <p
            aria-live="polite"
            className="font-sub text-[10px] font-bold uppercase tracking-[0.24em] text-gold md:ml-auto"
          >
            <span className="tabular-nums">{items.length}</span>{" "}
            {items.length === 1 ? "item" : "items"}
          </p>
        </div>

        {/* grid */}
        {items.length === 0 ? (
          <div className="mt-16 border border-coal-line p-10 text-center">
            <p className="font-display text-3xl text-white">NOTHING IN THAT CUT.</p>
            <p className="mt-3 text-sm text-white/60">
              Try another category or availability — the full drop is still on the table.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 md:mt-10 md:gap-6 lg:grid-cols-4">
            {cells.map((cell, i) => (
              <Reveal key={cell.key} as="div" delay={(i % 4) * 0.06} y={36}>
                {cell.kind === "promo" ? <PromoTile /> : <ProductCard item={cell.item} />}
              </Reveal>
            ))}
          </div>
        )}

        <div id="drop-list" className="mt-20 border border-coal-line p-6 md:mt-24 md:p-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center md:gap-10">
            <div className="md:col-span-5">
              <h2 className="font-display text-4xl text-white md:text-5xl">
                THE DROP LIST<span className="text-blood">.</span>
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/60">
                One email when Drop 001 opens, 48 hours before it goes public. No restocks,
                no noise.
              </p>
            </div>
            <div className="md:col-span-7">
              <JoinList context="drop" />
            </div>
          </div>
        </div>

        <p className="mt-10 font-sub text-[10px] font-bold uppercase tracking-[0.24em] text-white/50">
          Numbered editions are never restocked. Sold-out lines belong to the crew allocation.
        </p>
      </div>
    </section>
  );
}
