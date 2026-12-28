import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { PageBladeTransition } from "@/components/layout/PageBladeTransition";
import { FloatingWianjana } from "@/components/ui/FloatingWianjana";
import { useLanguage } from "@/context/LanguageContext";
import { useLearning } from "@/context/LearningContext";
import { scrollWindowInstant } from "@/lib/utils";

export function AppLayout() {
  const location = useLocation();
  const { content } = useLanguage();
  const { isExamActive, setExamActive } = useLearning();
  const prevPathnameRef = useRef(location.pathname);

  useEffect(() => {
    const brand = content.ui.brand.name;
    const path = location.pathname;
    let title = `${brand} · ${content.ui.brand.tagline}`;
    if (path === "/bab/wianjana") {
      title = `${content.chapters.wianjana.title} · ${brand}`;
    } else if (path === "/bab/pengangge-suara") {
      title = `${content.chapters["pengangge-suara"].title} · ${brand}`;
    } else if (path === "/bab/pengangge-tengenan") {
      title = `${content.chapters["pengangge-tengenan"].title} · ${brand}`;
    } else if (path === "/lab") {
      title = `${content.ui.labUi.pageTitle} · ${brand}`;
    } else if (path === "/ujian") {
      title = `${content.finalQuiz.title} · ${brand}`;
    }
    document.title = title;
  }, [location.pathname, content]);

  useEffect(() => {
    const pathnameChanged = prevPathnameRef.current !== location.pathname;
    prevPathnameRef.current = location.pathname;

    if (!pathnameChanged) return;
    if (!location.hash && !location.state?.scrollTo) {
      scrollWindowInstant(0);
    }
  }, [location.pathname, location.hash, location.state]);

  useEffect(() => {
    if (isExamActive && location.pathname !== "/ujian") {
      setExamActive(false);
    }
  }, [isExamActive, location.pathname, setExamActive]);

  const isHome = location.pathname === "/";

  return (
    <div className="min-h-dvh flex flex-col bg-obsidian text-chalk">
      <Navbar />
      <main id="main-content" className="flex-1 flex flex-col w-full">
        {isHome ? (
          <Outlet />
        ) : (
          <PageBladeTransition routeKey={location.pathname}>
            <Outlet />
          </PageBladeTransition>
        )}
      </main>
      <Footer />
      <FloatingWianjana />
    </div>
  );
}
