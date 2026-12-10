/**
 * The room tone — one 24s loop from the label's own master, mono, 64 kbps.
 *
 * Browsers will not start audio without a gesture, so: try as soon as the page
 * is idle, and if the browser refuses, wait for the first click or keypress.
 * Off is remembered; a visitor who turned it off never hears it again. The
 * loop is never fetched until something actually tries to play it.
 */

const KEY = "3168-sound";
const TARGET_VOLUME = 0.45;
const FADE_MS = 900;

export type SoundState = "on" | "off" | "idle";

let el: HTMLAudioElement | null = null;
let fadeRaf = 0;
let state: SoundState = "idle";
let starting = false;

const listeners = new Set<(s: SoundState) => void>();

function emit() {
  listeners.forEach((fn) => fn(state));
}

export function subscribe(fn: (s: SoundState) => void) {
  listeners.add(fn);
  fn(state);
  return () => listeners.delete(fn);
}

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function hasOptedOut() {
  try {
    return localStorage.getItem(KEY) === "off";
  } catch {
    return false;
  }
}

function remember(value: "on" | "off") {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    /* private mode — the session still works */
  }
}

function element() {
  if (!el) {
    el = new Audio("/audio/loop.mp3");
    el.loop = true;
    el.preload = "none";
    el.volume = 0;
  }
  return el;
}

function fadeTo(target: number, done?: () => void) {
  const audio = element();
  cancelAnimationFrame(fadeRaf);
  const from = audio.volume;
  const t0 = performance.now();
  const step = () => {
    const k = Math.min(1, (performance.now() - t0) / FADE_MS);
    audio.volume = from + (target - from) * k;
    if (k < 1) fadeRaf = requestAnimationFrame(step);
    else done?.();
  };
  fadeRaf = requestAnimationFrame(step);
}

/** Start the loop. Returns false when the browser blocks it. */
export async function startSound(): Promise<boolean> {
  if (state === "on" || starting) return state === "on";
  starting = true;
  const audio = element();
  try {
    await audio.play();
    fadeTo(TARGET_VOLUME);
    state = "on";
    emit();
    return true;
  } catch {
    return false;
  } finally {
    starting = false;
  }
}

export function stopSound(rememberIt = true) {
  if (!el) return;
  fadeTo(0, () => {
    el?.pause();
  });
  state = "off";
  if (rememberIt) remember("off");
  emit();
}

export async function toggleSound() {
  if (state === "on") {
    stopSound(true);
  } else {
    remember("on");
    const ok = await startSound();
    if (!ok) {
      // the browser refused: leave a visible off state rather than a lie
      state = "idle";
      emit();
    }
  }
}

/**
 * Try to start on load; fall back to the first gesture. Call once, after the
 * page has painted.
 */
export function armSound() {
  if (prefersReducedMotion() || hasOptedOut()) {
    state = "off";
    emit();
    return;
  }

  const attempt = () => startSound();
  const onGesture = () => {
    window.removeEventListener("pointerdown", onGesture);
    window.removeEventListener("keydown", onGesture);
    window.removeEventListener("touchstart", onGesture);
    if (!hasOptedOut()) void startSound();
  };

  void attempt().then((ok) => {
    if (ok) return;
    window.addEventListener("pointerdown", onGesture, { once: true, passive: true });
    window.addEventListener("keydown", onGesture, { once: true });
    window.addEventListener("touchstart", onGesture, { once: true, passive: true });
  });
}
