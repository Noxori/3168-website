/**
 * The label's player. One Audio element, a two-item rotation (the room tone and
 * the one master we have), a remembered mute state, and a fade on every change.
 * Nothing is fetched until something actually plays.
 */

const KEY = "3168-sound";
const TARGET_VOLUME = 0.5;
const FADE_MS = 700;

export interface Track {
  id: string;
  title: string;
  meta: string;
  src: string;
}

export const TRACKS: Track[] = [
  { id: "room", title: "Room tone", meta: "3168 — Los Angeles", src: "/audio/loop.mp3" },
  { id: "redline", title: "Redline", meta: "Kid Marrow — 2026", src: "/audio/otf-mastered.mp3" },
];

export interface PlayerState {
  playing: boolean;
  muted: boolean;
  index: number;
  time: number;
  duration: number;
  ready: boolean;
}

let el: HTMLAudioElement | null = null;
let fadeRaf = 0;
let starting = false;

const state: PlayerState = {
  playing: false,
  muted: false,
  index: 0,
  time: 0,
  duration: 0,
  ready: false,
};

const listeners = new Set<(s: PlayerState) => void>();

function emit() {
  listeners.forEach(fn => fn({ ...state }));
}

export function subscribe(fn: (s: PlayerState) => void) {
  listeners.add(fn);
  fn({ ...state });
  return () => {
    listeners.delete(fn);
  };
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
  if (el) return el;
  const track = TRACKS[state.index];
  el = new Audio(track.src);
  // metadata only: enough to know the running time without pulling the audio
  el.preload = "metadata";
  el.load();
  el.volume = 0;
  el.addEventListener("timeupdate", () => {
    state.time = el?.currentTime ?? 0;
    emit();
  });
  el.addEventListener("loadedmetadata", () => {
    state.duration = Number.isFinite(el?.duration) ? (el?.duration as number) : 0;
    state.ready = true;
    emit();
  });
  el.addEventListener("play", () => {
    state.playing = true;
    emit();
  });
  el.addEventListener("pause", () => {
    state.playing = false;
    emit();
  });
  el.addEventListener("ended", () => {
    // the room tone loops; the master rolls on to the next item
    if (state.index === 0) {
      el?.play().catch(() => undefined);
    } else {
      next();
    }
  });
  return el;
}

function fadeTo(target: number, done?: () => void) {
  const audio = element();
  cancelAnimationFrame(fadeRaf);
  const from = audio.volume;
  const t0 = performance.now();
  const step = () => {
    const k = Math.min(1, (performance.now() - t0) / FADE_MS);
    audio.volume = Math.max(0, Math.min(1, from + (target - from) * k));
    if (k < 1) fadeRaf = requestAnimationFrame(step);
    else done?.();
  };
  fadeRaf = requestAnimationFrame(step);
}

/** Create the element with metadata only, so the duration is known up front. */
export function ensureMetadata() {
  const audio = element();
  if (audio.preload !== "metadata") {
    audio.preload = "metadata";
    audio.load();
  }
}

export async function play(): Promise<boolean> {
  if (starting) return state.playing;
  if (state.muted) return false;
  starting = true;
  try {
    await element().play();
    fadeTo(TARGET_VOLUME);
    state.playing = true;
    emit();
    return true;
  } catch {
    state.playing = false;
    emit();
    return false;
  } finally {
    starting = false;
  }
}

export function pause(rememberOff = false) {
  if (!el) return;
  fadeTo(0, () => el?.pause());
  state.playing = false;
  if (rememberOff) {
    state.muted = true;
    remember("off");
  }
  emit();
}

export async function toggle() {
  if (state.playing) {
    pause(true);
  } else {
    state.muted = false;
    remember("on");
    await play();
  }
}

export function toggleMute() {
  if (state.playing) {
    pause(true);
  } else {
    state.muted = false;
    remember("on");
    void play();
  }
}

function load(index: number) {
  const track = TRACKS[index];
  const audio = element();
  state.index = index;
  state.time = 0;
  state.duration = 0;
  state.ready = false;
  audio.src = track.src;
  audio.currentTime = 0;
  emit();
}

export function next() {
  const wasPlaying = state.playing;
  load((state.index + 1) % TRACKS.length);
  if (wasPlaying) void play();
}

export function previous() {
  const wasPlaying = state.playing;
  load((state.index - 1 + TRACKS.length) % TRACKS.length);
  if (wasPlaying) void play();
}

export function selectTrack(index: number) {
  const wasPlaying = state.playing;
  load(index);
  if (wasPlaying) void play();
}

/**
 * Try to start on load; fall back to the first gesture. Call once, after the
 * page has painted.
 */
export function armSound() {
  if (prefersReducedMotion() || hasOptedOut()) {
    state.muted = true;
    emit();
    return;
  }

  const onGesture = () => {
    window.removeEventListener("pointerdown", onGesture);
    window.removeEventListener("keydown", onGesture);
    window.removeEventListener("touchstart", onGesture);
    if (!hasOptedOut()) void play();
  };

  void play().then(ok => {
    if (ok) return;
    window.addEventListener("pointerdown", onGesture, { once: true, passive: true });
    window.addEventListener("keydown", onGesture, { once: true });
    window.addEventListener("touchstart", onGesture, { once: true, passive: true });
  });
}

export function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
