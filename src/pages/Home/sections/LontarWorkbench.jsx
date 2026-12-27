import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Eye, Lock, MousePointerClick, Plus, RotateCcw, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PenganggeGlyph } from "@/components/aksara/PenganggeGlyph";
import { WORKBENCH_CATEGORY_LABEL, WORKBENCH_PRESETS, WORKBENCH_TILES, WORKBENCH_TILE_MAP } from "./workbenchData";
import { composeWord } from "@/lib/balineseEngine";

const RULER_MARKS = Array.from({ length: 11 }, (_, index) => index * 10);
const LAMP_REST = { x: 24, y: 14 };

export function PresetPicker({ language, active, hoveredTile, onPick, onPeek }) {
	return (
		<div className="nv-picker grid w-full grid-cols-4 gap-1 rounded-[12px] p-1">
			{WORKBENCH_PRESETS.map((preset) => {
				const usesTile = hoveredTile && preset.id !== "all" && preset.tiles.includes(hoveredTile);
				const isActive = preset.id === active;
				return (
					<button key={preset.id} type="button" aria-pressed={isActive} onClick={() => onPick(preset.id)}
						onPointerEnter={(event) => { if (event.pointerType === "mouse") onPeek(isActive ? null : preset.id); }}
						onPointerLeave={() => onPeek(null)}
						className={`group relative h-11 min-w-0 rounded-[9px] px-1.5 text-[12px] font-medium whitespace-nowrap transition-colors sm:px-3.5 sm:text-[13px] ${isActive ? "bg-chalk text-obsidian" : "text-chalk/75 hover:text-chalk"}`}>
						{language === "en" ? preset.labelEn : preset.labelId}
						{usesTile && <span aria-hidden="true" className={`absolute right-1.5 top-1.5 size-1.5 rounded-full ${isActive ? "bg-obsidian" : "bg-champagne"}`} />}
					</button>
				);
			})}
		</div>
	);
}

function BoardTile({ tile, language, selected, active, order, reduceMotion, onToggle, onActive }) {
	const [left, top, width, height] = tile.box;
	const labelBelow = top < 40;
	const center = left + width / 2;
	const align = center < 34 ? "left-0" : center > 66 ? "right-0" : "left-1/2 -translate-x-1/2";
	const category = WORKBENCH_CATEGORY_LABEL[tile.category][language];
	const style = { left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, "--tx": left + width / 2, "--ty": top + height / 2, zIndex: active ? 40 : selected ? 20 + order : 12 };
	const lifted = selected && !reduceMotion;
	return (
		<button type="button" aria-pressed={selected} title={`${tile.label} · ${category}`} onClick={() => onToggle(tile.id)}
			onPointerEnter={(event) => { if (event.pointerType === "mouse") onActive(tile.id); }}
			onPointerLeave={(event) => { if (event.pointerType === "mouse") onActive(null); }}
			onFocus={() => onActive(tile.id)} onBlur={() => onActive(null)} style={style}
			className="group absolute cursor-pointer rounded-[10px] transition-transform duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-champagne focus-visible:outline-offset-2">
			<span style={{ opacity: selected || active ? 1 : 0.72, transform: `translateY(${lifted ? "-6px" : "0"}) scale(${lifted ? 1.035 : active ? 1.02 : 1})`, transitionDelay: selected && !reduceMotion ? `${Math.max(0, order) * 55}ms` : "0ms" }}
				className={`flex size-full flex-col items-center justify-center gap-0.5 rounded-[10px] border px-1 py-0.5 transition-all duration-300 sm:gap-1 sm:px-1.5 sm:py-1 sm:backdrop-blur-[6px] ${selected ? "nv-lifted border-[#F0CE86]/90 bg-[#141419]/95 text-white" : "nv-preview border-white/20 bg-[#0B0B0E]/80 text-white/95 hover:border-[#F0CE86]/70 hover:bg-[#141419]/90"}`}>
				{tile.glyph ? <span className="font-balinese text-[clamp(1.1rem,4.2vw,2rem)] leading-none text-[#F0CE86] sm:text-[clamp(1.35rem,2.4vw,2rem)]">{tile.glyph}</span> : <PenganggeGlyph kind={tile.penganggeKind} className="size-7 text-white sm:size-9" />}
				<span className="max-w-full truncate font-mono text-[9px] tracking-[0.06em] text-white/90 sm:text-[10.5px] sm:tracking-[0.08em]">{tile.label.split(" ")[0]}</span>
			</span>
			{active && <span className={`nv-tag pointer-events-none absolute z-50 hidden items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-1.5 pr-3 sm:flex ${align} ${labelBelow ? "top-[calc(100%+8px)]" : "bottom-[calc(100%+8px)]"}`}>
				<span className={`grid size-5 place-items-center rounded-full ${selected ? "bg-[#F0CE86] text-[#0B0B0E]" : "bg-white/15 text-white"}`}>{selected ? <Check className="size-3" strokeWidth={3} /> : <Plus className="size-3" strokeWidth={3} />}</span>
				<span className="text-xs font-semibold text-white">{tile.label}</span><span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#B8B8C4]">{selected ? (language === "en" ? "Picked" : "Dipilih") : category}</span>
			</span>}
		</button>
	);
}

