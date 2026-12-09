import { useEffect, useRef, type ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "section" | "article" | "figure" | "li";
}

const reduceMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Entrance on first view. Driven by IntersectionObserver + a CSS transition so
 * content can never be stranded invisible: no observer, no motion preference,
 * or a slow element all end in the visible state.
 */
export default function Reveal({
  children,
  className = "",
  delay = 0,
  y = 56,
  as = "div",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduceMotion() || typeof IntersectionObserver === "undefined") return;

    el.style.opacity = "0";
    el.style.transform = `translate3d(0, ${y}px, 0)`;
    el.style.transition = `opacity 900ms cubic-bezier(0.22,0.61,0.36,1) ${Math.round(
      delay * 1000,
    )}ms, transform 900ms cubic-bezier(0.22,0.61,0.36,1) ${Math.round(delay * 1000)}ms`;
    el.style.willChange = "opacity, transform";

    const show = () => {
      el.style.opacity = "1";
      el.style.transform = "none";
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            show();
            io.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
    );
    io.observe(el);

    // failsafe: whatever happens, nothing stays hidden
    const failsafe = window.setTimeout(() => {
      show();
      io.disconnect();
    }, 2600);

    return () => {
      window.clearTimeout(failsafe);
      io.disconnect();
    };
  }, [delay, y]);

  const Tag = as as "div";
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

/** Masked line reveal for section titles (translateY mask, like the hero). */
export function MaskTitle({ lines, className = "" }: { lines: ReactNode[]; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spans = Array.from(el.querySelectorAll<HTMLElement>(".mask-reveal > span"));
    if (!spans.length) return;
    if (reduceMotion()) {
      spans.forEach((s) => (s.style.transform = "none"));
      return;
    }

    spans.forEach((s) => {
      s.style.transition = "transform 1000ms cubic-bezier(0.22,0.61,0.36,1)";
    });

    const show = () => spans.forEach((s, i) => {
      window.setTimeout(() => {
        s.style.transform = "translateY(0)";
      }, i * 110);
    });

    if (typeof IntersectionObserver === "undefined") {
      show();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          show();
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.01 },
    );
    io.observe(el);
    const failsafe = window.setTimeout(() => {
      show();
      io.disconnect();
    }, 2600);
    return () => {
      window.clearTimeout(failsafe);
      io.disconnect();
    };
  }, []);

  return (
    <h2 ref={ref} className={`font-display leading-[0.92] text-white ${className}`}>
      {lines.map((line, i) => (
        <span key={i} className="mask-line mask-reveal">
          <span>{line}</span>
        </span>
      ))}
    </h2>
  );
}

/** Section tag: dot + small-caps label + rule (editorial section marker). */
export function SectionTag({ label, className = "" }: { label: string; className?: string }) {
  return (
    <Reveal className={`flex items-center gap-4 ${className}`} y={24}>
      <span className="h-1.5 w-1.5 bg-blood" aria-hidden="true" />
      <span className="font-sub text-[11px] font-bold uppercase tracking-[0.4em] text-gold">
        {label}
      </span>
      <span className="h-px flex-1 bg-coal-line" aria-hidden="true" />
    </Reveal>
  );
}
