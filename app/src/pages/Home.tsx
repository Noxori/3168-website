import { useEffect, useState } from "react";
import Preloader from "@/components/Preloader";
import CookieConsent from "@/components/CookieConsent";
import Nav from "@/sections/Nav";
import Footer from "@/sections/Footer";
import Hero from "@/sections/Hero";
import { RELEASES } from "@/data/content";
import Connect from "@/sections/Connect";
import { armSound } from "@/lib/audio";

const mono = "font-mono text-[10px] uppercase tracking-[0.22em]";

function SectionMark({ index, label }: { index: string; label: string }) {
  return (
    <div className="flex items-center gap-4 border-b border-white/10 pb-3">
      <span className={`${mono} text-gold`}>/{label}</span>
      <span className="h-px flex-1 bg-white/10" aria-hidden="true" />
      <span className={`${mono} text-white/40`}>{index}</span>
    </div>
  );
}

export default function Home() {
  const [sceneReady, setSceneReady] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSceneReady(true), 7000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!started) return;
    const schedule = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 400));
    schedule(() => armSound(), { timeout: 2000 });
  }, [started]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <Preloader ready={sceneReady} onComplete={() => setStarted(true)} />

      <Nav />

      <main id="main">
        <Hero started={started} onSceneReady={() => setSceneReady(true)} />

        {/* releases — dense, mono-labelled, watermark behind */}
        <section id="releases" className="relative overflow-hidden bg-black">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/3 select-none text-center font-display text-[38vw] leading-none text-white/[0.035]"
          >
            3168
          </span>

          <div className="relative mx-auto max-w-[1600px] px-4 py-16 md:px-8 md:py-24">
            <SectionMark index="01" label="Releases" />

            <div className="mt-8 flex items-end justify-between gap-6">
              <h2 className="font-display text-[clamp(2.6rem,7vw,5.5rem)] leading-[0.85] text-white">
                THE CATALOG<span className="text-gold">.</span>
              </h2>
              <p className={`${mono} hidden text-white/45 sm:block`}>Four records — 2025 / 2026</p>
            </div>

            <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 md:mt-14 md:grid-cols-4 md:gap-x-5 md:gap-y-10">
              {RELEASES.map(release => (
                <li key={release.id}>
                  <a href="/releases" className="group block focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold">
                    <img
                      src={release.image}
                      alt={release.alt}
                      width={1024}
                      height={1024}
                      loading="lazy"
                      className="aspect-square w-full object-cover grayscale transition-[filter,transform] duration-500 group-hover:scale-[1.01] group-hover:grayscale-0"
                    />
                    <div className="mt-3 flex items-baseline justify-between gap-3">
                      <p className={`${mono} text-white transition-colors group-hover:text-gold`}>
                        {release.title}
                      </p>
                      <p className={`${mono} text-white/40 tabular-nums`}>{release.year}</p>
                    </div>
                    <p className={`${mono} mt-1 text-white/45`}>{release.type}</p>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* store teaser — one strip */}
        <section className="relative border-y border-white/10 bg-black">
          <a
            href="/merch"
            className="group mx-auto flex max-w-[1600px] flex-col gap-4 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-8"
          >
            <div>
              <p className={`${mono} text-gold`}>/Store — Drop 001</p>
              <p className="mt-3 font-display text-[clamp(2.2rem,6vw,4.5rem)] leading-[0.85] text-white">
                EIGHT OBJECTS<span className="text-gold">.</span>
              </p>
            </div>
            <p className={`${mono} max-w-xs text-white/55 md:text-right`}>
              Tees, fleece, vinyl — numbered, never restocked. The list gets in first.
            </p>
            <span
              className={`${mono} flex min-h-[44px] items-center gap-3 border-b border-white/40 pb-1 text-white transition-colors group-hover:border-gold group-hover:text-gold`}
            >
              Enter the store <span aria-hidden="true">→</span>
            </span>
          </a>
        </section>

        {/* contact — newsletter and demos */}
        <Connect />
      </main>

      <Footer />
      <CookieConsent />
    </>
  );
}
