import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsapMotion";
import { rememberSplash, shouldShowSplash } from "@/lib/homeIntro";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";

const MAX_FONT_WAIT_MS = 300;

export function NavaksaraSplash({ onOpenHero }) {
  const [visible, setVisible] = useState(shouldShowSplash);
  const overlayRef = useRef(null);
  const wordRef = useRef(null);
  const lettersBoxRef = useRef(null);
  const openedRef = useRef(false);
  const skipRef = useRef(() => {});
  const onOpenHeroRef = useRef(onOpenHero);
  const { language } = useLanguage();
  const { theme } = useTheme();
  const themeRef = useRef(theme);

  useEffect(() => {
    onOpenHeroRef.current = onOpenHero;
  }, [onOpenHero]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    if (!visible) return undefined;
    if (prefersReducedMotion()) {
      rememberSplash();
      onOpenHeroRef.current();
      const id = window.requestAnimationFrame(() => setVisible(false));
      return () => window.cancelAnimationFrame(id);
    }

    const overlay = overlayRef.current;
    const word = wordRef.current;
    const lettersBox = lettersBoxRef.current;
    const letters = lettersBox?.querySelectorAll("[data-splash-letter]");
    const subtitle = overlay?.querySelector("[data-splash-subtitle]");
    const dot = overlay?.querySelector("[data-splash-dot]");
    const aura = overlay?.querySelector("[data-splash-aura]");
    const baseline = overlay?.querySelector("[data-splash-baseline]");
    const sweep = overlay?.querySelector("[data-splash-sweep]");
    const backdrop = overlay?.querySelector("[data-splash-backdrop]");

    if (!overlay || !word || !lettersBox || !letters || !subtitle || !dot) {
      return undefined;
    }

    const root = document.documentElement;
    const isLight = themeRef.current === "light";
    const inkColor = isLight ? "#111113" : "#FFFFFF";
    const goldColor = isLight ? "#7D5312" : "#F0CE86";
    let handedOff = false;
    let cancelled = false;
    let timeline;
    let moveTimeline;
    let failsafeId;

    const openHeroOnce = () => {
      if (openedRef.current) return;
      openedRef.current = true;
      onOpenHeroRef.current();
    };

    const finish = () => {
      window.clearTimeout(failsafeId);
      root.removeAttribute("data-splash");
      setVisible(false);
    };

    const handoff = () => {
      if (handedOff || cancelled) return;
      handedOff = true;
      rememberSplash();
      openHeroOnce();

      const navWordmark = document.querySelector("[data-nav-wordmark]");
      if (!navWordmark) {
        gsap.to(overlay, { autoAlpha: 0, duration: 0.3, onComplete: finish });
        return;
      }

      const from = lettersBox.getBoundingClientRect();
      const to = navWordmark.getBoundingClientRect();
      moveTimeline = gsap.timeline({ onComplete: finish });

      moveTimeline.to(
        [dot, aura, subtitle, baseline],
        { autoAlpha: 0, duration: 0.22, ease: "power2.out" },
        0,
      );
      moveTimeline.to(
        backdrop,
        { autoAlpha: 0, duration: 0.65, ease: "power2.inOut" },
        0,
      );
      moveTimeline.to(
        word,
        {
          x: to.left - from.left,
          y: to.top - from.top,
          scale: Math.max(0.12, to.height / Math.max(1, from.height)),
          transformOrigin: "top left",
          duration: 0.72,
          ease: "power3.inOut",
        },
        0,
      );
    };

    const skip = () => {
      if (handedOff || cancelled) return;
      handedOff = true;
      timeline?.kill();
      rememberSplash();
      openHeroOnce();
      gsap.to(overlay, { autoAlpha: 0, duration: 0.22, onComplete: finish });
    };
    skipRef.current = skip;

    root.setAttribute("data-splash", "on");
    gsap.set(letters, { autoAlpha: 0, yPercent: 55, color: goldColor });
    gsap.set(dot, { autoAlpha: 0, y: 6 });
    gsap.set(subtitle, { autoAlpha: 0, y: 6, letterSpacing: "0.38em" });
    if (aura) gsap.set(aura, { autoAlpha: 0, scale: 0.75 });
    if (baseline) gsap.set(baseline, { scaleX: 0, autoAlpha: 0 });
    if (sweep) gsap.set(sweep, { xPercent: -100 });

    const startIntro = () => {
      if (cancelled || handedOff) return;
      timeline = gsap.timeline({ delay: 0.08 });
      if (aura) {
        timeline.to(
          aura,
          { autoAlpha: 1, scale: 1, duration: 0.85, ease: "power2.out" },
          0,
        );
      }
      if (baseline) {
        timeline.to(
          baseline,
          { scaleX: 1, autoAlpha: 1, duration: 0.65, ease: "power3.out" },
          0.08,
        );
      }
      if (sweep) {
        timeline.to(
          sweep,
          { xPercent: 220, duration: 0.9, ease: "power2.inOut" },
          0.26,
        );
      }
      timeline.to(
        letters,
        {
          autoAlpha: 1,
          yPercent: 0,
          color: inkColor,
          duration: 0.54,
          stagger: 0.06,
          ease: "power3.out",
        },
        0.06,
      );
      timeline.to(
        dot,
        { autoAlpha: 1, y: 0, duration: 0.36, ease: "power3.out" },
        "-=0.3",
      );
      timeline.to(
        subtitle,
        {
          autoAlpha: 1,
          y: 0,
          letterSpacing: "0.26em",
          duration: 0.55,
          ease: "power2.out",
        },
        "-=0.22",
      );
      timeline.call(handoff, null, "+=0.34");
    };

    const fontReady =
      typeof document !== "undefined" && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready,
            new Promise((resolve) => window.setTimeout(resolve, MAX_FONT_WAIT_MS)),
          ])
        : Promise.resolve();

    fontReady.then(startIntro).catch(startIntro);

    failsafeId = window.setTimeout(() => skip(), 5000);
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      cancelled = true;
      window.clearTimeout(failsafeId);
      timeline?.kill();
      moveTimeline?.kill();
      window.removeEventListener("keydown", skip);
      skipRef.current = () => {};
      root.removeAttribute("data-splash");
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="nv-splash fixed inset-0 z-[100] grid cursor-pointer place-items-center"
      onPointerDown={() => skipRef.current()}
    >
      <div data-splash-backdrop className="absolute inset-0 bg-obsidian" />
      <div
        data-splash-aura
        className="nv-splash-aura pointer-events-none absolute size-[64vmin] rounded-full"
      />
      <div className="relative flex flex-col items-center">
        <div
          ref={wordRef}
          className="nv-splash-word relative flex items-baseline font-display leading-none text-chalk"
        >
          <span ref={lettersBoxRef} className="inline-flex">
            {"Navaksara".split("").map((letter, index) => (
              <span
                data-splash-letter
                key={`${letter}-${index}`}
                className="inline-block"
              >
                {letter}
              </span>
            ))}
          </span>
          <span data-splash-dot className="inline-block text-champagne">
            .
          </span>
        </div>

        <div
          data-splash-baseline
          className="relative mt-4 h-px w-[min(78vw,34rem)] origin-center overflow-hidden bg-line"
        >
          <div
            data-splash-sweep
            className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-champagne to-transparent"
          />
        </div>

        <p
          data-splash-subtitle
          className="mt-4 w-[86vw] max-w-[28rem] text-center font-mono text-[10px] uppercase tracking-[0.26em] text-graphite sm:text-[11px]"
        >
          <span
            className="mr-2.5 font-balinese normal-case tracking-normal text-champagne"
            lang="ban"
          >
            ᬦᬯᬓ᭄ᬱᬭ
          </span>
          · {language === "en" ? "Learn Balinese Script" : "Belajar Aksara Bali"}
        </p>
      </div>
    </div>
  );
}
