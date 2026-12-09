import { useEffect, useState } from "react";
import { Link } from "react-router";

const KEY = "3168-cookie-consent";

/**
 * Cookie consent banner (GDPR/CCPA/ePrivacy pattern).
 * Shown once until the visitor chooses; the choice is remembered
 * in this browser. No trackers load before a choice is made.
 */
export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) {
        const t = setTimeout(() => setVisible(true), 1600);
        return () => clearTimeout(t);
      }
    } catch {
      /* storage unavailable — stay quiet */
    }
  }, []);

  const choose = () => {
    try {
      localStorage.setItem(KEY, "seen");
    } catch {
      /* ignore */
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-[120] border-t border-coal-line bg-black/95 backdrop-blur-md"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex max-w-[1600px] flex-col gap-4 px-5 py-5 md:flex-row md:items-center md:justify-between md:px-10">
        <p className="max-w-2xl text-[13px] leading-relaxed text-white/65">
          This site stores one thing in your browser: a note that you've seen this. No
          analytics, no ad trackers, nothing sold. Details in the{" "}
          <Link to="/privacy" className="text-gold underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={choose}
            className="min-h-[44px] bg-gold px-7 font-sub text-[11px] font-bold uppercase tracking-[0.2em] text-black transition-colors duration-300 hover:bg-gold-bright"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
