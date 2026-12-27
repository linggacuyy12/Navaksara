import { ArrowUpRight, Check } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const LEAF_BASE_BG =
  "linear-gradient(178deg, #F4E0B5 0%, #E7C88B 52%, #D8B16D 100%)";
const LEAF_EXAM_BG =
  "linear-gradient(178deg, #F7E8C3 0%, #EAC983 52%, #CCA052 100%)";

export function LontarLeaf({
  blade,
  isRecommended,
  isCompleted,
  onOpen,
}) {
  const { content } = useLanguage();
  const isExamBlade = blade.id === 4;
  const { lontarMap } = content.ui;

  return (
    <button
      data-lontar-blade
      type="button"
      onClick={onOpen}
      className={[
        "group relative w-full min-h-[126px] md:h-[132px] rounded-[24px] border overflow-hidden select-none cursor-pointer text-left",
        "transition-transform duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne",
        isExamBlade ? "border-[#A88138]" : "border-[#8A6338]",
        isRecommended
          ? "ring-2 ring-champagne ring-offset-2 ring-offset-obsidian"
          : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        background: isExamBlade ? LEAF_EXAM_BG : LEAF_BASE_BG,
        boxShadow: isExamBlade
          ? "0 18px 40px rgba(0, 0, 0, 0.56), inset 0 1px 0 rgba(255, 248, 224, 0.65)"
          : "0 14px 30px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 248, 224, 0.55)",
      }}
    >
      {/* Subtle palm-leaf horizontal fiber texture */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(110,78,43,0.18) 0px, rgba(110,78,43,0.18) 1px, transparent 1px, transparent 8px)",
        }}
      />

      {/* Left & right traditional binding holes */}
      <span
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-ink-deep/80 ring-1 ring-[#6E4E2B]/70"
      />
      <span
        aria-hidden="true"
        className="hidden sm:block pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-ink-deep/80 ring-1 ring-[#6E4E2B]/70"
      />

      {/* Center binding hole */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-2.5 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-ink-deep/85 ring-1 ring-[#A88138]"
      />

      <div className="relative z-10 h-full px-5 sm:px-10 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5B3E1D]">
              {lontarMap.bladePrefix} {blade.number}
            </span>

            {isRecommended && (
              <span className="rounded-[4px] bg-[#161412] text-[#F0CE86] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em]">
                {lontarMap.recommendedBadge}
              </span>
            )}

            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-[4px] bg-[#243C30] text-[#E6F7EE] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em]">
                <Check className="w-3 h-3" aria-hidden="true" />
                {lontarMap.completedBadge}
              </span>
            )}
          </div>

          <h3 className="font-display font-semibold text-xl sm:text-2xl text-ink-deep leading-tight">
            {blade.title}
          </h3>
          <p className="text-xs sm:text-sm text-[#433320] leading-snug line-clamp-2">
            {blade.shortDescription}
          </p>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
          <span
            className="font-balinese text-xl sm:text-2xl text-[#5B3E1D] leading-none"
            lang="ban"
          >
            {blade.accentGlyphs}
          </span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-deep group-hover:translate-x-0.5 transition-transform">
            <span>{blade.badgeLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </button>
  );
}
