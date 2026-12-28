import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { prefetchEnglishContent, useLanguage } from "@/context/LanguageContext";

const LANG_ITEMS = [
  { value: "id", label: "ID", ariaLabel: "Bahasa Indonesia" },
  { value: "en", label: "EN", ariaLabel: "English" },
];

export function LanguageToggle() {
  const { requestedLanguage, setLanguage } = useLanguage();

  return (
    <SegmentedTabs
      items={LANG_ITEMS}
      value={requestedLanguage}
      onChange={setLanguage}
      onItemHover={(hovered) => {
        if (hovered === "en") prefetchEnglishContent();
      }}
      ariaLabel="Language switcher"
      className="inline-flex items-center border border-line bg-obsidian-surface p-0.5 rounded-[8px] font-mono text-[11px] font-medium tracking-[0.06em]"
      thumbClassName="rounded-[5px] bg-chalk"
      itemClassName="min-h-9 min-[375px]:min-h-10 lg:min-h-8 px-2 min-[360px]:px-2.5 sm:px-3 py-1 rounded-[5px]"
      activeItemClassName="text-obsidian font-semibold"
      inactiveItemClassName="text-graphite hover:text-chalk"
    />
  );
}
