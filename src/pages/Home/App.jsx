import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { LontarMap } from "@/components/lontar/LontarMap";
import Hero from "./sections/Hero";
import HistorySection from "./sections/HistorySection";
import NameCardStudio from "./sections/NameCardStudio";
import LearningPathSelector from "./sections/LearningPathSelector";

export default function Home() {
  const location = useLocation();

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
      <Hero />
      <HistorySection />
      <NameCardStudio />
      <LearningPathSelector />
      <LontarMap />
    </main>
  );
}
