import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useLearning } from "@/context/LearningContext";

const LEVEL_ORDER = ["beginner", "intermediate", "explorer"];

const LEVEL_CHALLENGE = {
  beginner: {
    glyph: "ᬫᬢ",
    reading: "mata",
    cueId: "Belum bisa baca kata ini?",
    cueEn: "Can't read this word yet?",
    href: "/bab/wianjana",
    ctaId: "Mulai dari Bilah 01",
    ctaEn: "Start at Blade 01",
  },
  intermediate: {
    glyph: "ᬓᭀᬧᬶ",
    reading: "kopi",
    cueId: "Tahu huruf dasarnya, bingung vokalnya?",
    cueEn: "Know base letters, unsure on vowels?",
    href: "/bab/pengangge-suara",
    ctaId: "Lanjut ke Bilah 02",
    ctaEn: "Continue to Blade 02",
  },
  explorer: {
    glyph: "ᬧᬲᬃ ᬩᬤᬸᬂ",
    reading: "Pasar Badung",
    cueId: "Langsung terbaca dalam sekali lihat?",
    cueEn: "Read this in one glance?",
    href: "/ujian",
    ctaId: "Langsung ke Ujian Lontar",
    ctaEn: "Jump to Lontar Exam",
  },
};

export default function LearningPathSelector() {
  const { language, content } = useLanguage();
  const { selectedLevel, setSelectedLevel } = useLearning();
  const activeChallenge = selectedLevel
    ? LEVEL_CHALLENGE[selectedLevel]
    : LEVEL_CHALLENGE.beginner;

  return (
    <section
      id="mulai-belajar"
      aria-labelledby="level-selector-heading"
      className="nv-flow-level nv-cv-auto scroll-mt-[var(--nv-nav-h)] text-chalk"
    >
      <div className="nv-safe-x mx-auto max-w-7xl py-9 sm:py-12 lg:py-16">
        <div className="mb-5 max-w-2xl space-y-2 sm:mb-7 lg:mb-9">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-champagne">
            03 · {language === "en" ? "Learning Path" : "Jalur Belajar"}
          </p>
          <h2
            id="level-selector-heading"
            className="font-display text-[1.75rem] font-semibold leading-[1.08] tracking-[-0.018em] text-chalk sm:text-4xl"
          >
            {content.ui.levelSelector.heading}
          </h2>
          <p className="text-sm leading-relaxed text-graphite sm:text-[15px]">
            {language === "en"
              ? "Try reading the three Balinese words below, then pick the one that matches where you are."
              : "Coba baca tiga contoh aksara di bawah, lalu pilih yang paling cocok dengan posisimu sekarang."}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:gap-3 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-line lg:border-y lg:border-line">
          {LEVEL_ORDER.map((levelKey, index) => {
            const item = content.ui.levelSelector.options[levelKey];
            const challenge = LEVEL_CHALLENGE[levelKey];
            const isSelected = selectedLevel === levelKey;

            return (
              <button
                key={levelKey}
                type="button"
                onClick={() => setSelectedLevel(levelKey)}
                aria-pressed={isSelected}
                className={`group relative flex w-full cursor-pointer items-stretch justify-between gap-3 rounded-[10px] border px-3.5 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-champagne focus-visible:outline-offset-2 sm:gap-5 sm:px-5 sm:py-4 lg:flex-col lg:gap-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:px-6 lg:py-7 lg:first:pl-0 lg:last:pr-0 lg:focus-visible:outline-offset-[-2px] ${
                  isSelected
                    ? "border-champagne/70 bg-champagne/[0.06]"
                    : "border-line bg-obsidian-surface/60 hover:border-champagne/40 active:bg-obsidian-elevated"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 hidden h-[2px] transition-colors lg:block ${
                    isSelected ? "bg-champagne" : "bg-transparent"
                  }`}
                />

                <div className="order-2 flex min-w-[100px] max-w-[44%] shrink-0 flex-col items-end justify-center border-l border-line/70 pl-3 text-right sm:min-w-[144px] sm:pl-5 lg:order-1 lg:min-w-0 lg:max-w-none lg:flex-row lg:flex-wrap lg:items-baseline lg:justify-start lg:gap-x-3 lg:gap-y-1 lg:border-l-0 lg:pl-0 lg:text-left">
                  <span
                    lang="ban"
                    className={`font-balinese text-[21px] leading-[1.55] transition-colors min-[380px]:text-[25px] sm:text-3xl lg:text-4xl ${
                      isSelected
                        ? "text-champagne"
                        : "text-chalk/90 group-hover:text-champagne"
                    }`}
                  >
                    {challenge.glyph}
                  </span>
                  <span
                    className={`font-mono text-[11px] transition-colors sm:text-xs ${
                      isSelected
                        ? "font-medium text-champagne"
                        : "text-graphite/75 group-hover:text-champagne/80"
                    }`}
                  >
                    {isSelected ? `= ${challenge.reading}` : "= ?"}
                  </span>
                </div>

                <div className="order-1 flex min-w-0 flex-1 flex-col justify-between gap-2.5 lg:order-2 lg:gap-4">
                  <div className="space-y-1">
                    <h3 className="font-display text-[15px] font-semibold leading-snug text-chalk sm:text-lg lg:text-xl">
                      <span
                        className={`mr-1.5 font-mono text-xs font-normal tabular-nums transition-colors sm:mr-2 ${
                          isSelected ? "text-champagne" : "text-graphite"
                        }`}
                      >
                        0{index + 1} ·
                      </span>
                      {item.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-graphite sm:text-sm">
                      {language === "en" ? challenge.cueEn : challenge.cueId}
                    </p>
                  </div>

                  <span
                    className={`font-mono text-[10.5px] leading-snug transition-colors sm:text-[11px] ${
                      isSelected ? "text-champagne" : "text-graphite/85"
                    }`}
                  >
                    {item.recommendation}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-col gap-2.5 border-t border-line/60 pt-3.5 text-xs sm:mt-5 sm:flex-row sm:items-center sm:justify-between lg:border-t-0 lg:pt-0">
          <p className="text-graphite">
            {selectedLevel
              ? language === "en"
                ? "Your pick is highlighted on the Study Map below."
                : "Pilihanmu sudah ditandai di Peta Belajar di bawah."
              : language === "en"
                ? "All 4 blades stay open anytime."
                : "Semua 4 bilah tetap terbuka bebas kapan saja."}
          </p>

          <Link
            to={activeChallenge.href}
            state={{ transitionDir: 1 }}
            className="inline-flex min-h-11 w-full items-center justify-between gap-2 rounded-[8px] border border-champagne/40 bg-champagne/[0.07] px-4 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-champagne transition-colors hover:text-chalk focus-visible:outline-2 focus-visible:outline-champagne focus-visible:outline-offset-2 sm:w-auto sm:justify-end sm:border-0 sm:bg-transparent sm:px-0 sm:py-0"
          >
            <span>
              {language === "en"
                ? activeChallenge.ctaEn
                : activeChallenge.ctaId}
            </span>
            <ArrowRight aria-hidden="true" className="size-3.5 shrink-0" />
          </Link>
        </div>
      </div>
    </section>
  );
}
