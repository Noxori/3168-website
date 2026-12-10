import { RELEASES } from "@/data/content";
import Marquee from "@/components/Marquee";
import Reveal, { MaskTitle } from "@/components/Reveal";
import PlayButton from "@/components/PlayButton";
import TiltCard from "@/components/TiltCard";

const PLATFORM_MARK: Record<string, string> = {
  Spotify: "SP",
  "Apple Music": "AM",
  "YouTube Music": "YT",
};

export default function Releases() {
  return (
    <section id="releases" className="relative bg-coal" aria-label="Releases">
      <Marquee
        tag="Now playing"
        items={["ZEON — SUPER NOVA — OUT NOW", "KID MARROW — REDLINE"]}
        duration={26}
        variant="gold"
      />

      <div className="mx-auto max-w-[1600px] px-4 pb-20 pt-12 md:px-8 md:pb-28 md:pt-16">
        <div className="flex items-center gap-4 border-b border-white/10 pb-3">
          <span className="h-1.5 w-1.5 bg-blood" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/70">/Catalog</span>
          <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-white/55">04 records</span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-12 md:mt-14 md:grid-cols-24 md:gap-x-5">
          <div className="md:col-span-13">
            <MaskTitle
              className="text-[clamp(3rem,7vw,6.5rem)]"
              lines={[
                "PRESSED IN",
                <span key="g">
                  BLACK &amp; <span className="text-outline-gold">GOLD</span>
                </span>,
              ]}
            />
          </div>
          <Reveal className="md:col-span-9 md:col-start-15 md:pt-6" delay={0.15}>
            <p className="max-w-md text-sm leading-relaxed text-white/60 md:text-base">
              Every release is mastered twice — once for the club, once for the car you
              can't afford yet. Stream it loud, or buy the vinyl and own the artifact.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 md:mt-24 md:gap-7 lg:grid-cols-4">
          {RELEASES.map((release, i) => (
            <Reveal as="article" key={release.id} delay={i * 0.08} y={44} className="h-full">
              <TiltCard strength={5} lift={6} className="h-full">
                <div
                  className="group relative flex h-full flex-col border border-coal-line bg-black transition-colors duration-500 hover:border-gold/35"
                  aria-label={`${release.title} by ${release.artist}, ${release.type}, ${release.year}`}
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={release.image}
                      alt={release.alt}
                      loading="lazy"
                      className="aspect-square w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />
                    {/* the light rakes across the sleeve when the card turns */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      style={{
                        background:
                          "linear-gradient(115deg, transparent 30%, rgba(240,210,138,0.14) 48%, transparent 62%)",
                        transform: "translate3d(var(--tilt-x, 0), var(--tilt-y, 0), 0)",
                      }}
                    />
                    {release.audio && (
                      <div className="absolute bottom-4 left-4 rounded-full bg-black/65 backdrop-blur-sm">
                        <PlayButton
                          src={release.audio}
                          label={`${release.title} by ${release.artist}`}
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-baseline justify-between">
                      <span className="font-sub text-[11px] font-bold uppercase tracking-[0.3em] text-gold">
                        {release.type}
                      </span>
                      <span className="font-sub text-[11px] font-bold tracking-[0.2em] text-white/60 tabular-nums">
                        {release.year}
                      </span>
                    </div>
                    <h3 className="font-display mt-3 text-3xl leading-none text-white md:text-4xl">
                      {release.title}
                    </h3>
                    <p className="mt-2 font-sub text-[11px] font-bold uppercase tracking-[0.25em] text-white/60">
                      {release.artist}
                    </p>

                    <div className="mt-auto flex items-center gap-2 border-t border-coal-line pt-4">
                      <span className="font-sub text-[11px] font-bold uppercase tracking-[0.28em] text-white/60">
                        Listen
                      </span>
                      <ul className="ml-auto flex items-center gap-1.5">
                        {release.streaming.map((link) => (
                          <li key={link.platform}>
                            <a
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={`Search ${link.platform} for ${release.title}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-coal-line font-sub text-[11px] font-bold tracking-[0.05em] text-white/60 transition-colors duration-300 hover:border-gold hover:text-gold"
                            >
                              <span aria-hidden="true">
                                {PLATFORM_MARK[link.platform] ?? link.platform.slice(0, 2)}
                              </span>
                              <span className="sr-only">
                                Search {release.title} on {link.platform}
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2" y={24}>
          <p className="font-sub text-[11px] font-bold uppercase tracking-[0.3em] text-white/60">
            Featured releases<span className="text-gold">.</span>
          </p>
          <p className="font-sub text-[11px] uppercase tracking-[0.25em] text-white/60">
            Streaming links open a search for the record on each service
          </p>
        </Reveal>
      </div>
    </section>
  );
}
