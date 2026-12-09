import { useRef, type ReactNode } from "react";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** max rotation in degrees */
  strength?: number;
  /** lift in px on hover */
  lift?: number;
}

/**
 * Pointer-driven depth. The card turns a few degrees toward the cursor and
 * its contents separate on the z axis. Off entirely for touch and for
 * reduced-motion users — the card is then just a card.
 */
export default function TiltCard({
  children,
  className = "",
  strength = 6,
  lift = 8,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const raf = useRef(0);

  const enabled = () =>
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || !enabled()) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.transform = `perspective(1200px) rotateX(${(-py * strength).toFixed(2)}deg) rotateY(${(
        px * strength
      ).toFixed(2)}deg) translateY(${-lift}px)`;
      el.style.setProperty("--tilt-x", `${(px * 12).toFixed(2)}px`);
      el.style.setProperty("--tilt-y", `${(py * 12).toFixed(2)}px`);
    });
  };

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(raf.current);
    el.style.transform = "";
    el.style.setProperty("--tilt-x", "0px");
    el.style.setProperty("--tilt-y", "0px");
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className={`tilt ${className}`}
      style={{ transformStyle: "preserve-3d" }}
    >
      {children}
    </div>
  );
}
