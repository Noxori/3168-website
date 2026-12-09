import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/motion";

interface PreloaderProps {
  /** external gate (the 3D scene) — the gate lifts when this turns true */
  ready: boolean;
  onComplete: () => void;
}

/**
 * Brand gate. A single gold rule draws across the mark, then the curtain lifts.
 * No counter, no percentage: the wait is short enough to stay quiet about it.
 * The gate always releases — a stuck loader is worse than no loader.
 */
const MAX_HOLD_MS = 2200;

export default function Preloader({ ready, onComplete }: PreloaderProps) {
  const [gone, setGone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLSpanElement>(null);
  const doneRef = useRef(false);
  const reduced = useRef(
    typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const release = useCallback(() => {
    if (reduced.current) {
      onComplete();
      return;
    }
    if (doneRef.current) return;
    doneRef.current = true;
    const root = rootRef.current;
    if (!root) return;
    const tl = gsap.timeline({
      onComplete: () => {
        setGone(true);
        onComplete();
      },
    });
    tl.to(".preloader-mark", { opacity: 0, y: -14, duration: 0.45, ease: "power2.in" }, 0)
      .to(".preloader-label", { opacity: 0, duration: 0.35, ease: "power1.in" }, 0)
      .to(root, { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, 0.18);
  }, [onComplete]);

  useEffect(() => {
    if (reduced.current) {
      doneRef.current = true;
      setGone(true);
      onComplete();
      return;
    }
    // the rule fills on its own clock; it never waits on the network
    const fill = gsap.fromTo(
      ruleRef.current,
      { scaleX: 0 },
      { scaleX: 1, duration: 1.1, ease: "power2.inOut" },
    );
    const hold = window.setTimeout(() => release(), MAX_HOLD_MS);
    return () => {
      fill.kill();
      window.clearTimeout(hold);
    };
  }, [release, onComplete]);

  useEffect(() => {
    if (!ready || doneRef.current || reduced.current) return;
    const t = window.setTimeout(() => release(), 220);
    return () => window.clearTimeout(t);
  }, [ready, release, onComplete]);

  if (gone) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[150] flex flex-col items-center justify-center bg-black"
      aria-hidden="true"
    >
      <img
        src="/brand/logo-tag.png"
        alt=""
        width={383}
        height={221}
        className="preloader-mark h-16 w-auto md:h-20"
      />
      <div className="mt-8 h-px w-[180px] overflow-hidden bg-white/12">
        <span
          ref={ruleRef}
          className="block h-px w-full origin-left bg-gold"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
      <p className="preloader-label mt-5 font-sub text-[10px] font-bold uppercase tracking-[0.5em] text-white/40">
        3168 — Los Angeles
      </p>
    </div>
  );
}
