import { Fragment } from "react";

interface MarqueeProps {
  items: string[];
  tag?: string;
  duration?: number;
  variant?: "gold" | "outline" | "red";
  className?: string;
  separator?: string;
}

/**
 * A single-line ticker, contained to the page grid. The label sits in its own
 * fixed cell, the track duplicates its content exactly once and travels half
 * its own width, so the seam never jumps. Motion stops for reduced-motion users.
 */
export default function Marquee({
  items,
  tag,
  duration = 30,
  variant = "gold",
  className = "",
  separator = "·",
}: MarqueeProps) {
  const tone =
    variant === "gold" ? "text-gold" : variant === "red" ? "text-blood" : "text-white/55";

  return (
    <div className={`border-y border-white/10 bg-black ${className}`}>
      <div className="mx-auto flex max-w-[1600px] items-stretch px-4 md:px-8">
        {tag && (
          <div className="flex shrink-0 items-center gap-3 border-r border-white/10 py-3 pr-4 md:pr-6">
            <span className="h-1.5 w-1.5 shrink-0 bg-blood" aria-hidden="true" />
            <span className="whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.24em] text-white/70">
              {tag}
            </span>
          </div>
        )}

        <div
          className="relative min-w-0 flex-1 overflow-hidden pl-4 md:pl-6"
          style={{
            maskImage:
              "linear-gradient(to right, transparent 0, #000 22px, #000 calc(100% - 28px), transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0, #000 22px, #000 calc(100% - 28px), transparent 100%)",
          }}
        >
          <div
            className="marquee-track flex w-max items-center py-3"
            style={{ ["--marquee-duration" as string]: `${duration}s` }}
            aria-hidden="true"
          >
            {[0, 1].map(copy => (
              <div key={copy} className="flex shrink-0 items-center">
                {items.map((item, i) => (
                  <Fragment key={`${copy}-${i}`}>
                    <span
                      className={`whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.26em] ${tone}`}
                    >
                      {item}
                    </span>
                    <span className="px-6 font-mono text-[11px] text-white/55" aria-hidden="true">
                      {separator}
                    </span>
                  </Fragment>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
