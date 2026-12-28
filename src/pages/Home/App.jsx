import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { NavaksaraSplash } from "@/components/hero/NavaksaraSplash";
import { LontarMap } from "@/components/lontar/LontarMap";
import { shouldShowSplash } from "@/lib/homeIntro";
import { scrollToSectionById } from "@/lib/utils";
import Hero from "./sections/Hero";
import HistorySection from "./sections/HistorySection";
import NameCardStudio from "./sections/NameCardStudio";
import LearningPathSelector from "./sections/LearningPathSelector";

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const [heroOpened, setHeroOpened] = useState(() => !shouldShowSplash());

  const openHero = useCallback(() => {
    setHeroOpened(true);
  }, []);

  const scrollToSection = useCallback((id) => {
    scrollToSectionById(id);
  }, []);

  useEffect(() => {
    const stateTarget = location.state?.scrollTo;
    const hashTarget = location.hash ? location.hash.slice(1) : null;
    const targetId = stateTarget ?? hashTarget;
    if (!targetId) return;

    const rafId = requestAnimationFrame(() => {
      scrollToSectionById(targetId);
    });

    if (stateTarget) {
      navigate(`${location.pathname}${location.hash}`, {
        replace: true,
        state: null,
      });
    }

    return () => cancelAnimationFrame(rafId);
  }, [location.hash, location.key, location.pathname, location.state, navigate]);

  return (
    <div className="flex-1 overflow-x-clip bg-obsidian text-chalk">
      <NavaksaraSplash onOpenHero={openHero} />
      <Hero
        opened={heroOpened}
        onExplore={() => scrollToSection("peta-lontar")}
        onReadHistory={() => scrollToSection("sejarah")}
      />
      <HistorySection />
      <NameCardStudio />
      <LearningPathSelector />
      <LontarMap />
    </div>
  );
}
