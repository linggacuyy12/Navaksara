import { useEffect, useRef, useState } from "react";
import { ArrowDown, BookOpen, Compass, Layers } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useLearning } from "@/context/LearningContext";
import { useTheme } from "@/context/ThemeContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { readDeviceCapability } from "@/lib/devicePerformance";
import { createRevealContext } from "@/lib/gsapMotion";
import { LontarSunbeam } from "@/components/hero/LontarSunbeam";
import LontarWorkbench from "./LontarWorkbench";
import {
	DEFAULT_PRESET_ID,
	resolveWorkbenchSyllables,
	toggleWorkbenchTile,
	WORKBENCH_PRESETS
} from "./workbenchData";

const HERO_FACTS = {
	id: [
		{ icon: BookOpen, label: "18 Huruf Dasar" },
		{ icon: Layers, label: "4 Bilah Materi" },
		{ icon: Compass, label: "Lab Rangkai Kata" }
	],
	en: [
		{ icon: BookOpen, label: "18 Base Letters" },
		{ icon: Layers, label: "4 Learning Blades" },
		{ icon: Compass, label: "Interactive Word Lab" }
	]
};

export default function Hero({ opened = true, onExplore, onReadHistory }) {
	const { language, content } = useLanguage();
	const { isExamActive } = useLearning();
	const { theme } = useTheme();
	const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
	const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
	const lowPower = readDeviceCapability(reduceMotion);
	const heroRef = useRef(null);
	const defaultPreset = WORKBENCH_PRESETS.find((item) => item.id === DEFAULT_PRESET_ID) ?? WORKBENCH_PRESETS[0];
	const [presetId, setPresetId] = useState(defaultPreset.id);
	const [selectedTiles, setSelectedTiles] = useState(defaultPreset.tiles);

	const preset = WORKBENCH_PRESETS.find((item) => item.id === presetId) ?? WORKBENCH_PRESETS[0];
	const customised = selectedTiles.length !== preset.tiles.length || selectedTiles.some((id) => !preset.tiles.includes(id));
	const syllables = resolveWorkbenchSyllables(presetId, selectedTiles, customised);
	const titleLines = language === "en" ? preset.titleEn : preset.titleId;
	const heroCopy = content.ui.hero;

	useEffect(() => {
		if (!opened) return undefined;
		const context = createRevealContext(heroRef.current, "[data-hero-reveal]", {
			y: 18,
			duration: 0.65,
			stagger: 0.12
		});
		return () => context?.revert();
	}, [opened]);

	const handlePickPreset = (id) => {
		const next = WORKBENCH_PRESETS.find((item) => item.id === id);
		if (!next) return;
		setPresetId(id);
		setSelectedTiles(next.tiles);
	};

	const handleToggleTile = (id) => {
		setSelectedTiles((current) => toggleWorkbenchTile(current, id));
	};

	return (
		<section className="nv-hero-root relative isolate -mt-[var(--nv-nav-h)] overflow-x-clip bg-obsidian pt-[var(--nv-nav-h)] text-chalk">
			<LontarSunbeam reduceMotion={reduceMotion} finePointer={finePointer} lit={opened} theme={theme} lowPower={lowPower} />
			<div aria-hidden="true" className="nv-arch-grid-dark pointer-events-none absolute inset-0 z-0 mx-auto max-w-7xl" />
			<div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[var(--nv-history-start)]" />
			<div ref={heroRef} className="nv-safe-x relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-6 py-6 sm:gap-7 sm:py-8 md:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] md:items-center md:gap-8 md:py-10 lg:gap-12 xl:gap-14 xl:min-h-[100svh] xl:py-8 [@media(min-width:640px)_and_(orientation:landscape)]:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] [@media(min-width:640px)_and_(orientation:landscape)]:items-center [@media(orientation:landscape)_and_(max-height:520px)]:py-4">
				<div data-hero-reveal className="flex min-w-0 flex-col">
					<p className="flex items-center gap-3 font-mono text-[10px] font-medium leading-relaxed tracking-[0.12em] text-graphite uppercase sm:text-[11px] sm:tracking-[0.18em]">
						<span aria-hidden="true" className="nv-tridatu-bar block h-[2px] w-8 shrink-0" />
						{heroCopy.eyebrow}
					</p>
					<h1 className="mt-3 font-hero text-[clamp(1.7rem,6vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-chalk sm:mt-4 md:text-[clamp(1.85rem,3.1vw,2.85rem)] lg:text-[clamp(2.25rem,3.4vw,3.45rem)] lg:leading-[1.06] [@media(min-width:640px)_and_(orientation:landscape)]:text-[clamp(1.65rem,3.4vw,2.4rem)]">
						{titleLines.map((line, index) => (
							<span key={`${presetId}-${index}`} className={`block ${index === titleLines.length - 1 ? "text-champagne" : ""}`}>
								{line}
							</span>
						))}
					</h1>
					<p className="mt-4 max-w-[30rem] text-[14.5px] leading-[1.65] text-graphite sm:mt-6 sm:text-[16.5px] sm:leading-[1.68] [@media(orientation:landscape)_and_(max-height:520px)]:mt-3">
						{heroCopy.description}
					</p>
					<div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:gap-4 min-[420px]:flex-row min-[420px]:flex-wrap min-[420px]:items-center [@media(orientation:landscape)_and_(max-height:520px)]:mt-4">
						<button type="button" onClick={onExplore} className="nv-sheen group relative inline-flex h-12 items-center justify-center gap-2.5 overflow-hidden rounded-[4px] bg-chalk px-6 font-mono text-[11.5px] font-semibold uppercase tracking-[0.14em] text-obsidian transition-colors hover:bg-champagne focus-visible:outline-2 focus-visible:outline-champagne focus-visible:outline-offset-2">
							<span className="relative">{heroCopy.ctaPrimary}</span><ArrowDown aria-hidden="true" className="relative size-4 transition-transform duration-250 group-hover:translate-y-0.5" />
						</button>
						<button type="button" onClick={onReadHistory} className="nv-bracket-btn h-12 self-center justify-center font-mono text-[11.5px] font-medium uppercase tracking-[0.14em] text-chalk/85 transition-colors hover:text-chalk focus-visible:outline-2 focus-visible:outline-champagne focus-visible:outline-offset-2 min-[420px]:self-auto">
							{heroCopy.ctaHistory}
						</button>
					</div>
					<ul className="mt-8 hidden flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-graphite md:flex lg:mt-10 [@media(min-width:640px)_and_(orientation:landscape)]:flex">
						{HERO_FACTS[language].map(({ icon: Icon, label }) => (
							<li key={label} className="flex items-center gap-1.5">
								<Icon aria-hidden="true" className="size-4 text-champagne" strokeWidth={1.7} />
								<span>{label}</span>
							</li>
						))}
					</ul>
				</div>

				<div data-hero-reveal className="mx-auto flex w-full min-w-0 max-w-[540px] flex-col gap-3 md:max-w-none [@media(min-width:640px)_and_(orientation:landscape)]:max-w-none">
					<LontarWorkbench
						language={language}
						presetId={presetId}
						selectedTiles={selectedTiles}
						syllables={syllables}
						customised={customised}
						isExamActive={isExamActive}
						reduceMotion={reduceMotion}
						finePointer={finePointer}
						opened={opened}
						onPickPreset={handlePickPreset}
						onToggleTile={handleToggleTile}
						onRemoveTile={(id) => setSelectedTiles((current) => current.filter((item) => item !== id))}
						onReset={() => setSelectedTiles(preset.tiles)}
					/>
				</div>
				<ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-graphite md:hidden [@media(min-width:640px)_and_(orientation:landscape)]:hidden">
					{HERO_FACTS[language].map(({ icon: Icon, label }) => (
						<li key={label} className="flex items-center gap-1.5">
							<Icon aria-hidden="true" className="size-[15px] text-champagne" strokeWidth={1.65} />
							<span>{label}</span>
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}
