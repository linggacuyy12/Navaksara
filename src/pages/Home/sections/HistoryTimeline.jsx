import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import {
  ensureGsapPlugins,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
} from "@/lib/gsapMotion";
import { scrollWindowInstant } from "@/lib/utils";
import HistoryCard from "./HistoryCard";

const NAVBAR_OFFSET_PX = 64;

const ERA_MEDIA_LABELS = [
  { id: "Tanah Liat", en: "Clay Stupika" },
  { id: "Batu Prasasti", en: "Stone Pillar" },
  { id: "Daun Lontar", en: "Lontar Leaf" },
  { id: "Mesin Cetak", en: "Metal Type" },
  { id: "Era Digital", en: "Digital Era" },
];

function EraControlsBar({
  history,
  language,
  activeIndex,
  totalEras,
  onSelectEra,
}) {
  const activeEra = history.eras[activeIndex] ?? history.eras[0];
  const activeMeta = ERA_MEDIA_LABELS[activeIndex] ?? ERA_MEDIA_LABELS[0];
  const activeMedium = language === "en" ? activeMeta.en : activeMeta.id;

  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 lg:gap-3">
      <SegmentedTabs
        items={history.eras.map((era) => ({
          value: era.id,
          ariaLabel: `${era.index} ${era.period}`,
          label: (
            <span className="flex flex-col items-center lg:items-start leading-tight">
              <span className="block font-mono text-[11px] font-medium tracking-[0.12em] text-champagne group-data-[highlighted=true]:text-obsidian group-data-[highlighted=true]:font-semibold transition-colors">
                {era.index}
              </span>
              <span className="hidden md:block font-mono text-[10px] mt-0.5 whitespace-nowrap">
                {era.period}
              </span>
            </span>
          ),
        }))}
        value={activeEra.id}
        onChange={(eraId) => {
          const nextIdx = history.eras.findIndex((era) => era.id === eraId);
          if (nextIdx >= 0) onSelectEra(nextIdx);
        }}
        role="tablist"
        ariaLabel={history.heading}
        className="grid grid-cols-5 lg:inline-flex lg:items-stretch w-full lg:w-auto rounded-[12px] border border-line bg-obsidian-surface p-1 gap-1"
        thumbClassName="rounded-[7px] bg-chalk"
        itemClassName="group min-h-11 min-w-0 px-1 sm:px-2 lg:px-3.5 py-2 lg:py-2.5 rounded-[7px] text-center lg:text-left"
        activeItemClassName="text-obsidian"
        inactiveItemClassName="text-graphite hover:text-chalk"
      />

      <div
        aria-hidden="true"
        data-active-medium
        className="hidden xl:flex flex-1 items-center gap-3.5 px-3 min-w-0"
      >
        <span className="h-px flex-1 bg-line" />
        <span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-graphite shrink-0">
          <span className="size-1.5 rounded-full bg-champagne" />
          <span>{activeMedium}</span>
        </span>
      </div>

      <div className="flex items-center justify-between lg:justify-end rounded-[12px] border border-line bg-obsidian-surface overflow-hidden shrink-0">
        <span className="px-3.5 py-2 lg:py-0 font-mono text-[11px] text-graphite truncate">
          {activeEra.index} / 0{totalEras}
          <span className="md:hidden"> · {activeEra.period}</span>
        </span>
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onSelectEra(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label={history.prevEraLabel}
            className="min-w-11 min-h-11 sm:h-full inline-flex items-center justify-center border-l border-line text-chalk hover:bg-tint disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-champagne focus-visible:-outline-offset-2"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onSelectEra(activeIndex + 1)}
            disabled={activeIndex >= totalEras - 1}
            aria-label={history.nextEraLabel}
            className="min-w-11 min-h-11 sm:h-full inline-flex items-center justify-center border-l border-line text-chalk hover:bg-tint disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-champagne focus-visible:-outline-offset-2"
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

function DesktopHorizontalRunway({ history, language }) {
  const runwayRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const progressBarRef = useRef(null);
  const quickXRef = useRef(null);
  const navHeightRef = useRef(NAVBAR_OFFSET_PX);
  const maxTranslateRef = useRef(0);
  const snapOffsetsRef = useRef([]);
  const activeLockRef = useRef({ index: 0, timer: null });
  const [activeIndex, setActiveIndex] = useState(0);
  const [nearViewport, setNearViewport] = useState(false);

  const totalEras = history.eras.length;

  useEffect(() => {
    const el = runwayRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearViewport(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const measure = useCallback(() => {
    const runway = runwayRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!runway || !viewport || !track) return;

    const cards = Array.from(track.querySelectorAll("[data-era-card]"));
    if (cards.length === 0) return;

    const navH =
      document.querySelector("header")?.offsetHeight || NAVBAR_OFFSET_PX;
    navHeightRef.current = navH;

    const containerWidth = viewport.clientWidth;
    const pad = Math.max(32, (containerWidth - 1280) / 2 + 32);
    track.style.paddingLeft = `${pad}px`;
    track.style.paddingRight = `${pad}px`;

    const maxTx = Math.max(0, track.scrollWidth - containerWidth);
    maxTranslateRef.current = maxTx;

    snapOffsetsRef.current = cards.map((card, index) => {
      if (index === 0) return 0;
      if (index === cards.length - 1) return maxTx;
      return Math.min(maxTx, Math.max(0, card.offsetLeft - pad));
    });

    const stickyHeight = window.innerHeight - navH;
    // Update runway height imperatively to avoid React re-renders during resize.
    runway.style.height = `${Math.round(stickyHeight + maxTx)}px`;
  }, []);

  useLayoutEffect(() => {
    ensureGsapPlugins();
    const runway = runwayRef.current;
    const track = trackRef.current;
    const progressBar = progressBarRef.current;
    if (!runway || !track) return;

    measure();
    const quickX = gsap.quickTo(track, "x", {
      duration: 0.45,
      ease: "power3.out",
    });
    quickXRef.current = quickX;

    const st = ScrollTrigger.create({
      trigger: runway,
      start: () => `top ${navHeightRef.current}px`,
      end: () => `+=${Math.max(1, maxTranslateRef.current)}`,
      onUpdate: (self) => {
        const tx = self.progress * maxTranslateRef.current;
        quickX(-tx);
        if (progressBar) {
          progressBar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
        }
        if (activeLockRef.current.timer !== null) return;

        const offsets = snapOffsetsRef.current;
        if (offsets.length === 0) return;
        let closest = 0;
        let minDiff = Infinity;
        for (let i = 0; i < offsets.length; i++) {
          const diff = Math.abs(offsets[i] - tx);
          if (diff < minDiff) {
            minDiff = diff;
            closest = i;
          }
        }
        setActiveIndex((prev) => (prev === closest ? prev : closest));
      },
    });

    const clearLock = () => {
      if (activeLockRef.current.timer !== null) {
        window.clearTimeout(activeLockRef.current.timer);
        activeLockRef.current.timer = null;
      }
    };
    window.addEventListener("wheel", clearLock, { passive: true });

    const handleResize = () => {
      measure();
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", handleResize);

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(handleResize)
        : null;
    ro?.observe(track);
    if (viewportRef.current) ro?.observe(viewportRef.current);

    return () => {
      clearLock();
      window.removeEventListener("wheel", clearLock);
      window.removeEventListener("resize", handleResize);
      ro?.disconnect();
      st.kill();
      quickX.tween?.kill();
      quickXRef.current = null;
    };
  }, [measure, language, totalEras]);

  const handleSelectEra = useCallback(
    (idx) => {
      const runway = runwayRef.current;
      if (!runway) return;
      const clamped = Math.max(0, Math.min(totalEras - 1, idx));
      const targetOffset = snapOffsetsRef.current[clamped] ?? 0;
      const runwayTop =
        runway.getBoundingClientRect().top +
        window.scrollY -
        navHeightRef.current;

      if (activeLockRef.current.timer !== null) {
        window.clearTimeout(activeLockRef.current.timer);
      }
      activeLockRef.current.index = clamped;
      setActiveIndex(clamped);
      activeLockRef.current.timer = window.setTimeout(() => {
        activeLockRef.current.timer = null;
      }, 600);

      scrollWindowInstant(Math.max(0, Math.round(runwayTop + targetOffset)));
      quickXRef.current?.(-targetOffset);
      if (progressBarRef.current && maxTranslateRef.current > 0) {
        progressBarRef.current.style.transform = `scaleX(${(
          targetOffset / maxTranslateRef.current
        ).toFixed(4)})`;
      }
    },
    [totalEras],
  );

  return (
    <div ref={runwayRef} className="relative">
      <div className="sticky top-[var(--nv-nav-h)] flex h-[calc(100svh-var(--nv-nav-h))] flex-col justify-center gap-4 [@media(min-height:820px)]:gap-6 overflow-hidden py-4">
        <div
          aria-hidden="true"
          className="nv-arch-grid-dark pointer-events-none absolute inset-0 max-w-7xl mx-auto opacity-75"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full nv-safe-x shrink-0">
          <EraControlsBar
            history={history}
            language={language}
            activeIndex={activeIndex}
            totalEras={totalEras}
            onSelectEra={handleSelectEra}
          />
        </div>

        <div ref={viewportRef} className="relative z-10 w-full overflow-hidden py-1">
          <div
            ref={trackRef}
            className="flex w-max items-stretch gap-6 will-change-transform"
          >
            {history.eras.map((era, index) => (
              <HistoryCard
                key={era.id}
                era={era}
                history={history}
                totalEras={totalEras}
                variant="desktop"
                eager={nearViewport || index < 2}
                isActive={index === activeIndex}
              />
            ))}
          </div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full nv-safe-x shrink-0 flex items-center gap-4">
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-graphite shrink-0">
            {language === "en"
              ? "8th Century CE · Present"
              : "Abad ke-8 M · Kini"}
          </span>
          <div className="h-[2px] flex-1 rounded-full bg-line overflow-hidden">
            <div
              ref={progressBarRef}
              style={{ transform: "scaleX(0)", transformOrigin: "0% 50%" }}
              className="h-full bg-champagne"
            />
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-graphite shrink-0">
            {language === "en"
              ? "Scroll or pick an era"
              : "Gulir atau pilih era"}
          </span>
        </div>
      </div>
    </div>
  );
}

function MobileHorizontalTrack({ history, language, reduceMotion }) {
  const trackRef = useRef(null);
  const progressBarRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startScrollLeft: 0 });
  const animRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const totalEras = history.eras.length;

  const stopProgrammaticScroll = useCallback(() => {
    const track = trackRef.current;
    if (animRef.current) {
      animRef.current.kill();
      animRef.current = null;
    }
    if (track && !dragRef.current.active) {
      track.style.scrollSnapType = "";
      track.style.scrollBehavior = "";
    }
  }, []);

  const syncFromScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
    const ratio = Math.min(1, Math.max(0, track.scrollLeft / maxScroll));
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (track.scrollLeft >= maxScroll - 4) {
      setActiveIndex(totalEras - 1);
      return;
    }

    const cards = Array.from(track.querySelectorAll("[data-era-card]"));
    if (cards.length === 0) return;
    const padLeft = Number.parseFloat(getComputedStyle(track).paddingLeft) || 0;
    const trackLeft = track.getBoundingClientRect().left + padLeft;
    let closest = 0;
    let minDiff = Infinity;
    cards.forEach((card, index) => {
      const diff = Math.abs(card.getBoundingClientRect().left - trackLeft);
      if (diff < minDiff) {
        minDiff = diff;
        closest = index;
      }
    });
    setActiveIndex((prev) => (prev === closest ? prev : closest));
  }, [totalEras]);

  useEffect(() => {
    syncFromScroll();
    return () => stopProgrammaticScroll();
  }, [stopProgrammaticScroll, syncFromScroll, language]);

  const handleSelectEra = useCallback(
    (idx) => {
      const track = trackRef.current;
      if (!track) return;
      const clamped = Math.max(0, Math.min(totalEras - 1, idx));
      const cards = Array.from(track.querySelectorAll("[data-era-card]"));
      const targetCard = cards[clamped];
      if (!targetCard) return;

      const paddingLeft =
        Number.parseFloat(getComputedStyle(track).paddingLeft) || 0;
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const targetLeft = Math.min(
        maxScroll,
        Math.max(0, targetCard.offsetLeft - paddingLeft),
      );

      setActiveIndex(clamped);
      stopProgrammaticScroll();

      if (reduceMotion) {
        track.scrollLeft = targetLeft;
        syncFromScroll();
        return;
      }

      track.style.scrollSnapType = "none";
      track.style.scrollBehavior = "auto";
      animRef.current = gsap.to(track, {
        scrollLeft: targetLeft,
        duration: 0.45,
        ease: "power3.out",
        onUpdate: syncFromScroll,
        onComplete: () => {
          track.style.scrollSnapType = "";
          track.style.scrollBehavior = "";
          animRef.current = null;
        },
      });
    },
    [reduceMotion, stopProgrammaticScroll, syncFromScroll, totalEras],
  );

  const handlePointerDown = (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;
    stopProgrammaticScroll();
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startScrollLeft: track.scrollLeft,
    };
    track.style.scrollSnapType = "none";
    track.style.scrollBehavior = "auto";
    setIsDragging(true);
    try {
      track.setPointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable.
    }
  };

  const handlePointerMove = (event) => {
    const track = trackRef.current;
    if (!dragRef.current.active || !track) return;
    track.scrollLeft =
      dragRef.current.startScrollLeft - (event.clientX - dragRef.current.startX);
  };

  const finishDrag = (event) => {
    const track = trackRef.current;
    if (!dragRef.current.active || !track) return;
    dragRef.current.active = false;
    setIsDragging(false);
    track.style.scrollSnapType = "";
    track.style.scrollBehavior = "";
    try {
      if (track.hasPointerCapture(event.pointerId)) {
        track.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore if already released.
    }
  };

  return (
    <div className="space-y-4 pb-12 md:pb-16">
      <div className="max-w-7xl mx-auto nv-safe-x">
        <EraControlsBar
          history={history}
          language={language}
          activeIndex={activeIndex}
          totalEras={totalEras}
          onSelectEra={handleSelectEra}
        />
      </div>

      <div
        ref={trackRef}
        onScroll={syncFromScroll}
        onTouchStart={stopProgrammaticScroll}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className={`no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 nv-safe-x scroll-pl-[max(1rem,env(safe-area-inset-left))] sm:scroll-pl-[max(1.5rem,env(safe-area-inset-left))] lg:scroll-pl-[max(2rem,env(safe-area-inset-left))] ${
          isDragging ? "cursor-grabbing select-none" : "cursor-grab"
        }`}
      >
        {history.eras.map((era, index) => (
          <HistoryCard
            key={era.id}
            era={era}
            history={history}
            totalEras={totalEras}
            variant="mobile"
            eager={index === 0}
            isActive={index === activeIndex}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto nv-safe-x flex items-center gap-4">
        <div className="h-[2px] flex-1 bg-line overflow-hidden">
          <div
            ref={progressBarRef}
            style={{ transform: "scaleX(0)", transformOrigin: "0% 50%" }}
            className="h-full bg-champagne"
          />
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-graphite shrink-0">
          {language === "en"
            ? "Swipe cards or slide tabs to switch eras"
            : "Geser kartu atau tab untuk pindah era"}
        </span>
      </div>
    </div>
  );
}

export default function HistoryTimeline({ history, language }) {
  const isDesktop = useMediaQuery(
    "(min-width: 1024px) and (min-height: 680px)",
  );
  const reduced = prefersReducedMotion();

  return isDesktop && !reduced ? (
    <DesktopHorizontalRunway history={history} language={language} />
  ) : (
    <MobileHorizontalTrack
      history={history}
      language={language}
      reduceMotion={reduced}
    />
  );
}
