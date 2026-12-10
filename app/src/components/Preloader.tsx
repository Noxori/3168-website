import { useEffect, useRef, useState } from "react";

interface PreloaderProps {
  /** external gate (the 3D scene) — the gate lifts when this turns true */
  ready: boolean;
  onComplete: () => void;
}

/**
 * Brand gate. A gold rule draws across the mark, then the curtain lifts.
 * No counter, no percentage, no animation library — CSS only, so the gate can
 * never cost a frame on a slow phone, and always releases.
 */
const MAX_HOLD_MS = 450;
const EXIT_MS = 600;

export default function Preloader({ ready, onComplete }: PreloaderProps) {
  const [gone, setGone] = useState(false);
  const [lifting, setLifting] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef(false);
  const reduced = useRef(
    typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    if (reduced.current) {
      doneRef.current = true;
      setGone(true);
      onComplete();
      return;
    }
    const hold = window.setTimeout(() => setLifting(true), MAX_HOLD_MS);
    return () => window.clearTimeout(hold);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // the gate never waits on the 3D scene: the poster carries the hero, so
    // the loader lifts on its own clock and the page is visible in ~1s
    if (doneRef.current || reduced.current) return;
    const t = window.setTimeout(() => setLifting(true), MAX_HOLD_MS);
    return () => window.clearTimeout(t);
  }, [ready]);

  useEffect(() => {
    if (!lifting || doneRef.current) return;
    doneRef.current = true;
    const t = window.setTimeout(() => {
      setGone(true);
      onComplete();
    }, EXIT_MS);
    return () => window.clearTimeout(t);
  }, [lifting, gone, onComplete]);

  if (gone) return null;

  return (
    <div
      ref={rootRef}
      className={`fixed inset-0 z-[150] flex flex-col items-center justify-center bg-black transition-transform duration-[600ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        lifting ? "-translate-y-full" : "translate-y-0"
      }`}
      aria-hidden="true"
    >
      <img
        src="/brand/logo-tag.png"
        alt=""
        width={383}
        height={221}
        className={`preloader-mark h-16 w-auto transition-all duration-500 md:h-20 ${
          lifting ? "-translate-y-2 opacity-0" : "opacity-100"
        }`}
      />
      <div className="mt-8 h-px w-[180px] overflow-hidden bg-white/12">
        <span
          className="block h-px w-full origin-left bg-gold transition-transform duration-[1100ms] ease-out"
          style={{ transform: lifting ? "scaleX(1)" : "scaleX(0.15)" }}
        />
      </div>
      <p
        className={`mt-5 font-sub text-[10px] font-bold uppercase tracking-[0.5em] text-white/55 transition-opacity duration-500 ${
          lifting ? "opacity-0" : "opacity-100"
        }`}
      >
        3168 — Los Angeles
      </p>
    </div>
  );
}
