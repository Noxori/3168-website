import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { PRODUCTS, type Product } from "@/data/content";
import JoinList from "@/components/JoinList";

/* ------------------------------------------------------------------ */
/*  Model                                                              */
/* ------------------------------------------------------------------ */

type Filter = "all" | "Apparel" | "Vinyl" | "archive";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All items" },
  { value: "Apparel", label: "Apparel" },
  { value: "Vinyl", label: "Vinyl" },
  { value: "archive", label: "Archive" },
];

const INTRO_KEY = "3168-store-intro";

const label = "font-sub text-[11px] font-bold uppercase tracking-[0.26em]";

/* ------------------------------------------------------------------ */
/*  Product                                                            */
/* ------------------------------------------------------------------ */

function ProductCard({ item }: { item: Product }) {
  const soldOut = item.status === "sold-out";
  return (
    <article
      aria-label={`${item.name}, $${item.price}${soldOut ? ", sold out" : ""}`}
      className="group relative flex flex-col items-center"
    >
      {/* the object sits in the room: soft radial glow, drop shadow, no card */}
      <div className="relative w-full">
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-full blur-2xl transition-opacity duration-500 ${
            soldOut
              ? "opacity-20"
              : "bg-[radial-gradient(circle_at_50%_45%,rgba(212,175,55,0.22),transparent_62%)] opacity-60 group-hover:opacity-100 group-focus-within:opacity-100"
          }`}
        />
        <a
          href="#drop-list"
          className="relative block overflow-hidden"
          tabIndex={-1}
          aria-hidden="true"
        >
          <img
            src={item.image}
            alt=""
            width={1024}
            height={1024}
            loading="lazy"
            className={`aspect-square w-full object-cover shadow-[0_40px_60px_-30px_rgba(0,0,0,0.9)] transition-transform duration-500 ease-out ${
              soldOut ? "opacity-55 grayscale" : "group-hover:-translate-y-0.5 group-hover:scale-[1.02]"
            }`}
          />
        </a>

        {item.badge && (
          <span className="absolute left-0 top-0 bg-blood px-2 py-1 font-sub text-[11px] font-bold uppercase tracking-[0.22em] text-black">
            {item.badge}
          </span>
        )}
        {soldOut && (
          <span className="absolute right-0 top-0 border border-white/35 bg-black/80 px-2 py-1 font-sub text-[11px] font-bold uppercase tracking-[0.22em] text-white/80">
            Sold out
          </span>
        )}
      </div>

      <h3 className="mt-6 text-center">
        <a
          href="#drop-list"
          className={`${label} text-white decoration-gold decoration-1 underline-offset-[6px] transition-colors duration-300 hover:text-gold hover:underline focus-visible:underline ${
            soldOut ? "text-white/70" : ""
          }`}
        >
          {item.name}
        </a>
      </h3>
      <p className="mt-2 font-display text-xl leading-none text-gold tabular-nums">
        ${item.price}
      </p>
      <p className="mt-2 text-center font-sub text-[11px] font-bold uppercase tracking-[0.22em] text-white/55">
        {item.edition}
      </p>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/*  First-visit overlay                                                */
/* ------------------------------------------------------------------ */

function FirstVisitOverlay({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/85 p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="store-intro-title"
    >
      <div className="relative w-full max-w-lg border border-coal-line bg-black p-7 md:p-10">
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close offer"
          className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center text-white/60 transition-colors hover:text-white"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>

        <p className={`${label} text-gold`}>Drop 001 — list members</p>
        <h2
          id="store-intro-title"
          className="font-display mt-4 text-[clamp(2.6rem,7vw,4rem)] leading-[0.86] text-blood"
        >
          TAKE 10% OFF
          <br />
          <span className="text-white">THE FIRST DROP.</span>
        </h2>
        <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">
          The store opens to the label list 48 hours before anyone else. Join it and
          the code comes with the announcement.
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <a
            href="#drop-list"
            onClick={onClose}
            className="flex min-h-[52px] items-center justify-center bg-blood px-6 font-sub text-[11px] font-bold uppercase tracking-[0.22em] text-black transition-colors hover:bg-[#e60d0d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
          >
            Join the list
          </a>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] font-sub text-[11px] font-bold uppercase tracking-[0.22em] text-white/55 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white"
          >
            No thanks
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Store                                                              */
/* ------------------------------------------------------------------ */

export default function MerchStore() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(false);

  // the offer shows once, and never again once answered
  useEffect(() => {
    try {
      if (!localStorage.getItem(INTRO_KEY)) {
        const t = window.setTimeout(() => setShowIntro(true), 700);
        return () => window.clearTimeout(t);
      }
    } catch {
      /* storage unavailable — stay quiet */
    }
  }, []);

  const dismissIntro = () => {
    setShowIntro(false);
    try {
      localStorage.setItem(INTRO_KEY, "seen");
    } catch {
      /* ignore */
    }
  };

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter(item => {
      const byFilter =
        filter === "all"
          ? true
          : filter === "archive"
            ? item.status === "sold-out"
            : item.category === filter;
      const byQuery = !q || item.name.toLowerCase().includes(q);
      return byFilter && byQuery;
    });
  }, [filter, query]);

  const count = (value: Filter) =>
    value === "all"
      ? PRODUCTS.length
      : value === "archive"
        ? PRODUCTS.filter(p => p.status === "sold-out").length
        : PRODUCTS.filter(p => p.category === value).length;

  return (
    <section aria-labelledby="merch-title" className="relative bg-black">
      {showIntro && <FirstVisitOverlay onClose={dismissIntro} />}

      <div className="mx-auto max-w-[1600px] px-5 pt-20 md:px-10 md:pt-28">
        <h1
          id="merch-title"
          className="font-display text-[clamp(4.5rem,15vw,12rem)] leading-[0.8] text-white"
        >
          MERCH<span className="text-blood">.</span>
        </h1>
        <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-white/70 md:mt-8 md:text-base">
          Drop 001. The first run is cut, printed and pressed — nothing ships until it's
          right. Prices are final; the store opens to the list first, 48 hours before it
          goes public.
        </p>
      </div>

      {/* store shell */}
      <div className="mx-auto mt-12 grid max-w-[1600px] grid-cols-1 gap-10 px-5 pb-24 md:mt-16 md:px-10 md:pb-32 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16">
        {/* rail */}
        <aside aria-label="Store navigation" className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
          <div className="flex h-full flex-col">
            <Link to="/" className="block w-fit" aria-label="3168 Label — home">
              <span className="font-display text-4xl leading-none text-gold">3168</span>
              <span className={`${label} mt-1 block text-gold/70`}>Label · Los Angeles</span>
            </Link>

            <nav aria-label="Filter the store" className="mt-10">
              <ul className="space-y-1">
                {FILTERS.map(option => {
                  const active = filter === option.value;
                  return (
                    <li key={option.value}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => setFilter(option.value)}
                        className={`flex min-h-[44px] w-full items-center justify-between gap-3 text-left ${label} transition-colors duration-300 ${
                          active ? "text-gold" : "text-white/75 hover:text-white"
                        }`}
                      >
                        <span className={active ? "underline decoration-gold/60 underline-offset-[6px]" : ""}>
                          {option.label}
                        </span>
                        <span className="tabular-nums text-white/55">{count(option.value)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <span className="mt-8 block h-px w-full bg-coal-line" aria-hidden="true" />

            <div className="mt-6 space-y-2">
              {[
                { label: "Shipping", to: "/terms" },
                { label: "Returns", to: "/terms" },
                { label: "Terms", to: "/terms" },
                { label: "Privacy", to: "/privacy" },
              ].map(link => (
                <Link
                  key={link.label}
                  to={link.to}
                  className="block py-1 font-sub text-[11px] font-bold uppercase tracking-[0.24em] text-gold/70 transition-colors duration-300 hover:text-gold"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <a
              href="https://open.spotify.com/search/3168%20Label"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 block py-1 font-sub text-[11px] font-bold uppercase tracking-[0.24em] text-gold/70 transition-colors duration-300 hover:text-gold"
            >
              Spotify
            </a>
            <a
              href="https://music.youtube.com/search?q=3168%20Label"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block py-1 font-sub text-[11px] font-bold uppercase tracking-[0.24em] text-gold/70 transition-colors duration-300 hover:text-gold"
            >
              YouTube Music
            </a>

          </div>
        </aside>

        {/* canvas */}
        <div className="min-w-0">
          <h2 className="sr-only">The store</h2>
          {/* top bar */}
          <div className="sticky top-[72px] z-40 -mx-5 border-b border-coal-line bg-black/95 px-5 backdrop-blur md:-mx-10 md:px-10 lg:mx-0 lg:px-1">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
              <label htmlFor="store-search" className="sr-only">
                Search the store
              </label>
              <input
                id="store-search"
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search"
                className={`min-h-[44px] w-full max-w-[260px] border-0 border-b border-white/25 bg-transparent px-0 ${label} text-white placeholder:text-white/55 focus:border-gold focus:outline-none`}
              />

              <div className="ml-auto flex items-center gap-6">
                <button
                  type="button"
                  onClick={() => setCartOpen(open => !open)}
                  aria-expanded={cartOpen}
                  className={`min-h-[44px] ${label} text-white/80 transition-colors hover:text-gold`}
                >
                  Cart <span className="tabular-nums">(0)</span>
                </button>
                <a
                  href="#drop-list"
                  className={`min-h-[44px] ${label} flex items-center text-white/80 transition-colors hover:text-gold`}
                >
                  Checkout
                </a>
              </div>
            </div>

            {cartOpen && (
              <div className="border-t border-coal-line py-4">
                <p className="max-w-md text-[13px] leading-relaxed text-white/70">
                  The cart opens with Drop 001 — nothing is charged before the run is
                  cut. Join the list and the store opens to you 48 hours early.
                </p>
                <a
                  href="#drop-list"
                  className="mt-3 inline-flex min-h-[44px] items-center bg-gold px-5 font-sub text-[11px] font-bold uppercase tracking-[0.22em] text-black transition-colors hover:bg-gold-bright"
                >
                  Get the drop first
                </a>
              </div>
            )}
          </div>

          {/* mobile filters */}
          <div className="mt-5 flex gap-2 overflow-x-auto pb-2 pr-6 lg:hidden">
            {FILTERS.map(option => {
              const active = filter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(option.value)}
                  className={`min-h-[44px] shrink-0 px-2 font-sub text-[11px] font-bold uppercase tracking-[0.1em] transition-colors ${
                    active ? "text-gold underline decoration-gold/60 underline-offset-[6px]" : "text-white/70"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <a
            href="#drop-list"
            className="mt-4 flex items-center justify-between gap-4 bg-blood px-4 py-3 lg:hidden"
          >
            <span className="font-display text-xl leading-none text-black">GET 10% OFF</span>
            <span className="font-sub text-[11px] font-bold uppercase tracking-[0.22em] text-black">
              First drop
            </span>
          </a>

          <p role="status" aria-live="polite" className={`mb-6 mt-6 ${label} text-white/55`}>
            <span className="tabular-nums">{items.length}</span>{" "}
            {items.length === 1 ? "object" : "objects"} — USD
          </p>

          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-4xl text-white">Nothing in that cut.</p>
              <p className="mt-3 text-sm text-white/60">
                No piece matches that filter{query ? " and search" : ""}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter("all");
                  setQuery("");
                }}
                className="mt-6 min-h-[44px] bg-gold px-6 font-sub text-[11px] font-bold uppercase tracking-[0.22em] text-black transition-colors hover:bg-gold-bright"
              >
                Show everything
              </button>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-x-8 gap-y-20 sm:grid-cols-2 sm:gap-x-10 md:gap-y-28 xl:grid-cols-3">
              {items.map(item => (
                <li key={item.id}>
                  <ProductCard item={item} />
                </li>
              ))}
            </ul>
          )}

          <p className="mt-20 max-w-xl text-[13px] leading-relaxed text-white/55">
            Numbered editions are never restocked. Sold-out lines belong to the crew
            allocation; the archive keeps them for reference.
          </p>
        </div>
      </div>

      {/* sticky promo — bottom-left, desktop */}
      <a
        href="#drop-list"
        className="fixed bottom-6 left-6 z-30 hidden w-[240px] bg-blood p-4 transition-colors duration-300 hover:bg-[#e60d0d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold lg:block"
      >
        <span className="block font-display text-2xl leading-none text-black">GET 10% OFF</span>
        <span className="mt-2 block font-sub text-[11px] font-bold uppercase tracking-[0.24em] text-black">
          First drop · list members
        </span>
      </a>

      {/* drop list */}
      <div id="drop-list" className="scroll-mt-24 border-t border-coal-line bg-black">
        <div className="mx-auto max-w-[1600px] px-5 py-20 md:px-10 md:py-28">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center md:gap-10">
            <div className="md:col-span-5">
              <h2 className="font-display text-4xl text-white md:text-5xl">
                THE DROP LIST<span className="text-blood">.</span>
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/65">
                One email when Drop 001 opens, 48 hours before it goes public — and the
                10% code with it. No restocks, no noise.
              </p>
            </div>
            <div className="md:col-span-7">
              <JoinList context="drop" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
