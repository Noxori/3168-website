import { useEffect, type ReactNode } from "react";
import Nav from "@/sections/Nav";
import Footer from "@/sections/Footer";
import CookieConsent from "@/components/CookieConsent";

interface PageShellProps {
  title: string;
  children: ReactNode;
}

/** Shared chrome for sub-pages: fixed nav, content below it, footer, consent. */
export default function PageShell({ title, children }: PageShellProps) {
  useEffect(() => {
    document.title = `${title} — 3168 Label`;
  }, [title]);

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Nav />
      <main id="main" className="bg-black pt-[72px]">
        {children}
      </main>
      <Footer />
      <CookieConsent />
    </>
  );
}
