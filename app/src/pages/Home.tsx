import { useEffect, useState } from "react";
import Preloader from "@/components/Preloader";
import CookieConsent from "@/components/CookieConsent";
import Nav from "@/sections/Nav";
import Hero from "@/sections/Hero";
import Releases from "@/sections/Releases";
import Artists from "@/sections/Artists";
import Connect from "@/sections/Connect";
import Footer from "@/sections/Footer";
import { armSound } from "@/lib/audio";

export default function Home() {
  const [sceneReady, setSceneReady] = useState(false);
  const [started, setStarted] = useState(false);

  // safety: never hold the gate longer than 7s
  useEffect(() => {
    const t = setTimeout(() => setSceneReady(true), 7000);
    return () => clearTimeout(t);
  }, []);

  // the room tone starts when the gate lifts — or on the first gesture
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

        <Releases />

        <Artists />

        <Connect />
      </main>

      <Footer />
      <CookieConsent />
    </>
  );
}
