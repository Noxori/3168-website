import { useEffect, useRef } from "react";
import { RELEASES } from "@/data/content";

interface HeroProps {
  started: boolean;
  onSceneReady: () => void;
}

/**
 * The room, from the stage.
 *
 * One packed crowd under a gold beam, a painted 3168 scrawl on the frame, the
 * label line bottom-left and the newest release at the right. The only motion
 * is the pointer light: a second, brighter copy of the photograph uncovered by
 * a soft radial mask that follows the cursor — and, for reduced-motion users,
 * a static pool parked on the beam that is already in the picture.
 */
export default function Hero({ started }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const liftRef = useRef<HTMLDivElement>(null);
  const newest = RELEASES[0];

  useEffect(() => {
    const section = sectionRef.current;
    const lift = liftRef.current;
    if (!section || !lift) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // park the pool on the beam for everyone who cannot or does not point
    if (reduced || !fine) {
      lift.style.setProperty("--light-x", "27%");
      lift.style.setProperty("--light-y", "46%");
      lift.style.opacity = "1";
      return;
    }

    let raf = 0;
    let x = 0;
    let y = 0;
    let queued = false;

    const apply = () => {
      queued = false;
      lift.style.setProperty("--light-x", `${x}px`);
      lift.style.setProperty("--light-y", `${y}px`);
    };

    const onMove = (event: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      x = event.clientX - rect.left;
      y = event.clientY - rect.top;
      lift.style.opacity = "1";
      if (!queued) {
        queued = true;
        raf = requestAnimationFrame(apply);
      }
    };

    const onLeave = () => {
      lift.style.opacity = "0";
    };

    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label="Introduction"
      className={`hero ${started ? "hero-ready" : ""} relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-black`}
    >
      {/* the crowd */}
      <div className="hero-plate absolute inset-0">
        <img
          src="/images/hero-crowd-3168.webp"
          alt=""
          width={2000}
          height={1116}
          fetchPriority="high"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover [filter:brightness(0.92)_contrast(1.06)]"
        />

        {/* pointer light: the same frame, brighter, uncovered by a soft mask */}
        <div
          ref={liftRef}
          aria-hidden="true"
          className="absolute inset-0 opacity-0 transition-opacity duration-200"
          style={{
            maskImage:
              "radial-gradient(circle 32vmax at var(--light-x, 27%) var(--light-y, 46%), rgba(0,0,0,0.9), rgba(0,0,0,0.35) 45%, transparent 72%)",
            WebkitMaskImage:
              "radial-gradient(circle 32vmax at var(--light-x, 27%) var(--light-y, 46%), rgba(0,0,0,0.9), rgba(0,0,0,0.35) 45%, transparent 72%)",
          }}
        >
          <img
            src="/images/hero-crowd-3168.webp"
            alt=""
            width={2000}
            height={1116}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover [filter:brightness(1.28)_contrast(1.06)]"
          />
        </div>

        {/* printed, not rendered */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>\")",
          }}
        />
      </div>

      {/* the painted mark, upper left — a scrawl on the frame, not a logo */}
      <img
        src="/brand/logo-tag.png"
        alt=""
        width={383}
        height={221}
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-[104px] w-[132px] opacity-40 mix-blend-screen md:left-8 md:top-[124px] md:w-[190px]"
      />

      <p className="absolute left-4 top-[72px] z-10 font-mono text-[11px] uppercase tracking-[0.24em] text-white/80 [text-shadow:0_1px_10px_rgba(0,0,0,0.85)] md:left-8">
        /Live
      </p>
      <p className="absolute right-4 top-[72px] z-10 hidden font-mono text-[11px] uppercase tracking-[0.24em] text-white/80 [text-shadow:0_1px_10px_rgba(0,0,0,0.85)] md:right-8 md:block">
        Est. 3168 — Los Angeles
      </p>

      {/* the rule, and the line under it */}
      <div className="absolute inset-x-4 bottom-[104px] z-10 h-px bg-white/35 md:inset-x-8 md:bottom-[116px]" aria-hidden="true" />

      <div className="absolute inset-x-4 bottom-[112px] z-10 md:inset-x-8 md:bottom-[124px]">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h1 className="font-display text-[clamp(2.1rem,5.4vw,4.6rem)] leading-[0.92] text-white [text-shadow:0_2px_18px_rgba(0,0,0,0.55)]">
              BUILT FROM CONCRETE.
              <br />
              FINISHED IN <span className="text-gold">GOLD</span>.
            </h1>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/85 [text-shadow:0_1px_8px_rgba(0,0,0,0.95)] md:text-[11px]">
              04 releases · Los Angeles · 2026
            </p>
          </div>

          <a
            href="#releases"
            className="absolute right-0 -top-8 hidden min-h-[44px] sm:inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-white transition-colors hover:text-gold focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold"
          >
            View more <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>

      {/* newest release, above the rule, at the right */}
      <a
        href="/releases"
        className="absolute right-4 bottom-[164px] z-10 hidden w-[196px] border border-white/25 bg-black/55 p-2.5 backdrop-blur-sm transition-colors hover:border-gold/70 lg:right-8 lg:bottom-[188px] lg:block"
      >
        <img
          src={newest.image}
          alt=""
          width={1024}
          height={1024}
          loading="lazy"
          className="aspect-square w-full object-cover"
        />
        <p className="mt-2.5 font-mono text-[11px] uppercase tracking-[0.24em] text-gold">Latest</p>
        <p className="mt-1 font-sub text-[11px] font-bold uppercase tracking-[0.16em] text-white">
          {newest.title}
        </p>
        <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.18em] text-white/60">
          {newest.artist} — {newest.year}
        </p>
      </a>

    </section>
  );
}
