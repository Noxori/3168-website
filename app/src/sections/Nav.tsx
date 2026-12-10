import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";

const LINKS = [
  { label: "Releases", href: "/releases" },
  { label: "Merch", href: "/merch" },
  { label: "Contact", href: "/contact" },
];

const mono = "font-mono text-[10px] uppercase tracking-[0.18em]";

export default function Nav() {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [laxTime, setLaxTime] = useState("");
  const lastY = useRef(0);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const tick = () => setLaxTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y > 160 && y > lastY.current) setHidden(true);
        else if (y < lastY.current - 4 || y <= 160) setHidden(false);
        lastY.current = y;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-[100] border-b border-white/10 bg-black/85 backdrop-blur-md transition-[transform,opacity] duration-300"
        style={{
          transform: hidden && !open ? "translateY(-110%)" : "translateY(0)",
          opacity: hidden && !open ? 0 : 1,
          paddingTop: "env(safe-area-inset-top)",
        }}
      >
        <nav
          aria-label="Primary"
          className="mx-auto grid h-[60px] max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 md:px-8"
        >
          {/* left: links */}
          <ul className="hidden items-center gap-5 lg:flex">
            {LINKS.map(item => (
              <li key={item.href}>
                <NavLink
                  to={item.href}
                  className={({ isActive }) =>
                    `${mono} transition-colors duration-200 ${
                      isActive
                        ? "text-white underline decoration-gold decoration-1 underline-offset-4"
                        : "text-white/60 hover:text-white"
                    }`
                  }
                >
                  {item.label}
                  <span aria-hidden="true">.</span>
                </NavLink>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="flex h-11 w-11 flex-col items-center justify-center gap-[5px] lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(v => !v)}
          >
            <span className={`h-px w-5 bg-white transition-transform ${open ? "translate-y-[3px] rotate-45" : ""}`} />
            <span className={`h-px w-5 bg-white transition-transform ${open ? "-translate-y-[3px] -rotate-45" : ""}`} />
          </button>

          {/* centre: wordmark */}
          <Link to="/" aria-label="3168 Label — home" className="justify-self-center">
            <span className="font-display text-2xl leading-none tracking-[0.12em] text-white">
              3168
            </span>
          </Link>

          {/* right: clock + cart */}
          <div className="flex items-center justify-end gap-3 md:gap-5">
            <p className={`hidden ${mono} text-white/40 md:block`} aria-label="Current time in Los Angeles">
              LAX <span className="tabular-nums text-white/70">{laxTime}</span>
            </p>
            <Link
              to="/merch"
              className={`${mono} flex min-h-[44px] items-center gap-2 border border-dashed border-white/40 px-3 text-white/80 transition-colors hover:border-gold hover:text-gold`}
            >
              Cart <span className="tabular-nums text-gold">[0]</span>
            </Link>
          </div>
        </nav>
      </header>

      {/* mobile menu */}
      <div
        className={`fixed inset-0 z-[90] flex flex-col justify-center bg-black px-6 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] lg:hidden ${
          open ? "translate-y-0" : "pointer-events-none -translate-y-full"
        }`}
        role="dialog"
        aria-modal={open}
        aria-label="Menu"
        aria-hidden={!open}
        inert={!open ? true : undefined}
      >
        <ul className="space-y-2">
          {LINKS.map((item, i) => (
            <li
              key={item.href}
              className={`transition-all duration-500 ${open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
              style={{ transitionDelay: open ? `${120 + i * 50}ms` : "0ms" }}
            >
              <Link
                to={item.href}
                onClick={() => setOpen(false)}
                className="font-display block text-5xl leading-[1.05] text-white"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className={`${mono} mt-10 text-white/40`}>3168 — Los Angeles</p>
      </div>
    </>
  );
}
