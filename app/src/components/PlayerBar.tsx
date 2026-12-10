import { useEffect, useState } from "react";
import { ensureMetadata, formatTime, subscribe, toggle, next, previous, type PlayerState, type Track, TRACKS } from "@/lib/audio";

/**
 * The fixed bottom player. Dashed hairline frame, mono type, prev / play / next,
 * the current track and its running time, and the mute state the site already
 * remembers. One Audio element lives in lib/audio.
 */
export default function PlayerBar() {
  const [state, setState] = useState<PlayerState>({ playing: false, muted: false, index: 0, time: 0, duration: 0, ready: false });

  useEffect(() => {
    const unsubscribe = subscribe(setState);
    // read the track's metadata on mount so the time never reads 0:00 / 0:00
    void ensureMetadata();
    return () => {
      unsubscribe();
    };
  }, []);

  const track: Track = TRACKS[state.index];

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[110] px-3 pb-3 md:px-6 md:pb-5"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex max-w-[1600px] items-center gap-3 border border-dashed border-white/30 bg-black/90 px-3 py-2 backdrop-blur-md md:gap-5 md:px-5 md:py-3">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={previous}
            aria-label="Previous track"
            className="flex h-11 w-11 items-center justify-center text-white/70 transition-colors hover:text-gold focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold"
          >
            <svg width="14" height="12" viewBox="0 0 14 12" fill="none" aria-hidden="true">
              <path d="M13 1v10L5 6l8-5Z" fill="currentColor" />
              <rect x="1" y="1" width="2" height="10" fill="currentColor" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => void toggle()}
            aria-label={state.playing ? "Pause" : "Play"}
            aria-pressed={state.playing}
            className="flex h-11 w-11 items-center justify-center border border-white/25 text-gold transition-colors hover:border-gold focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold"
          >
            {state.playing ? (
              <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true">
                <rect x="1" y="1" width="3.3" height="12" fill="currentColor" />
                <rect x="7.7" y="1" width="3.3" height="12" fill="currentColor" />
              </svg>
            ) : (
              <svg width="13" height="14" viewBox="0 0 13 14" aria-hidden="true">
                <path d="M1 1l11 6-11 6V1Z" fill="currentColor" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={next}
            aria-label="Next track"
            className="flex h-11 w-11 items-center justify-center text-white/70 transition-colors hover:text-gold focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold"
          >
            <svg width="14" height="12" viewBox="0 0 14 12" fill="none" aria-hidden="true">
              <path d="M1 1v10l8-5-8-5Z" fill="currentColor" />
              <rect x="11" y="1" width="2" height="10" fill="currentColor" />
            </svg>
          </button>
        </div>

        <p className="min-w-0 flex-1 truncate font-mono text-[11px] uppercase tracking-[0.18em] text-white/80">
          <span className="text-gold">{state.playing ? "▶" : "❚❚"}</span>{" "}
          {track.title}
          <span className="hidden text-white/55 sm:inline"> — {track.meta}</span>
        </p>

        <p className="hidden font-mono text-[11px] tabular-nums tracking-[0.14em] text-white/55 sm:block">
          {formatTime(state.time)} / {formatTime(state.duration)}
        </p>

        <button
          type="button"
          onClick={() => void toggle()}
          aria-label={state.playing ? "Sound on — turn off" : "Sound off — turn on"}
          aria-pressed={state.playing}
          className="flex h-11 items-center gap-2 px-2 font-mono text-[11px] uppercase tracking-[0.18em] text-white/60 transition-colors hover:text-gold focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold"
        >
          <svg width="16" height="14" viewBox="0 0 16 14" fill="none" aria-hidden="true">
            <path d="M1.5 5v4h2.4L7 11.4V2.6L3.9 5H1.5Z" fill="currentColor" />
            {state.playing ? (
              <path d="M9.6 4.4a3.6 3.6 0 0 1 0 5.2M11.8 2.4a6.6 6.6 0 0 1 0 9.2" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
            ) : (
              <path d="M9.8 5l3.6 4M13.4 5l-3.6 4" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
            )}
          </svg>
          <span className="hidden sm:inline">
            {state.playing ? "Sound on" : state.muted ? "Sound off" : "Paused"}
          </span>
        </button>
      </div>
    </div>
  );
}