export function LontarBoard({ language, presetId, selectedTiles, preview, hoveredTile, finePointer, reduceMotion, opened, onToggleTile, onHoverTile }) {
	const boardRef = useRef(null);
	const frameRef = useRef(0);
	const lampRef = useRef(LAMP_REST);
	const displayTiles = preview ? preview.tiles : selectedTiles;
	const bright = (preview ? preview.id : presetId) === "all" && displayTiles.length === 0;
	useEffect(() => () => cancelAnimationFrame(frameRef.current), []);
	const moveLamp = (x, y) => {
		lampRef.current = { x, y };
		if (frameRef.current) return;
		frameRef.current = requestAnimationFrame(() => {
			frameRef.current = 0;
			boardRef.current?.style.setProperty("--lx", String(lampRef.current.x));
			boardRef.current?.style.setProperty("--ly", String(lampRef.current.y));
		});
	};
	const handlePointerMove = (event) => {
		if (!finePointer || reduceMotion) return;
		const rect = event.currentTarget.getBoundingClientRect();
		moveLamp(((event.clientX - rect.left) / rect.width) * 100, ((event.clientY - rect.top) / rect.height) * 100);
	};
	return (
		<div className="nv-mat relative rounded-[14px] p-1.5 pl-6 pt-6 sm:rounded-[18px] sm:p-2.5 sm:pl-8 sm:pt-8">
			<div aria-hidden="true" className="nv-ruler-x absolute left-6 right-2 top-1.5 h-4 sm:left-[40px] sm:right-2.5 sm:top-2 sm:h-5">{RULER_MARKS.map((mark) => <span key={mark} className="absolute top-0 -translate-x-1/2" style={{ left: `${mark}%` }}>{mark / 10}</span>)}</div>
			<div aria-hidden="true" className="nv-ruler-y absolute bottom-2 left-1.5 top-6 w-4 sm:bottom-2.5 sm:left-2 sm:top-[40px] sm:w-5">{RULER_MARKS.slice(0, 10).map((mark) => <span key={mark} className="absolute left-0 -translate-y-1/2" style={{ top: `${mark}%` }}>{mark / 10}</span>)}</div>
			<div ref={boardRef} onPointerMove={handlePointerMove} onPointerLeave={() => moveLamp(LAMP_REST.x, LAMP_REST.y)} style={{ "--lx": LAMP_REST.x, "--ly": LAMP_REST.y, "--nv-reach": "0.28px" }} data-bright={bright ? "true" : undefined} className="nv-board relative isolate aspect-[4/3] w-full overflow-hidden rounded-[12px]">
				<img src="/images/hero-lontar.webp" alt={language === "en" ? "Traditional Balinese lontar palm-leaf manuscript with a central pis bolong coin" : "Naskah daun lontar Bali tradisional dengan koin pis bolong di tengah"} width="1152" height="864" fetchPriority="high" className="absolute inset-0 size-full object-cover transition-[opacity,transform] duration-1000" style={{ opacity: opened ? 1 : 0.01, transform: opened ? "scale(1)" : "scale(1.03)" }} />
				<div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#070709] transition-opacity duration-500" style={{ opacity: bright ? 0.14 : displayTiles.length ? 0.68 : 0.25 }} />
				{finePointer && !reduceMotion && <div aria-hidden="true" className="nv-lamp pointer-events-none absolute inset-0" />}
				{finePointer && !reduceMotion && <div key={presetId} aria-hidden="true" className="nv-sweep pointer-events-none absolute inset-y-0 left-0 z-[24] w-1/2 animate-[nv-board-sweep_1.05s_cubic-bezier(0.22,1,0.36,1)_both]" />}
				{WORKBENCH_TILES.map((tile) => <BoardTile key={tile.id} tile={tile} language={language} selected={displayTiles.includes(tile.id)} active={hoveredTile === tile.id} order={displayTiles.indexOf(tile.id)} reduceMotion={reduceMotion} onToggle={onToggleTile} onActive={onHoverTile} />)}
				{preview && <p className="pointer-events-none absolute right-3 top-3 z-30 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#0B0B0E]"><Eye className="size-3.5" />{language === "en" ? "Preview" : "Pratinjau"} · {language === "en" ? preview.labelEn : preview.labelId} · {preview.tiles.length} {language === "en" ? "items" : "unsur"}</p>}
				{opened && <p className="pointer-events-none absolute bottom-2.5 left-1/2 z-30 hidden -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.18] bg-[#0B0B0E]/80 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-white/90 backdrop-blur-sm sm:flex"><MousePointerClick className="size-3 text-[#F0CE86]" />{language === "en" ? "Tap letters on the board" : "Klik huruf di meja lontar"}</p>}
			</div>
		</div>
	);
}

