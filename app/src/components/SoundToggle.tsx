import { useEffect, useState } from "react";
import { subscribe, toggleSound, type SoundState } from "@/lib/audio";

/**
 * The sound switch. Sits in the nav on every page, 44px target, labelled,
 * and states what it does rather than showing a mysterious icon.
 */
export default function SoundToggle() {
  const [state, setState] = useState<SoundState>("idle");

  useEffect(() => {
    const unsubscribe = subscribe(setState);
    return () => {
      unsubscribe();
    };
  }, []);

  const on = state === "on";

  return (
    <button
      type="button"
      onClick={() => void toggleSound()}
      aria-pressed={on}
      aria-label={on ? "Sound on" : "Sound off"}
      title={on ? "Sound on" : "Sound off"}
      className="group flex h-11 w-11 items-center justify-center border border-coal-line text-white/70 transition-colors duration-300 hover:border-gold hover:text-gold focus-visible:border-gold"
    >
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <path
          d="M2.5 7v4h2.8L9 14V4L5.3 7H2.5Z"
          fill="currentColor"
          opacity={on ? 1 : 0.85}
        />
        {on ? (
          <>
            <path d="M11.6 6.3a3.4 3.4 0 0 1 0 5.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M13.8 4.2a6.4 6.4 0 0 1 0 9.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.6" />
          </>
        ) : (
          <path d="M11.8 7.2l4 3.6M15.8 7.2l-4 3.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        )}
      </svg>
    </button>
  );
}
