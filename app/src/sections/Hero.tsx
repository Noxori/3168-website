import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { gsap } from "@/lib/motion";
import type { HeroSceneHandle } from "@/three/heroScene";

interface HeroProps {
  started: boolean;
  onSceneReady: () => void;
}

export default function Hero({ started, onSceneReady }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HeroSceneHandle | null>(null);
  const startedRef = useRef(false);
  // decided during the first render, before any canvas exists
  const [webglOk] = useState(() => {
    try {
      const probe = document.createElement("canvas");
      return Boolean(
        probe.getContext("webgl2") ?? probe.getContext("webgl") ?? probe.getContext("experimental-webgl"),
      );
    } catch {
      return false;
    }
  });
  const navigate = useNavigate();

  /* ---------------------------------------------------------------- 3D stage */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    // a fresh canvas per mount: a stale WebGL context can never share it
    const canvas = document.createElement("canvas");
    canvas.style.display = "block";
    canvas.style.touchAction = "pan-y";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    stage.appendChild(canvas);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // a machine without WebGL still gets the full page — just not the slab
    if (!webglOk) {
      onSceneReady();
      return;
    }

    // three.js is code-split: the page paints before the stage exists
    let handle: HeroSceneHandle | null = null;
    let cancelled = false;
    void import("@/three/heroScene")
      .then(({ createHeroScene }) => {
        if (cancelled) return;
        handle = createHeroScene(canvas, { reducedMotion: reduced, onReady: onSceneReady });
        sceneRef.current = handle;
        if (startedRef.current) handle.intro();
        if (cancelled) handle.dispose();
      })
      .catch(() => onSceneReady());


    // pause the loop while the hero is off screen — phones stay cool
    const io = new IntersectionObserver(
      ([entry]) => handle?.setActive(entry.isIntersecting),
      { threshold: 0.02 },
    );
    io.observe(canvas);

    // scroll drives the camera dolly and the slab's turn
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const h = window.innerHeight;
        handle?.setScroll(Math.min(1, Math.max(0, window.scrollY / Math.max(h, 1))));
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelled = true;
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      handle?.dispose();
      sceneRef.current = null;
      canvas.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ------------------------------------------------------------ choreography */
  useEffect(() => {
    if (!started || startedRef.current) return;
    startedRef.current = true;
    sceneRef.current?.intro();

    const revealStatic = () => {
      rootRef.current
        ?.querySelectorAll<HTMLElement>(
          ".hero-kicker, .hero-sub, .hero-cta, .hero-meta, .hero-scroll-cue",
        )
        .forEach((el) => {
          el.style.opacity = "1";
          el.style.transform = "none";
        });
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      revealStatic();
      return;
    }

    // if the entrance never plays, the copy still arrives
    const failsafe = window.setTimeout(revealStatic, 3200);

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.to(".hero-kicker", { opacity: 1, y: 0, duration: 0.7 }, 0.35)
      .to(".hero-line > span", { y: "0%", duration: 1.15, stagger: 0.12 }, 0.55)
      .to(".hero-sub", { opacity: 1, y: 0, duration: 0.8 }, 1.1)
      .to(".hero-cta", { opacity: 1, y: 0, duration: 0.8, stagger: 0.1 }, 1.3)
      .to(".hero-meta", { opacity: 1, duration: 0.9, stagger: 0.08 }, 1.5)
      .to(".hero-scroll-cue", { opacity: 1, duration: 0.9 }, 1.75);

    // text drifts up and dims as the slab takes over
    const ctx = gsap.context(() => {
      gsap.to(".hero-copy", {
        yPercent: -12,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, rootRef);
    return () => {
      window.clearTimeout(failsafe);
      ctx.revert();
    };
  }, [started]);

  return (
    <section
      ref={rootRef}
      id="top"
      className="relative h-[100svh] min-h-[600px] w-full overflow-hidden bg-black"
      aria-label="Introduction"
    >
      {/* concrete room, stage lights, gold-leaf mark */}
      <div className="absolute inset-x-0 top-0 h-[58%] [@media(max-height:740px)_and_(max-width:767px)]:h-[46%] md:inset-0 md:h-auto" aria-hidden="true">
        {webglOk && <div ref={stageRef} className="h-full w-full" />}
        {!webglOk && (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,rgba(214,180,95,0.16),transparent_60%),radial-gradient(ellipse_at_50%_100%,rgba(255,26,16,0.08),transparent_55%)]" />
        )}
        {/* legibility scrims */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-black/45" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black via-black/80 to-transparent md:hidden" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_25%,rgba(0,0,0,0.72)_100%)]" />
        <div className="absolute inset-y-0 left-0 hidden w-[46%] bg-gradient-to-r from-black via-black/55 to-transparent md:block" />
      </div>

      <div className="relative z-10 mx-auto flex h-full max-w-[1600px] flex-col justify-end px-5 pb-[9vh] md:px-10 md:pb-[11vh]">
        <div className="hero-copy">
          <p className="hero-kicker mb-6 flex translate-y-4 items-center gap-3 font-sub text-[9px] font-bold uppercase tracking-[0.32em] text-gold opacity-0 md:gap-4 md:text-[11px] md:tracking-[0.45em]">
            <span className="h-px w-8 bg-gold/60 md:w-10" aria-hidden="true" />
            <span>
              A Luxury Music Label — <span className="whitespace-nowrap">Los Angeles</span>
            </span>
          </p>

          <h1 className="font-display leading-[0.88] text-white">
            <span className="mask-line hero-line">
              <span className="text-[clamp(2.4rem,7.2vw,6.4rem)]">BUILT FROM CONCRETE.</span>
            </span>
            <span className="mask-line hero-line">
              <span className="text-[clamp(2.4rem,7.2vw,6.4rem)]">
                FINISHED IN <span className="text-outline-gold">GOLD</span>
                <span className="text-blood">.</span>
              </span>
            </span>
          </h1>

          <div className="mt-7 flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
            <p className="hero-sub max-w-md translate-y-4 text-sm leading-relaxed text-white/65 opacity-0 md:text-base">
              Trap drums laid like concrete. Strings poured over the top like gold leaf.
              3168 signs artists who treat sound like material.
            </p>

            <div className="flex flex-wrap items-center gap-3 md:gap-4">
              <button
                type="button"
                onClick={() => navigate("/artists")}
                className="hero-cta inline-flex min-h-[50px] translate-y-4 items-center rounded-full bg-gold px-8 font-sub text-[11px] font-bold uppercase tracking-[0.22em] text-black opacity-0 transition-colors duration-300 hover:bg-gold-bright"
              >
                Meet the Roster
              </button>
              <button
                type="button"
                onClick={() => navigate("/releases")}
                className="hero-cta inline-flex min-h-[50px] translate-y-4 items-center rounded-full border border-white/20 px-8 font-sub text-[11px] font-bold uppercase tracking-[0.22em] text-white opacity-0 transition-colors duration-300 hover:border-gold hover:text-gold"
              >
                Latest Release
              </button>
            </div>
          </div>

          {/* editorial rule + index — the museum label under the piece */}
          <div className="hero-meta mt-10 hidden items-center gap-8 border-t border-white/10 pt-5 opacity-0 md:flex">
            <span className="font-sub text-[10px] font-bold uppercase tracking-[0.3em] text-white/55">
              Est. 3168 — South Central, LA
            </span>
            <span className="font-sub text-[10px] font-bold uppercase tracking-[0.3em] text-white/55">
              Four artists
            </span>
            <span className="font-sub text-[10px] font-bold uppercase tracking-[0.3em] text-white/55">
              Twelve releases
            </span>
            <span className="ml-auto font-sub text-[10px] font-bold uppercase tracking-[0.3em] text-gold/80">
              Sound like material
            </span>
          </div>
        </div>
      </div>

      {/* scroll cue */}
      <div
        className="hero-scroll-cue pointer-events-none absolute bottom-5 left-1/2 z-10 -translate-x-1/2 opacity-0"
        aria-hidden="true"
      >
        <div className="flex flex-col items-center gap-2">
          <span className="font-sub text-[9px] font-bold uppercase tracking-[0.4em] text-white/55">
            Scroll
          </span>
          <span className="block h-9 w-px overflow-hidden bg-white/12">
            <span className="block h-3 w-px animate-[cue_1.7s_ease-in-out_infinite] bg-gold" />
          </span>
        </div>
      </div>
      <style>{`@keyframes cue { 0% { transform: translateY(-100%);} 100% { transform: translateY(300%);} }`}</style>
    </section>
  );
}
