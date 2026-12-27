import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { NavaksaraSplash } from "@/components/hero/NavaksaraSplash";
import { LontarMap } from "@/components/lontar/LontarMap";
import { shouldShowSplash } from "@/lib/homeIntro";
import Hero from "./sections/Hero";
import HistorySection from "./sections/HistorySection";
import NameCardStudio from "./sections/NameCardStudio";
import LearningPathSelector from "./sections/LearningPathSelector";

export default function Home() {
  const location = useLocation();
  const [heroOpened, setHeroOpened] = useState(() => !shouldShowSplash());

  const openHero = useCallback(() => {
    setHeroOpened(true);
  }, []);

  const scrollToSection = useCallback((id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    const targetId =
      location.state?.scrollTo ?? (location.hash ? location.hash.slice(1) : null);
    if (targetId) {
      requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
      });
    }
  }, [location.state, location.hash]);

  return (
    <main id="main-content" className="flex-1 overflow-x-clip bg-obsidian text-chalk">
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
    </main>
  );
}
