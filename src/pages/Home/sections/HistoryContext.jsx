import { useLayoutEffect, useRef, useState } from "react";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { gsap, prefersReducedMotion } from "@/lib/gsapMotion";

const VOWEL_SPECIMENS = [
  {
    id: "a",
    label: "a",
    glyph: "ᬓ",
    latin: "ka",
    ruleId: "Huruf dasar polos, otomatis berbunyi 'a'",
    ruleEn: "Plain base letter with built-in 'a'",
    example: "kaca · ᬓᬘ",
  },
  {
    id: "i",
    label: "i",
    glyph: "ᬓᬶ",
    latin: "ki",
    ruleId: "Ditambah Ulu di atas huruf",
    ruleEn: "Adds Ulu above the letter",
    example: "padi · ᬧᬤᬶ",
  },
  {
    id: "u",
    label: "u",
    glyph: "ᬓᬸ",
    latin: "ku",
    ruleId: "Ditambah Suku di bawah huruf",
    ruleEn: "Adds Suku below the letter",
    example: "guru · ᬕᬸᬭᬸ",
  },
  {
    id: "e",
    label: "é",
    glyph: "ᬓᬾ",
    latin: "ké",
    ruleId: "Ditambah Taleng di kiri huruf",
    ruleEn: "Adds Taleng on the left",
    example: "saté · ᬲᬢᬾ",
  },
  {
    id: "o",
    label: "o",
    glyph: "ᬓᭀ",
    latin: "ko",
    ruleId: "Ditambah Taleng Tedong di kiri dan kanan",
    ruleEn: "Adds Taleng Tedong on both sides",
    example: "kopi · ᬓᭀᬧᬶ",
  },
  {
    id: "mati",
    label: "mati",
    glyph: "ᬓ᭄",
    latin: "k",
    ruleId: "Ditambah Adeg-adeg untuk membuang bunyi 'a'",
    ruleEn: "Adds Adeg-adeg to drop the 'a' sound",
    example: "sakit · ᬲᬓᬶᬢ᭄",
  },
];

export default function HistoryContext({ history, language }) {
  const [selectedId, setSelectedId] = useState("a");
  const specimenRef = useRef(null);
  const active =
    VOWEL_SPECIMENS.find((item) => item.id === selectedId) ??
    VOWEL_SPECIMENS[0];

  useLayoutEffect(() => {
    const el = specimenRef.current;
    if (!el) return;
    const reduced = prefersReducedMotion();
    gsap.fromTo(
      el,
      { opacity: 0, y: reduced ? 0 : 6 },
      { opacity: 1, y: 0, duration: reduced ? 0.1 : 0.2, ease: "power2.out" },
    );
  }, [active.id]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
      <div className="lg:col-span-5 border border-line bg-obsidian-surface rounded-[12px] overflow-hidden flex flex-col divide-y divide-line">
        <div className="flex-1 p-5 sm:p-7 space-y-2.5 flex flex-col justify-center">
          <div className="h-7 flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-champagne font-medium">
              {language === "en" ? "01 · Everyday" : "01 · Profan"}
            </span>
            <span
              className="font-balinese text-lg !leading-none text-champagne/85"
              lang="ban"
              title="Pasar"
            >
              ᬧᬲᬃ
            </span>
          </div>
          <h3 className="font-display font-semibold text-lg sm:text-xl text-chalk leading-snug">
            {history.dualRoles.secularTitle}
          </h3>
          <p className="text-sm text-graphite leading-relaxed">
            {history.dualRoles.secularDescription}
          </p>
        </div>

        <div className="flex-1 p-5 sm:p-7 space-y-2.5 flex flex-col justify-center">
          <div className="h-7 flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-sage-light font-medium">
              {language === "en" ? "02 · Sacred" : "02 · Sakral"}
            </span>
            <span
              className="font-balinese text-lg !leading-none text-sage-light/85"
              lang="ban"
              title="Mantra"
            >
              ᬫᬦ᭄ᬢ᭄ᬭ
            </span>
          </div>
          <h3 className="font-display font-semibold text-lg sm:text-xl text-chalk leading-snug">
            {history.dualRoles.sacredTitle}
          </h3>
          <p className="text-sm text-graphite leading-relaxed">
            {history.dualRoles.sacredDescription}
          </p>
        </div>
      </div>

      <div className="lg:col-span-7 border border-line bg-obsidian-elevated rounded-[12px] p-5 sm:p-7 flex flex-col justify-between gap-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-champagne font-medium">
            {language === "en" ? "03 · Core Rule" : "03 · Konsep Dasar"}
          </span>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-graphite">
            {language === "en"
              ? "Slide or tap sounds"
              : "Geser atau klik bunyi"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-5 sm:gap-7 items-center">
          <div
            aria-live="polite"
            className="w-full sm:w-36 h-32 sm:h-36 rounded-[10px] border border-line bg-obsidian flex flex-col items-center justify-center gap-2 shrink-0 overflow-hidden"
          >
            <div
              ref={specimenRef}
              className="flex flex-col items-center justify-center gap-2"
            >
              <span
                className="font-balinese text-5xl sm:text-6xl text-champagne !leading-none"
                lang="ban"
              >
                {active.glyph}
              </span>
              <span className="font-mono text-sm font-semibold text-chalk">
                {active.latin}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 min-w-0">
            <h3 className="font-display font-semibold text-xl sm:text-2xl text-chalk leading-snug">
              {history.inherentVowelTitle}
            </h3>
            <p className="text-sm text-graphite leading-relaxed">
              {history.inherentVowelNote}
            </p>
            <div className="pt-2.5 border-t border-line flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs">
              <span className="text-chalk/90">
                {language === "en" ? active.ruleEn : active.ruleId}
              </span>
              <span
                className="font-mono text-champagne whitespace-nowrap"
                lang="ban"
              >
                {active.example}
              </span>
            </div>
          </div>
        </div>

        <SegmentedTabs
          items={VOWEL_SPECIMENS.map((item) => ({
            value: item.id,
            label: item.label,
          }))}
          value={active.id}
          onChange={setSelectedId}
          role="radiogroup"
          ariaLabel={
            language === "en"
              ? "Switch vowel sound on ka"
              : "Pilih bunyi pada huruf ka"
          }
          className="grid w-full grid-cols-6 gap-0.5 sm:gap-1 rounded-[10px] border border-line bg-obsidian-surface p-1"
          thumbClassName="rounded-[6px] bg-chalk"
          itemClassName="min-h-11 min-w-0 rounded-[6px] px-0.5 sm:px-2 font-mono text-[11px] sm:text-xs whitespace-nowrap"
          activeItemClassName="text-obsidian font-semibold"
          inactiveItemClassName="text-chalk/85 hover:text-chalk"
        />
      </div>
    </div>
  );
}
