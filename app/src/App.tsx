import { useEffect } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router";
import Home from "./pages/Home";
import ReleasesPage from "./pages/ReleasesPage";
import MerchPage from "./pages/MerchPage";
import ContactPage from "./pages/ContactPage";
import Legal from "./pages/Legal";
import NotFound from "./pages/NotFound";
import { initSmoothScroll } from "./lib/motion";
import PlayerBar from "./components/PlayerBar";

export default function App() {
  const location = useLocation();

  useEffect(() => {
    initSmoothScroll();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <>
      <div style={{ paddingBottom: "calc(96px + env(safe-area-inset-bottom))" }}>
        <Routes>
      <Route path="/" element={<Home />} />
      {/* kept in the repo, unmounted: one commit brings them back */}
      <Route path="/artists" element={<Navigate to="/releases" replace />} />
      <Route path="/releases" element={<ReleasesPage />} />
      <Route path="/merch" element={<MerchPage />} />
      <Route path="/manifesto" element={<Navigate to="/" replace />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/:slug" element={<Legal />} />
      <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <PlayerBar />
    </>
  );
}
