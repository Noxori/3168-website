import { useEffect, useState } from "react";
import Preloader from "@/components/Preloader";
import CookieConsent from "@/components/CookieConsent";
import Nav from "@/sections/Nav";
import Hero from "@/sections/Hero";
import Releases from "@/sections/Releases";
import Artists from "@/sections/Artists";
import Connect from "@/sections/Connect";
import Footer from "@/sections/Footer";

export default function Home() {
  const [sceneReady, setSceneReady] = useState(false);
  const [started, setStarted] = useState(false);

  // safety: never hold the gate longer than 7s
  useEffect(() => {
    const t = setTimeout(() => setSceneReady(true), 7000);
    return () => clearTimeout(t);
  }, []);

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
