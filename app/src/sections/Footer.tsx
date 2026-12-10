import { Link } from "react-router";
import { LABEL_EMAIL, LEGAL_LINKS, LISTEN_LINKS } from "@/data/content";

export default function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-black" aria-label="Footer">
      <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-10 px-4 py-14 md:grid-cols-4 md:px-8 md:py-20">
        <div className="col-span-2 md:col-span-1">
          <Link to="/" className="font-display text-3xl leading-none text-white">
            3168
          </Link>
          <p className="mt-4 max-w-[220px] font-mono text-[11px] uppercase leading-[1.9] tracking-[0.18em] text-white/55">
            A luxury music label. Los Angeles.
          </p>
          <a
            href={`mailto:${LABEL_EMAIL}`}
            className="mt-4 inline-block font-mono text-[11px] uppercase tracking-[0.18em] text-white/70 underline decoration-white/25 underline-offset-4 transition-colors hover:text-gold"
          >
            {LABEL_EMAIL}
          </a>
        </div>

        <nav aria-label="Site">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-gold">/Site</p>
          <ul className="mt-4 space-y-2">
            {[
              { label: "Releases", href: "/releases" },
              { label: "Merch", href: "/merch" },
              { label: "Contact", href: "/contact" },
            ].map(item => (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/60 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Legal">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-gold">/Legal</p>
          <ul className="mt-4 space-y-2">
            {LEGAL_LINKS.map(item => (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/60 transition-colors hover:text-white"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Social">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-gold">/Social</p>
          <ul className="mt-4 space-y-2">
            {LISTEN_LINKS.map(item => (
              <li key={item.label}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Search ${item.label} for 3168 Label`}
                  className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/60 transition-colors hover:text-white"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="mx-auto flex max-w-[1600px] flex-col gap-2 border-t border-white/10 px-4 py-6 md:flex-row md:items-center md:justify-between md:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/55">
          © {new Date().getFullYear()} 3168 Label. All rights reserved.
        </p>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/55">
          Built from concrete. Finished in gold.
        </p>
      </div>
    </footer>
  );
}
