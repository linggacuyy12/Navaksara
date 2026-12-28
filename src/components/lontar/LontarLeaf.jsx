import { memo, useEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { softClamp } from "@/lib/lontarPhysics";
import { cn } from "@/lib/utils";

const PASIHAN_LINES_STYLE = {
  backgroundImage:
    "linear-gradient(180deg, transparent 19%, rgba(110,78,43,0.2) 19.6%, transparent 20.4%, transparent 39%, rgba(110,78,43,0.2) 39.6%, transparent 40.4%, transparent 60%, rgba(110,78,43,0.2) 60.6%, transparent 61.4%, transparent 80%, rgba(110,78,43,0.2) 80.6%, transparent 81.4%)",
};

function LontarLeafBody({
  blade,
  isRecommended,
  isCompleted,
  quizScore,
  isExamBlade,
}) {
  const { language, content } = useLanguage();
  const mapCopy = content.ui.lontarMap;

  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={PASIHAN_LINES_STYLE}
      />

      <span
        aria-hidden="true"
        className="absolute top-1/2 -translate-y-1/2 left-3 sm:left-[4.5%] md:left-[5%] w-2.5 h-2.5 rounded-full bg-ink-deep/85 ring-1 ring-[#6E4E2B] pointer-events-none"
      />

      <span
        aria-hidden="true"
        className="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 z-20 w-4 h-4 rounded-full bg-[#3A2B1C] ring-1 ring-[#6E4E2B] hidden md:flex items-center justify-center pointer-events-none"
      >
        <span
          className="relative w-[4px] h-[14px] rounded-full flex items-center justify-center"
          style={{
            backgroundImage:
              "repeating-linear-gradient(135deg, #5E462C 0 2.5px, #8A6338 2.5px 4px, #DEC08A 4px 5.5px)",
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#DEC08A]/75 ring-1 ring-[#5E462C]" />
        </span>
      </span>

      <span
        aria-hidden="true"
        className="absolute top-1/2 -translate-y-1/2 right-3 sm:right-[4.5%] md:right-[5%] w-2.5 h-2.5 rounded-full bg-ink-deep/85 ring-1 ring-[#6E4E2B] pointer-events-none"
      />

      <div className="relative z-10 h-full grid grid-cols-1 md:grid-cols-12 items-center px-9 sm:px-[8.5%] py-3.5 md:py-3 gap-2.5 md:gap-4">
        <div className="md:col-span-5 flex flex-col justify-center pr-0 md:pr-6 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs font-semibold tracking-[0.16em] text-ink-deep">
              {blade.number}
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] px-2 py-0.5 bg-forest text-parchment rounded-[2px]">
                <Check className="w-2.5 h-2.5" strokeWidth={2.5} aria-hidden="true" />
                <span>
                  {mapCopy.statusCompleted}
                  {quizScore ? ` · ${quizScore.score}/${quizScore.total}` : ""}
                </span>
              </span>
            )}
            {isRecommended && (
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] px-2 py-0.5 bg-ink-deep text-gold-light rounded-[2px]">
                {mapCopy.recommendedTag}
              </span>
            )}
            {isExamBlade && !isCompleted && (
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] px-2 py-0.5 border border-[#6E4E2B] text-ink-deep rounded-[2px]">
                {language === "en" ? "Exam" : "Ujian"}
              </span>
            )}
          </div>
          <h3 className="font-display text-[1.15rem] sm:text-xl lg:text-[26px] font-semibold text-ink-deep leading-snug">
            {blade.title}
          </h3>
        </div>

        <div className="hidden md:block md:col-span-2" aria-hidden="true" />

        <div className="md:col-span-5 flex items-center justify-between md:justify-end gap-3 pl-0 md:pl-6">
          <div className="w-full md:w-auto flex flex-wrap items-center justify-between md:flex-col md:items-end gap-2 md:gap-1.5 pt-1.5 md:pt-0 border-t border-[#6E4E2B]/20 md:border-t-0">
            <span
              className="font-balinese text-lg sm:text-xl text-ink-deep leading-none"
              lang="ban"
            >
              {blade.accentGlyphs}
            </span>
            <div className="flex items-center gap-3 text-xs text-ink-deep">
              <span className="font-mono text-[11px]">
                ~{blade.estimatedMinutes} {mapCopy.minutesUnit}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] border-b border-[#6E4E2B] pb-0.5">
                {mapCopy.openBladeAction}
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export const LontarLeaf = memo(function LontarLeaf({
  blade,
  index,
  isRecommended,
  isCompleted,
  quizScore,
  isDesktop,
  reduceMotion,
  registerRefs,
  onLocalTarget,
  onLeafInfluence,
  onDraggingChange,
  onOpen,
}) {
  const leafRef = useRef(null);
  const sheenRef = useRef(null);
  const dragStartRef = useRef(null);
  const didDragRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  const isExamBlade = blade.id === 4;

  useEffect(() => {
    registerRefs(index, leafRef.current, sheenRef.current);
    return () => registerRefs(index, null, null);
  }, [index, isDesktop, reduceMotion, registerRefs]);

  useEffect(() => {
    if (!isDragging || !isDesktop || reduceMotion) return;

    const handleMove = (event) => {
      const start = dragStartRef.current;
      if (!start) return;
      const rawDx = event.clientX - start.x;
      const rawDy = event.clientY - start.y;
      if (Math.hypot(rawDx, rawDy) > 7) didDragRef.current = true;

      const dx = softClamp(rawDx, 68);
      const dy = softClamp(rawDy, 28);
      onLocalTarget(index, dx, dy, 1);
      onLeafInfluence(dx * 0.6, dy * 0.45);
    };

    const handleUp = () => {
      dragStartRef.current = null;
      onLocalTarget(index, 0, 0, 0);
      onLeafInfluence(0, 0);
      onDraggingChange(index, false);
      setIsDragging(false);
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 0);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    window.addEventListener("blur", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
      window.removeEventListener("blur", handleUp);
    };
  }, [
    index,
    isDesktop,
    isDragging,
    onDraggingChange,
    onLeafInfluence,
    onLocalTarget,
    reduceMotion,
  ]);

  const handlePointerDown = (event) => {
    if (
      !isDesktop ||
      reduceMotion ||
      event.pointerType !== "mouse" ||
      event.button !== 0
    ) {
      return;
    }
    dragStartRef.current = { x: event.clientX, y: event.clientY };
    didDragRef.current = false;
    onDraggingChange(index, true);
    setIsDragging(true);
  };

  const handlePointerMove = (event) => {
    if (!isDesktop || reduceMotion || isDragging || event.pointerType !== "mouse") {
      return;
    }
    const el = leafRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = Math.max(
      -1,
      Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)),
    );
    const relY = Math.max(
      -1,
      Math.min(1, (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)),
    );
    onLocalTarget(index, relX * 20, relY * 9, 1);
    onLeafInfluence(relX * 18 * (0.62 + index * 0.14), relY * 7);
  };

  const handlePointerLeave = () => {
    if (!isDesktop || isDragging) return;
    onLocalTarget(index, 0, 0, 0);
    onLeafInfluence(0, 0);
  };

  const handleClick = () => {
    if (didDragRef.current) return;
    onOpen();
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onOpen();
    }
  };

  return (
    <div
      ref={leafRef}
      data-lontar-blade
      role="link"
      tabIndex={0}
      aria-label={`${blade.number} · ${blade.title}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transformOrigin: "50% 50%",
        background: isExamBlade
          ? "linear-gradient(180deg, #E2C27E 0%, #B89143 100%)"
          : "linear-gradient(180deg, #DEC08A 0%, #C79E5E 100%)",
        boxShadow: isDesktop
          ? "inset 0 1px 0 rgba(255, 250, 236, 0.55), inset 0 -2px 5px rgba(110, 78, 43, 0.25), 0 18px 34px -14px rgba(0, 0, 0, 0.72)"
          : "inset 0 1px 0 rgba(255, 250, 236, 0.5), 0 10px 20px -10px rgba(0, 0, 0, 0.62)",
      }}
      className={cn(
        "group relative w-full min-h-[126px] md:h-[132px] rounded-[24px] border overflow-hidden select-none cursor-pointer transition-[border-color] duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne active:scale-[0.992]",
        isExamBlade ? "border-[#A88138]" : "border-[#8A6338]",
        isDragging && "cursor-grabbing z-30 will-change-transform",
        isRecommended &&
          "ring-2 ring-champagne ring-offset-2 ring-offset-obsidian",
      )}
    >
      {isDesktop && !reduceMotion && (
        <div
          ref={sheenRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="absolute inset-0 pointer-events-none"
        />
      )}
      <LontarLeafBody
        blade={blade}
        isRecommended={isRecommended}
        isCompleted={isCompleted}
        quizScore={quizScore}
        isExamBlade={isExamBlade}
      />
    </div>
  );
});
