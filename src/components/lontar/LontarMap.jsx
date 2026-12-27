import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { LontarLeaf } from "@/components/lontar/LontarLeaf";
import { PisBolongPendulum } from "@/components/lontar/PisBolongPendulum";
import { useLanguage } from "@/context/LanguageContext";
import { useLearning } from "@/context/LearningContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { createRevealContext } from "@/lib/gsapMotion";

export function LontarMap() {
  const { content } = useLanguage();
  const { selectedLevel, completedChapters, quizScores } = useLearning();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const assemblyRef = useRef(null);

  useEffect(() => {
    const ctx = createRevealContext(assemblyRef.current, "[data-lontar-blade]", {
      y: 18,
      duration: 0.5,
      stagger: 0.08,
      scrollTrigger: true,
    });
    return () => ctx?.revert();
  }, []);

  return (
    <section
      id="peta-lontar"
      aria-labelledby="peta-lontar-heading"
      className="nv-flow-lontar text-chalk scroll-mt-[var(--nv-nav-h)]"
    >
      <div className="max-w-7xl mx-auto nv-safe-x py-12 md:py-24 [@media(orientation:landscape)_and_(max-height:520px)]:py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 md:mb-10 pb-6 border-b border-line">
          <div className="space-y-2 max-w-xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-champagne">
              04 · {content.ui.nav.lontarMap}
            </p>
            <h2
              id="peta-lontar-heading"
              className="font-display font-semibold text-[1.75rem] sm:text-5xl text-chalk tracking-[-0.032em] leading-[1.08]"
            >
              {content.ui.lontarMap.heading}
            </h2>
            <p className="text-sm text-graphite leading-relaxed">
              {content.ui.lontarMap.subheading}
            </p>
          </div>

          <p className="text-xs text-graphite max-w-full md:max-w-[280px] md:text-right leading-relaxed border-l md:border-l-0 md:border-r border-line pl-3 md:pl-0 md:pr-3">
            {isDesktop
              ? content.ui.lontarMap.desktopHint
              : content.ui.lontarMap.mobileHint}
          </p>
        </div>

        {/* Hanging 4-Blade Lontar Manuscript Assembly */}
        <div
          ref={assemblyRef}
          className="relative max-w-[1040px] mx-auto pt-8 pb-10 isolate"
        >
          {/* Subtle museum spotlight behind hanging golden palm-leaf manuscripts */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-10 bottom-10 -z-10"
            style={{
              background:
                "radial-gradient(ellipse 68% 48% at 50% 45%, rgba(230, 194, 122, 0.08), transparent 72%)",
            }}
          />

          {/* Top traditional binding anchor */}
          <div
            aria-hidden="true"
            className="absolute top-0 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none"
          >
            <div className="w-5 h-5 rounded-full border-2 border-[#A88138] bg-obsidian flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-champagne" />
            </div>
          </div>

          {/* Vertical braided center cord behind the blades */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-2 bottom-20 left-1/2 -translate-x-1/2 w-[3px] z-0 bg-[#5E462C]"
          >
            <div className="w-full h-full border-l border-dashed border-[#E6C27A]/70" />
          </div>

          {/* 4 Lontar Blades (01–03 Core + 04 Ujian Lontar) */}
          <div className="relative z-10 flex flex-col gap-5">
            {content.blades.map((blade) => {
              const isRecommended = selectedLevel
                ? blade.recommendedFor.includes(selectedLevel)
                : false;
              const isCompleted = completedChapters.includes(blade.id);

              return (
                <LontarLeaf
                  key={blade.id}
                  blade={blade}
                  isRecommended={isRecommended}
                  isCompleted={isCompleted}
                  quizScore={quizScores[blade.id]}
                  onOpen={() => navigate(blade.slug, { state: { transitionDir: 1 } })}
                />
              );
            })}
          </div>

          <PisBolongPendulum />
        </div>
      </div>
    </section>
  );
}
