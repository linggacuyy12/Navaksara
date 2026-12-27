import { useMemo, useRef, useState } from "react";
import { Check, Copy, Download, RotateCcw } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  MAX_TRANSLITERATION_LENGTH,
  transliterateLatinToBalinese
} from "../../../lib/balineseEngine.js";
import { canvasToPngBlob, detectExportPlatform } from "@/lib/cardExport";

const CARD_THEMES = [
  {
    id: "ornamen",
    labelId: "Ornamen Bali",
    labelEn: "Balinese Ornament",
    previewClass: "bg-[#0C0C0F] text-[#FFFFFF] border-[#F0CE86]/45",
    scriptClass: "text-[#FFFFFF]",
    latinClass: "text-[#F0CE86]",
    metaClass: "text-[#D4D4DC]",
    ruleClass: "border-[#F0CE86]/32"
  },
  {
    id: "lontar",
    labelId: "Lontar",
    labelEn: "Lontar",
    previewClass: "bg-gradient-to-br from-[#DEC08A] via-[#C79E5E] to-[#B48848] text-[#161412] border-[#6E4E2B]/55",
    scriptClass: "text-[#161412]",
    latinClass: "text-[#4A3217]",
    metaClass: "text-[#4A3217]/85",
    ruleClass: "border-[#6E4E2B]/35"
  },
  {
    id: "papan",
    labelId: "Papan Putih",
    labelEn: "White Plaque",
    previewClass: "bg-[#FFFFFF] text-[#09090B] border-[#D4D4D8]",
    scriptClass: "text-[#09090B]",
    latinClass: "text-[#52525B]",
    metaClass: "text-[#52525B]",
    ruleClass: "border-[#E4E4E7]"
  }
];
const NAME_PRESETS = ["Putu", "Made", "Nyoman", "Ketut", "Lingga", "Yodha", "Nata"];
function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
function drawCardCanvas(canvas, themeId, balineseText, latinDisplay, tagline, logoImg, ornamenBgImg) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = 1200;
  const h = 630;
  canvas.width = w;
  canvas.height = h;
  const isOrnamen = themeId === "ornamen";
  const sidePad = isOrnamen ? 264 : 96;
  const maxWidth = w - sidePad * 2;
  if (isOrnamen) {
    if (ornamenBgImg) {
      ctx.drawImage(ornamenBgImg, 0, 0, w, h);
    } else {
      ctx.fillStyle = "#0C0C0F";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(230,194,122,0.28)";
      ctx.lineWidth = 2;
      ctx.strokeRect(48, 48, w - 96, h - 96);
    }
  } else if (themeId === "lontar") {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#DEC08A");
    bg.addColorStop(0.55, "#C79E5E");
    bg.addColorStop(1, "#B48848");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(110,78,43,0.22)";
    ctx.lineWidth = 1.5;
    for (let y = 70; y < h - 40; y += 52) {
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(w - 40, y);
      ctx.stroke();
    }
    ctx.fillStyle = "#161412";
    ctx.beginPath();
    ctx.arc(82, h / 2, 16, 0, Math.PI * 2);
    ctx.arc(w - 82, h / 2, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(110,78,43,0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, w - 84, h - 84);
  } else {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#E4E4E7";
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, w - 96, h - 96);
  }
  const metaColor = isOrnamen ? "#D4D4DC" : themeId === "lontar" ? "#4A3217" : "#52525B";
  const accentColor = isOrnamen ? "#F0CE86" : themeId === "lontar" ? "#4A3217" : "#52525B";
  const primaryColor = isOrnamen ? "#FFFFFF" : themeId === "lontar" ? "#161412" : "#09090B";
  const dividerColor = isOrnamen ? "rgba(240,206,134,0.34)" : themeId === "papan" ? "#E4E4E7" : "rgba(110,78,43,0.4)";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = metaColor;
  ctx.font = isOrnamen ? '500 14px "IBM Plex Mono", monospace' : '500 18px "IBM Plex Mono", monospace';
  ctx.fillText("KARTU AKSARA", sidePad, 96);
  ctx.textAlign = "right";
  ctx.fillText("WARISAN BALI", w - sidePad, 96);
  ctx.textAlign = "center";
  ctx.fillStyle = primaryColor;
  let scriptSize = isOrnamen ? 92 : 108;
  ctx.font = `600 ${scriptSize}px "Noto Sans Balinese Local", "Noto Sans Balinese", sans-serif`;
  while (ctx.measureText(balineseText).width > maxWidth && scriptSize > 44) {
    scriptSize -= 6;
    ctx.font = `600 ${scriptSize}px "Noto Sans Balinese Local", "Noto Sans Balinese", sans-serif`;
  }
  ctx.fillText(balineseText, w / 2, h * 0.37, maxWidth);
  ctx.fillStyle = accentColor;
  ctx.font = isOrnamen ? '600 23px "IBM Plex Mono", monospace' : '600 28px "IBM Plex Mono", monospace';
  ctx.fillText(latinDisplay.toUpperCase(), w / 2, h * 0.695, maxWidth);
  ctx.strokeStyle = dividerColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(sidePad, h - 134);
  ctx.lineTo(w - sidePad, h - 134);
  ctx.stroke();
  const logoSize = isOrnamen ? 28 : 36;
  const textX = logoImg ? sidePad + logoSize + 12 : sidePad;
  if (logoImg) {
    ctx.drawImage(logoImg, sidePad, h - 88 - logoSize / 2, logoSize, logoSize);
  }
  ctx.textAlign = "left";
  ctx.fillStyle = primaryColor;
  ctx.font = isOrnamen ? '700 20px "Bricolage Grotesque", sans-serif' : '700 24px "Bricolage Grotesque", sans-serif';
  ctx.fillText("Navaksara", textX, h - 88);
  const brandWidth = ctx.measureText("Navaksara").width;
  ctx.fillStyle = accentColor;
  ctx.font = isOrnamen ? '500 20px "Noto Sans Balinese Local", "Noto Sans Balinese", sans-serif' : '500 26px "Noto Sans Balinese Local", "Noto Sans Balinese", sans-serif';
  ctx.fillText("ᬦᬯᬓ᭄ᬱᬭ", textX + brandWidth + (isOrnamen ? 10 : 14), h - 88);
  ctx.textAlign = "right";
  ctx.fillStyle = metaColor;
  ctx.font = isOrnamen ? '500 13px "IBM Plex Mono", monospace' : '500 17px "IBM Plex Mono", monospace';
  ctx.fillText(tagline, w - sidePad, h - 88);
}
function slugifyName(raw) {
  const cleaned = raw.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return cleaned || "aksara";
}
function BalineseNameStudio() {
  const { language } = useLanguage();
  const [nameInput, setNameInput] = useState("Putu");
  const [themeId, setThemeId] = useState("ornamen");
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);
  const result = useMemo(() => transliterateLatinToBalinese(nameInput), [nameInput]);
  const activeTheme = CARD_THEMES.find((t) => t.id === themeId) ?? CARD_THEMES[0];
  const hasText = result.balineseText.trim().length > 0;
  const displayBalinese = hasText ? result.balineseText : "\u1B27\u1B38\u1B22\u1B38";
  const displayLatin = hasText ? result.input.trim() : "Putu";
  const handleCopy = async () => {
    if (!hasText) return;
    try {
      await navigator.clipboard.writeText(result.balineseText);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = result.balineseText;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2e3);
  };
  const handleDownload = async () => {
    if (!hasText) return;
    if ("fonts" in document) {
      await document.fonts.ready;
    }
    const logoSrc = themeId === "ornamen" ? "/images/logo-mark.webp" : "/images/logo-mark-light.webp";
    const [logoImg, ornamenBgImg] = await Promise.all([
      loadImage(logoSrc),
      themeId === "ornamen" ? loadImage("/images/kartu-ornamen-bali.webp") : Promise.resolve(null)
    ]);
    const canvas = document.createElement("canvas");
    const tagline = language === "en" ? "LEARN BALINESE SCRIPT" : "PELAJARI AKSARA BALI";
    drawCardCanvas(
      canvas,
      themeId,
      result.balineseText,
      result.input.trim(),
      tagline,
      logoImg,
      ornamenBgImg
    );
    const fileName = `navaksara-${slugifyName(result.input)}.png`;
    const blob = await canvasToPngBlob(canvas);
    const { isIOS, isMobile } = detectExportPlatform(
      navigator.userAgent,
      navigator.maxTouchPoints ?? 0,
    );

    if (isMobile && typeof navigator.share === "function" && typeof File !== "undefined") {
      try {
        const file = new File([blob], fileName, { type: "image/png" });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: fileName });
          return;
        }
      } catch {
        // Fall through to object URL download if share is dismissed or unsupported
      }
    }

    const blobUrl = URL.createObjectURL(blob);
    if (isIOS) {
      window.open(blobUrl, "_blank", "noopener,noreferrer");
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
      return;
    }

    const link = document.createElement("a");
    link.download = fileName;
    link.href = blobUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 10_000);
  };
  const notes = language === "en" ? result.notesEn : result.notesId;
  const handleInsertAcuteE = () => {
    const input = inputRef.current;
    const start = input?.selectionStart ?? nameInput.length;
    const end = input?.selectionEnd ?? start;
    const nextValue = `${nameInput.slice(0, start)}é${nameInput.slice(end)}`.slice(0, MAX_TRANSLITERATION_LENGTH);
    const nextCaret = Math.min(start + 1, nextValue.length);
    setNameInput(nextValue);
    requestAnimationFrame(() => {
      const activeInput = inputRef.current;
      if (!activeInput) return;
      activeInput.focus({ preventScroll: true });
      activeInput.setSelectionRange(nextCaret, nextCaret);
    });
  };
  return <section
    id="kartu-aksara"
    aria-labelledby="kartu-aksara-heading"
    className="nv-flow-studio nv-cv-auto relative overflow-x-clip border-t border-line py-12 text-chalk scroll-mt-[var(--nv-nav-h)] sm:py-16 lg:py-24 [@media(orientation:landscape)_and_(max-height:520px)]:py-10"
  >
      <div
    aria-hidden="true"
    className="nv-arch-grid-dark pointer-events-none absolute inset-0 z-0 mx-auto max-w-7xl"
  />

      <div className="nv-safe-x relative z-10 mx-auto max-w-7xl">
        <div className="grid grid-cols-1 [@media(min-width:640px)_and_(orientation:landscape)]:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] gap-8 lg:gap-14 items-start">
          {
    /* Left Column: Heading, Input, Presets, Live Breakdown */
  }
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="nv-tridatu-bar block h-[2px] w-8 shrink-0" />
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-graphite">
                {language === "en" ? "02 · Name Card Studio" : "02 · Kartu Aksara Bali"}
              </p>
            </div>

            <h2
    id="kartu-aksara-heading"
    className="mt-4 font-display text-[clamp(1.75rem,6.4vw,3.35rem)] leading-[1.06] tracking-[-0.035em] text-chalk"
  >
              {language === "en" ? <>
                  Write your name
                  <span className="block text-champagne">in Balinese Script.</span>
                </> : <>
                  Tulis namamu
                  <span className="block text-champagne">dalam Aksara Bali.</span>
                </>}
            </h2>

            <p className="mt-4 max-w-[34rem] text-[15.5px] leading-[1.68] text-graphite">
              {language === "en" ? "Type any name or Balinese greeting to see how each syllable is written, then save the card as an image." : "Ketik nama atau sapaan Bali untuk melihat cara tulis tiap suku katanya, lalu simpan kartunya jadi gambar."}
            </p>

            {
    /* Input Field */
  }
            <div className="mt-7">
              <div className="flex items-center justify-between gap-2 mb-2">
                <label
    htmlFor="kartu-name-input"
    className="font-mono text-[11px] uppercase tracking-[0.14em] text-chalk/85"
  >
                  {language === "en" ? "Your name or word" : "Nama atau kata"}
                </label>
                <span className="font-mono text-[11px] text-graphite tabular-nums">
                  {nameInput.length}/{MAX_TRANSLITERATION_LENGTH}
                </span>
              </div>

              <div className="relative flex items-center">
                <input
    ref={inputRef}
    id="kartu-name-input"
    type="text"
    value={nameInput}
    maxLength={MAX_TRANSLITERATION_LENGTH}
    onChange={(event) => setNameInput(event.target.value)}
    placeholder={language === "en" ? "Example: Putu" : "Contoh: Putu"}
    autoComplete="off"
    spellCheck={false}
    className="w-full h-13 rounded-[8px] border border-line bg-obsidian-surface pl-4 pr-12 text-[17px] font-medium text-chalk placeholder:text-graphite/60 focus:border-champagne focus:outline-none transition-colors"
  />
                {nameInput.length > 0 && <button
    type="button"
    onClick={() => setNameInput("")}
    title={language === "en" ? "Clear" : "Hapus"}
    className="absolute right-2 grid size-9 place-items-center rounded-[6px] text-graphite hover:text-chalk hover:bg-tint transition-colors cursor-pointer"
  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                  </button>}
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2.5 rounded-[8px] border border-champagne/35 bg-champagne/[0.07] px-3.5 py-2.5">
                <p className="min-w-0 flex-1 text-xs leading-relaxed text-chalk/90">
                  {language === "en" ? (
                    <>Tip: type <strong className="font-mono font-semibold text-champagne">é</strong> for a sharp &apos;é&apos; sound (like Déwa, Kadék, Saté); plain <code className="font-mono text-chalk">e</code> reads as soft &apos;e&apos;.</>
                  ) : (
                    <>Tip: ketik <strong className="font-mono font-semibold text-champagne">é</strong> untuk bunyi &apos;é&apos; tegas (seperti Déwa, Kadék, Saté), sedangkan <code className="font-mono text-chalk">e</code> biasa dibaca &apos;e&apos; lemah.</>
                  )}
                </p>
                <button type="button" onClick={handleInsertAcuteE} className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-[6px] border border-champagne/55 bg-obsidian-surface px-3 py-1.5 font-mono text-xs font-semibold text-champagne transition-colors hover:bg-champagne hover:text-obsidian focus-visible:outline-2 focus-visible:outline-champagne focus-visible:outline-offset-2">
                  {language === "en" ? "Insert é" : "Sisipkan é"}
                </button>
              </div>

              {
    /* Quick Name Presets */
  }
              <div className="mt-3 flex flex-wrap gap-2">
                {NAME_PRESETS.map((preset) => {
    const isActive = nameInput.trim().toLowerCase() === preset.toLowerCase();
    return <button
      key={preset}
      type="button"
      onClick={() => setNameInput(preset)}
      className={`min-h-10 cursor-pointer rounded-[4px] border px-3 py-2 font-mono text-[11px] tracking-[0.06em] transition-colors focus-visible:outline-2 focus-visible:outline-champagne ${isActive ? "border-chalk bg-chalk font-semibold text-obsidian" : "border-line bg-obsidian-surface text-graphite hover:border-champagne hover:text-chalk"}`}
    >
                      {preset}
                    </button>;
  })}
              </div>
            </div>

            {
    /* Live Syllable Breakdown */
  }
            <div className="mt-7 rounded-[10px] border border-line bg-obsidian-surface p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-graphite">
                  {language === "en" ? "Syllable Breakdown" : "Rincian Suku Kata"}
                </p>
                {hasText && <span className="font-mono text-[10.5px] text-champagne tabular-nums">
                    {result.tokens.filter((t) => !t.isSpace).length}{" "}
                    {language === "en" ? "parts" : "unsur"}
                  </span>}
              </div>

              {hasText ? <div className="flex flex-wrap gap-2">
                  {result.tokens.map(
    (token, idx) => token.isSpace ? <div
      key={`space-${idx}`}
      aria-hidden="true"
      className="w-3 self-stretch flex items-center justify-center"
    >
                        <span className="w-px h-8 bg-line" />
                      </div> : <div
      key={`${token.latin}-${idx}`}
      className="flex flex-col items-center justify-between min-w-[66px] rounded-[6px] border border-line bg-obsidian-elevated px-2.5 py-2"
    >
                        <span
      className="font-balinese text-[26px] leading-snug text-champagne"
    >
                          {token.glyph}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-chalk mt-0.5">
                          {token.latin}
                        </span>
                        {token.ruleId && <span className="font-mono text-[9px] text-graphite mt-0.5 text-center leading-tight">
                            {language === "en" ? token.ruleEn : token.ruleId}
                          </span>}
                      </div>
  )}
                </div> : <p className="text-[13.5px] text-graphite">
                  {language === "en" ? "Enter a name above to inspect its Balinese syllables." : "Masukkan nama di atas untuk melihat rincian suku kata Bali."}
                </p>}

              {notes.length > 0 && <ul className="mt-4 pt-3 border-t border-line space-y-1.5 text-[12.5px] text-graphite leading-relaxed">
                  {notes.slice(0, 2).map((note) => <li key={note} className="flex items-start gap-2">
                      <span
    aria-hidden="true"
    className="mt-2 size-1 rounded-full bg-tridatu shrink-0"
  />
                      <span>{note}</span>
                    </li>)}
                </ul>}
            </div>
          </div>

          {
    /* Right Column: Live Card Preview & Export Controls */
  }
          <div className="min-w-0 max-w-[520px] [@media(min-width:640px)_and_(orientation:landscape)]:max-w-none md:max-w-none mx-auto w-full flex flex-col gap-4">
            {
    /* Theme Selector */
  }
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-graphite">
                {language === "en" ? "Card Style" : "Gaya Kartu"}
              </p>
              <div
    className="grid w-full grid-cols-3 sm:inline-flex sm:w-auto rounded-[6px] border border-line bg-obsidian-surface p-1 gap-1"
  >
                {CARD_THEMES.map((theme) => {
    const active = theme.id === themeId;
    return <button
      key={theme.id}
      type="button"
      aria-pressed={active}
      onClick={() => setThemeId(theme.id)}
      className={`cursor-pointer rounded-[4px] px-2 py-2 font-mono text-[10px] leading-tight tracking-[0.06em] text-center uppercase transition-colors focus-visible:outline-2 focus-visible:outline-champagne sm:whitespace-nowrap sm:px-3 sm:py-1.5 sm:text-[10.5px] sm:tracking-[0.08em] ${active ? "bg-chalk font-semibold text-obsidian" : "text-graphite hover:text-chalk"}`}
    >
                      {language === "en" ? theme.labelEn : theme.labelId}
                    </button>;
  })}
              </div>
            </div>

            {
    /* Live Shareable Card Preview */
  }
            <div
    className={`relative flex aspect-[1200/630] w-full flex-col justify-between overflow-hidden rounded-[14px] border shadow-[0_32px_68px_-32px_rgba(0,0,0,0.9)] transition-colors duration-300 ${themeId === "ornamen" ? "px-[20.5%] py-2.5 sm:px-[22%] sm:py-6" : "p-3.5 sm:p-7"} ${activeTheme.previewClass}`}
  >
              {
    /* Carved Balinese ornament plaque artwork (Ornamen Bali) */
  }
              {themeId === "ornamen" && <img
    src="/images/kartu-ornamen-bali.webp"
    alt=""
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 size-full object-cover"
  />}

              {
    /* Subtle palm-leaf lines & binding holes for Lontar */
  }
              {themeId === "lontar" && <>
                  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 opacity-30 bg-[repeating-linear-gradient(180deg,transparent_0_26px,#6E4E2B_26px_27px)]"
  />
                  <span
    aria-hidden="true"
    className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 size-2 sm:size-3 rounded-full bg-[#161412]"
  />
                  <span
    aria-hidden="true"
    className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 size-2 sm:size-3 rounded-full bg-[#161412]"
  />
                </>}

              {
    /* Subtle inner frame for Lontar & Papan Putih */
  }
              {themeId !== "ornamen" && <div
    aria-hidden="true"
    className={`pointer-events-none absolute inset-2 rounded-[8px] border sm:inset-4 ${activeTheme.ruleClass}`}
  />}

              {
    /* Top Card Row */
  }
              <div
    className={`relative flex items-center justify-between gap-2 font-mono uppercase tracking-[0.14em] ${themeId === "ornamen" ? "text-[7.5px] sm:text-[9.5px]" : "text-[8.5px] sm:text-[10.5px]"}`}
  >
                <span className={`${activeTheme.metaClass} whitespace-nowrap`}>
                  Kartu Aksara
                </span>
                <span
    className={`${activeTheme.metaClass} whitespace-nowrap ${themeId === "ornamen" ? "hidden sm:inline" : ""}`}
  >
                  Warisan Bali
                </span>
              </div>

              {
    /* Center Script Display */
  }
              <div
    className={`relative my-auto flex flex-col items-center justify-center py-0.5 text-center transition-opacity duration-200 sm:py-2 ${themeId === "ornamen" ? "px-0.5 sm:px-1" : "px-3 sm:px-4"} ${hasText ? "" : "opacity-35"}`}
  >
                <p
    className={`max-w-full break-words pb-1 font-balinese leading-[1.46] sm:pb-2.5 sm:leading-[1.58] ${themeId === "ornamen" ? displayBalinese.length > 14 ? "text-[clamp(0.95rem,3.1vw,1.95rem)]" : "text-[clamp(1.15rem,4.1vw,2.6rem)]" : displayBalinese.length > 16 ? "text-[clamp(1.15rem,3.8vw,2.65rem)]" : "text-[clamp(1.45rem,5vw,3.35rem)]"} ${activeTheme.scriptClass}`}
  >
                  {displayBalinese}
                </p>
                <p
    className={`mt-2 max-w-full truncate font-mono font-semibold uppercase tracking-[0.14em] sm:mt-6 sm:tracking-[0.2em] ${themeId === "ornamen" ? "text-[8.5px] sm:text-[11px]" : "text-[9.5px] sm:text-[13px]"} ${activeTheme.latinClass}`}
  >
                  {hasText ? displayLatin : language === "en" ? "Type your name" : "Ketik namamu"}
                </p>
              </div>

              {
    /* Bottom Card Row */
  }
              <div
    className={`relative flex items-center justify-between gap-2 border-t pt-1.5 sm:pt-3 ${activeTheme.ruleClass}`}
  >
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <img
    src={themeId === "ornamen" ? "/images/logo-mark.webp" : "/images/logo-mark-light.webp"}
    alt=""
    width={20}
    height={20}
    className={`shrink-0 object-contain ${themeId === "ornamen" ? "size-3.5 sm:size-[18px]" : "size-4 sm:size-5"}`}
  />
                  <span
    className={`truncate font-display font-bold tracking-tight ${themeId === "ornamen" ? "text-[10.5px] sm:text-[13px]" : "text-[12px] sm:text-[15px]"}`}
  >
                    Navaksara
                  </span>
                  <span
    className={`shrink-0 font-balinese leading-none ${themeId === "ornamen" ? "hidden text-xs sm:inline" : "hidden text-xs min-[420px]:inline sm:text-sm"} ${activeTheme.latinClass}`}
  >
                    ᬦᬯᬓ᭄ᬱᬭ
                  </span>
                </div>
                <span
    className={`${activeTheme.metaClass} whitespace-nowrap font-mono uppercase tracking-[0.12em] ${themeId === "ornamen" ? "hidden text-[8.5px] sm:inline" : "hidden text-[8.5px] min-[380px]:inline sm:text-[10px]"}`}
  >
                  {language === "en" ? "Learn Balinese Script" : "Pelajari Aksara Bali"}
                </span>
              </div>
            </div>

            {
    /* Action Buttons */
  }
            <div className="flex flex-col sm:flex-row gap-3">
              <button
    type="button"
    onClick={handleDownload}
    disabled={!hasText}
    className="relative inline-flex h-12 flex-1 items-center justify-center gap-2 overflow-hidden rounded-[6px] bg-chalk px-5 font-mono text-[11.5px] font-semibold uppercase tracking-[0.12em] text-obsidian hover:bg-champagne transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-champagne focus-visible:outline-offset-2"
  >
                <Download className="size-4" aria-hidden="true" />
                <span>
                  {language === "en" ? "Download Card (PNG)" : "Unduh Kartu (PNG)"}
                </span>
              </button>

              <button
    type="button"
    onClick={handleCopy}
    disabled={!hasText}
    className="inline-flex h-12 items-center justify-center gap-2 rounded-[6px] border border-line bg-obsidian-surface px-5 font-mono text-[11.5px] font-medium uppercase tracking-[0.12em] text-chalk hover:border-champagne hover:text-champagne transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-champagne focus-visible:outline-offset-2"
  >
                {copied ? <>
                    <Check className="size-4 text-sage-light" aria-hidden="true" />
                    <span className="text-sage-light">
                      {language === "en" ? "Copied" : "Tersalin"}
                    </span>
                  </> : <>
                    <Copy className="size-4" aria-hidden="true" />
                    <span>{language === "en" ? "Copy Script" : "Salin Aksara"}</span>
                  </>}
              </button>
            </div>

            <p className="font-mono text-[10.5px] leading-relaxed text-graphite/80">
              {language === "en" ? "Written in Traditional Connected Orthography style (no spaces): closing consonants connect to the next word using gantungan or gempelan, while commas (,) become carik siki (᭞) and periods (.) become carik kalih (᭟)." : "Ditulis dengan pakem Pasang Jajar Sambung (tanpa spasi): huruf mati di akhir kata menyambung ke kata berikutnya dengan gantungan atau gempelan, koma (,) menjadi carik siki (᭞), dan titik (.) menjadi carik kalih (᭟)."}
            </p>
          </div>
        </div>
      </div>
    </section>;
}
export {
  BalineseNameStudio
};
export default BalineseNameStudio;
