import { ArrowRight, Check } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export function LontarLeaf({
  blade,
  isRecommended,
  isCompleted,
  quizScore,
  onOpen,
}) {
  const { language, content } = useLanguage();
  const isExamBlade = blade.id === 4;
  const mapCopy = content.ui.lontarMap;

  return (
    <button
      data-lontar-blade
      type="button"
      onClick={onOpen}
      className={`group relative flex min-h-[126px] w-full cursor-pointer select-none flex-col justify-between gap-2.5 overflow-hidden rounded-[24px] border px-9 py-3.5 text-left focus-visible:outline-2 focus-visible:outline-champagne focus-visible:outline-offset-2 md:h-[132px] md:min-h-0 md:grid md:grid-cols-12 md:items-center md:gap-4 md:px-[8.5%] md:py-3 ${isExamBlade ? "border-[#A88138]" : "border-[#8A6338]"} ${isRecommended ? "ring-2 ring-champagne ring-offset-2 ring-offset-obsidian" : ""}`}
      style={{
        background: isExamBlade
          ? "linear-gradient(180deg, #E2C27E 0%, #B89143 100%)"
          : "linear-gradient(180deg, #DEC08A 0%, #C79E5E 100%)",
        boxShadow:
          "inset 0 1px 0 rgba(255, 250, 236, 0.55), inset 0 -2px 5px rgba(110, 78, 43, 0.25), 0 18px 34px -14px rgba(0, 0, 0, 0.72)",
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(110, 78, 43, 0.1) 0 1px, transparent 1px 3px)",
        }}
      />

      <svg
        aria-hidden="true"
        viewBox="0 0 1000 132"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <line x1="18" y1="26" x2="982" y2="26" stroke="#6E4E2B" strokeOpacity="0.22" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <line x1="14" y1="52" x2="986" y2="52" stroke="#6E4E2B" strokeOpacity="0.22" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <line x1="14" y1="80" x2="986" y2="80" stroke="#6E4E2B" strokeOpacity="0.22" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <line x1="18" y1="106" x2="982" y2="106" stroke="#6E4E2B" strokeOpacity="0.22" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 size-2.5 -translate-y-1/2 rounded-full bg-ink-deep/85 ring-1 ring-[#6E4E2B] sm:left-[4.5%] md:left-[5%]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 size-2.5 -translate-y-1/2 rounded-full bg-ink-deep/85 ring-1 ring-[#6E4E2B] sm:right-[4.5%] md:right-[5%]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 z-20 hidden size-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#3A2B1C] ring-1 ring-[#6E4E2B] md:flex"
      >
        <span
          className="relative flex h-3.5 w-1 items-center justify-center rounded-full"
          style={{
            backgroundImage:
              "repeating-linear-gradient(135deg, #5E462C 0 2.5px, #8A6338 2.5px 4px, #DEC08A 4px 5.5px)",
          }}
        >
          <span className="size-1.5 rounded-full bg-[#DEC08A]/75 ring-1 ring-[#5E462C]" />
        </span>
      </span>

      <div className="relative z-10 flex flex-col justify-center gap-1 md:col-span-5 md:pr-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold tracking-[0.16em] text-ink-deep">
            {blade.number}
          </span>

          {isCompleted && (
            <span className="inline-flex items-center gap-1 rounded-[2px] bg-forest px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-parchment">
              <Check className="size-2.5" strokeWidth={2.5} />
              {mapCopy.statusCompleted}
              {quizScore ? ` · ${quizScore.score}/${quizScore.total}` : ""}
            </span>
          )}

          {isRecommended && (
            <span className="rounded-[2px] bg-ink-deep px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-gold-light">
              {mapCopy.recommendedTag}
            </span>
          )}

          {isExamBlade && !isCompleted && (
            <span className="rounded-[2px] border border-[#6E4E2B] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-deep">
              {language === "en" ? "Exam" : "Ujian"}
            </span>
          )}
        </div>
        <h3 className="font-display text-[1.15rem] font-semibold leading-snug text-ink-deep sm:text-xl lg:text-[26px]">
          {blade.title}
        </h3>
      </div>

      <div aria-hidden="true" className="hidden md:col-span-2 md:block" />

      <div className="relative z-10 flex items-center justify-between gap-3 border-t border-[#6E4E2B]/20 pt-1.5 md:col-span-5 md:justify-end md:border-t-0 md:pl-6 md:pt-0">
        <span className="font-balinese text-lg leading-none text-ink-deep sm:text-xl">
          {blade.accentGlyphs}
        </span>
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 text-ink-deep md:w-auto md:flex-col md:items-end md:gap-1.5">
          <span className="font-mono text-[11px]">
            ~{blade.estimatedMinutes} {mapCopy.minutesUnit}
          </span>
          <span className="inline-flex items-center gap-1 border-b border-[#6E4E2B] pb-0.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] transition-transform duration-200 group-hover:translate-x-0.5">
            {mapCopy.openBladeAction}
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </span>
        </div>
      </div>
    </button>
  );
}