export function LontarDock({ language, preset, selectedTiles, syllables, customised, isExamActive, onRemoveTile, onReset }) {
	const navigate = useNavigate();
	const composed = syllables.length ? composeWord(syllables) : null;
	const status = preset.id === "all" ? (language === "en" ? "Custom" : "Pilihanmu") : customised ? (language === "en" ? "Custom" : "Kustom") : (language === "en" ? preset.labelEn : preset.labelId);
	const openLab = () => { if (!isExamActive) navigate("/lab", { state: syllables.length ? { initialSyllables: syllables } : undefined }); };
	return (
		<div className="nv-dock flex flex-col gap-3.5 rounded-[14px] p-3 sm:flex-row sm:items-center sm:gap-4 sm:pl-4">
			<div className="min-w-0 shrink-0"><p className="font-mono text-[10px] uppercase tracking-[0.16em] text-graphite">{language === "en" ? "Live preview" : "Hasil baca"}</p>
				{composed ? <div className="mt-0.5 flex items-baseline gap-2.5"><span className="font-balinese text-xl leading-none text-chalk">{composed.balineseText}</span><span className="text-[13px] font-semibold text-champagne">{composed.latinText}</span></div> : <p className="mt-0.5 text-[13.5px] font-medium text-chalk">{selectedTiles.length} <span className="text-graphite">{language === "en" ? "items" : "unsur"} · {status}</span></p>}
			</div>
			<ul className="no-scrollbar flex min-h-10 min-w-0 flex-1 items-center gap-1.5 overflow-x-auto">
				{selectedTiles.map((id) => { const tile = WORKBENCH_TILE_MAP[id]; if (!tile) return null; return <li key={id} className="shrink-0"><button type="button" onClick={() => onRemoveTile(id)} title={tile.label} className="group relative grid size-10 cursor-pointer place-items-center rounded-[8px] border border-line bg-tint text-chalk transition-colors hover:bg-obsidian-elevated focus-visible:outline-2 focus-visible:outline-champagne sm:size-9">{tile.glyph ? <span className="font-balinese text-base leading-none text-champagne">{tile.glyph}</span> : <PenganggeGlyph kind={tile.penganggeKind} className="size-5 text-chalk" />}<span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-chalk text-obsidian sm:scale-0 sm:transition-transform sm:group-hover:scale-100"><X className="size-2.5" strokeWidth={3} /></span></button></li>; })}
				{selectedTiles.length === 0 && <li className="text-[12.5px] text-graphite">{language === "en" ? "Pick tiles above to compose." : "Pilih aksara di atas untuk merangkai."}</li>}
			</ul>
			<div className="flex shrink-0 items-center gap-2">{customised && <button type="button" onClick={onReset} title={language === "en" ? "Reset preset" : "Ulangi contoh"} className="grid size-11 cursor-pointer place-items-center rounded-[8px] border border-line text-graphite transition-colors hover:bg-tint hover:text-chalk"><RotateCcw className="size-4" /></button>}
				<button type="button" onClick={openLab} disabled={isExamActive} className="nv-sheen group relative inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-[6px] bg-chalk px-4 text-[13px] font-semibold text-obsidian transition-colors hover:bg-champagne disabled:cursor-not-allowed disabled:opacity-45 sm:flex-none"><span className="relative">{language === "en" ? "Try in Lab" : "Rangkai di Lab"}</span>{isExamActive ? <Lock className="relative size-3.5" /> : <ArrowRight className="relative size-4 transition-transform group-hover:translate-x-0.5" />}</button>
			</div>
		</div>
	);
}

export default function LontarWorkbench(props) {
	const [hoveredTile, setHoveredTile] = useState(null);
	const [peekPresetId, setPeekPresetId] = useState(null);
	const preview = peekPresetId ? WORKBENCH_PRESETS.find((item) => item.id === peekPresetId) ?? null : null;
	const preset = WORKBENCH_PRESETS.find((item) => item.id === props.presetId) ?? WORKBENCH_PRESETS[0];
	return <>
		<PresetPicker language={props.language} active={props.presetId} hoveredTile={hoveredTile} onPick={props.onPickPreset} onPeek={setPeekPresetId} />
		<LontarBoard language={props.language} presetId={props.presetId} selectedTiles={props.selectedTiles} preview={preview} hoveredTile={hoveredTile} finePointer={props.finePointer} reduceMotion={props.reduceMotion} opened={props.opened} onToggleTile={props.onToggleTile} onHoverTile={setHoveredTile} />
		<LontarDock language={props.language} preset={preset} selectedTiles={props.selectedTiles} syllables={props.syllables} customised={props.customised} isExamActive={props.isExamActive} onRemoveTile={props.onRemoveTile} onReset={props.onReset} />
	</>;
}
