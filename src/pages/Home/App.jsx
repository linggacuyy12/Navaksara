import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { NavaksaraSplash } from "@/components/hero/NavaksaraSplash";
import { LontarMap } from "@/components/lontar/LontarMap";
import { rememberSplash, shouldShowSplash } from "@/lib/homeIntro";
import { scrollToSectionById } from "@/lib/utils";
import Hero from "./sections/Hero";
import HistorySection from "./sections/HistorySection";
import NameCardStudio from "./sections/NameCardStudio";
import LearningPathSelector from "./sections/LearningPathSelector";

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const hasInitialScrollTarget = Boolean(
    location.state?.scrollTo || location.hash,
  );
  const [mountSplash] = useState(
    () => !hasInitialScrollTarget && shouldShowSplash(),
  );
  const [heroOpened, setHeroOpened] = useState(() => !mountSplash);

  const openHero = useCallback(() => {
    setHeroOpened(true);
  }, []);

  const scrollToSection = useCallback((id) => {
    scrollToSectionById(id);
  }, []);

  useEffect(() => {
    if (hasInitialScrollTarget) {
      rememberSplash();
    }
  }, [hasInitialScrollTarget]);

  useEffect(() => {
    const stateTarget = location.state?.scrollTo;
    const hashTarget = location.hash ? location.hash.slice(1) : null;
    const targetId = stateTarget ?? hashTarget;
    if (!targetId) return;

    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        scrollToSectionById(targetId);
        if (stateTarget) {
          navigate(`${location.pathname}${location.hash}`, {
            replace: true,
            state: null,
          });
        }
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [location.hash, location.key, location.pathname, location.state, navigate]);

  return (
    <div className="flex-1 overflow-x-clip bg-obsidian text-chalk">
      {mountSplash && <NavaksaraSplash onOpenHero={openHero} />}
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
