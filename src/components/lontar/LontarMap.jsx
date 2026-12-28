import { useCallback, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { LontarLeaf } from "@/components/lontar/LontarLeaf";
import { PisBolongPendulum } from "@/components/lontar/PisBolongPendulum";
import { useLanguage } from "@/context/LanguageContext";
import { useLearning } from "@/context/LearningContext";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { readDeviceCapability } from "@/lib/devicePerformance";
import { prefersReducedMotion } from "@/lib/gsapMotion";
import {
  buildHiddenCordPath,
  buildLowerCordPath,
  CHAIN_WEIGHTS,
  computeSwingRotate,
  createSpringState,
  MAX_CHAIN_WEIGHT,
  PIS_BOLONG_REST_Y,
  stepSpring,
} from "@/lib/lontarPhysics";

const PIS_SPRING = {
  stiffness: 138,
  damping: 13,
  mass: 0.92,
  restDelta: 0.2,
  restSpeed: 0.2,
};

const LEAF_SPRING = {
  stiffness: 145,
  damping: 12.5,
  mass: 0.95,
  restDelta: 0.15,
  restSpeed: 0.15,
};

const SHEEN_SPRING = {
  stiffness: 210,
  damping: 28,
  mass: 1,
  restDelta: 0.01,
  restSpeed: 0.01,
};

export function LontarMap() {
  const { content } = useLanguage();
  const { selectedLevel, completedChapters, quizScores } = useLearning();
  const navigate = useNavigate();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const reduceMotion = prefersReducedMotion();
  const lowPower = useMemo(
    () => readDeviceCapability(reduceMotion),
    [reduceMotion],
  );
  const enableRichFx = isDesktop && !lowPower && !reduceMotion;

  const assemblyRef = useRef(null);
  const upperCordBaseRef = useRef(null);
  const upperCordDashRef = useRef(null);
  const bladeElsRef = useRef([null, null, null, null]);
  const sheenElsRef = useRef([null, null, null, null]);
  const coinElRef = useRef(null);
  const lowerCordBaseRef = useRef(null);
  const lowerCordDashRef = useRef(null);

  const physicsRef = useRef({
    assemblyHeight: 680,
    isInView: false,
    isPisActive: false,
    draggingBlade: -1,
    pisTargetX: 0,
    pisTargetY: 0,
    pisSpringX: createSpringState(0),
    pisSpringY: createSpringState(0),
    leafTargetX: [0, 0, 0, 0],
    leafTargetY: [0, 0, 0, 0],
    leafSpringX: [
      createSpringState(0),
      createSpringState(0),
      createSpringState(0),
      createSpringState(0),
    ],
    leafSpringY: [
      createSpringState(0),
      createSpringState(0),
      createSpringState(0),
      createSpringState(0),
    ],
    sheenTarget: [0, 0, 0, 0],
    sheenSpring: [
      createSpringState(0),
      createSpringState(0),
      createSpringState(0),
      createSpringState(0),
    ],
  });

  const rafRef = useRef(0);
  const lastFrameRef = useRef(0);
  const latestModeRef = useRef({ isDesktop, reduceMotion, enableRichFx });

  useEffect(() => {
    latestModeRef.current = { isDesktop, reduceMotion, enableRichFx };
  }, [isDesktop, reduceMotion, enableRichFx]);

  const paintFrame = useCallback((timeMs) => {
    const p = physicsRef.current;
    const { isDesktop: desk, reduceMotion: still, enableRichFx: rich } =
      latestModeRef.current;
    const t = timeMs / 1000;
    const leafX = [0, 0, 0, 0];
    let leafY3 = 0;

    for (let i = 0; i < 4; i++) {
      const el = bladeElsRef.current[i];
      if (!el) continue;

      if (still) {
        el.style.transform = "";
        leafX[i] = 0;
        if (i === 3) leafY3 = 0;
        continue;
      }

      const baseTilt = i % 2 === 1 ? -0.5 : 0.45;
      const weight = CHAIN_WEIGHTS[i] ?? 0.24;
      const normW = weight / MAX_CHAIN_WEIGHT;
      const cx = p.pisSpringX.value;
      const cy = p.pisSpringY.value;

      if (!desk) {
        const tx = cx * weight;
        const ty = cy * (weight * 0.6);
        const rz = baseTilt - (cx / 110) * 4 * normW;
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rz.toFixed(2)}deg)`;
        leafX[i] = tx;
        if (i === 3) leafY3 = ty;
        continue;
      }

      const lx = p.leafSpringX[i].value;
      const ly = p.leafSpringY[i].value;
      const phase = i * 0.9;
      const damp = p.draggingBlade === i ? 0.25 : 1;

      const ax = rich
        ? ((Math.sin(t * 1.15 + phase) + Math.sin(t * 0.72 + phase * 1.4) * 0.45) /
            1.45) *
          (1.5 + i * 0.7) *
          damp
        : 0;
      const arz = rich
        ? (Math.sin(t * 1.05 + phase + 0.35) * 0.7 +
            Math.sin(t * 0.65 + phase) * 0.25) *
          (0.45 + i * 0.16) *
          damp
        : 0;
      const ary = rich
        ? Math.sin(t * 0.9 + phase + 0.6) * (0.8 + i * 0.3) * damp
        : 0;

      const tx = cx * weight + lx + ax;
      const ty = cy * (weight * 0.6) + ly;
      const rz =
        baseTilt -
        (cx / 110) * 4 * normW +
        (lx / 68) * 5 +
        ((lx * ly) / (68 * 28)) * 2 +
        arz;
      const ry = (cx / 110) * 8 * normW + (lx / 68) * 13 + ary;
      const rx = -(cy / 90) * 5 * normW - (ly / 28) * 8.5;

      el.style.transform = `perspective(1200px) translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotate(${rz.toFixed(2)}deg)`;
      leafX[i] = tx;
      if (i === 3) leafY3 = ty;

      const sheenEl = sheenElsRef.current[i];
      if (sheenEl) {
        const opacity = p.sheenSpring[i].value;
        sheenEl.style.opacity = opacity.toFixed(3);
        if (opacity > 0.01) {
          const sx = ((lx + 68) / 136) * 100;
          const sy = ((ly + 28) / 56) * 100;
          sheenEl.style.background = `radial-gradient(380px circle at ${sx.toFixed(1)}% ${sy.toFixed(1)}%, rgba(255, 249, 232, 0.2), transparent 72%)`;
        }
      }
    }

    const upperD = buildHiddenCordPath({
      leafX,
      assemblyHeight: p.assemblyHeight,
      leafY3,
    });
    upperCordBaseRef.current?.setAttribute("d", upperD);
    upperCordDashRef.current?.setAttribute("d", upperD);

    const dampPis = p.isPisActive ? 0.15 : 1;
    const sway = Math.sin(t * 1.15) * 0.72 + Math.sin(t * 0.68 + 0.9) * 0.28;
    const ambX = rich ? sway * 5.2 * dampPis : 0;
    const ambY = rich ? Math.sin(t * 1.9 + 0.4) * 1.4 * dampPis : 0;
    const ambTilt = rich ? Math.cos(t * 1.15 + 0.3) * 2.2 * dampPis : 0;

    const coinX = still ? 0 : p.pisSpringX.value + ambX;
    const coinY = still ? 0 : p.pisSpringY.value + ambY;
    const swing = still
      ? 0
      : computeSwingRotate({
          coinX,
          coinY,
          anchorX: leafX[3],
          anchorY: leafY3,
          targetX: p.pisTargetX,
          ambientTilt: ambTilt,
          restY: PIS_BOLONG_REST_Y,
        });

    const coinEl = coinElRef.current;
    if (coinEl) {
      if (still) {
        coinEl.style.transform = "";
      } else if (rich) {
        const cRy = Math.max(-14, Math.min(14, (coinX / 125) * 14));
        const cRx = Math.max(-11, Math.min(11, -(coinY / 110) * 11));
        coinEl.style.transform = `perspective(600px) translate3d(${coinX.toFixed(2)}px, ${coinY.toFixed(2)}px, 0) rotateX(${cRx.toFixed(2)}deg) rotateY(${cRy.toFixed(2)}deg) rotate(${swing.toFixed(2)}deg)`;
      } else {
        coinEl.style.transform = `translate3d(${coinX.toFixed(2)}px, ${coinY.toFixed(2)}px, 0) rotate(${swing.toFixed(2)}deg)`;
      }
    }

    const lowerD = buildLowerCordPath({
      coinX,
      coinY,
      anchorX: leafX[3],
      anchorY: leafY3,
      targetX: p.pisTargetX,
      targetY: p.pisTargetY,
      swingRotate: swing,
      restY: PIS_BOLONG_REST_Y,
    });
    lowerCordBaseRef.current?.setAttribute("d", lowerD);
    lowerCordDashRef.current?.setAttribute("d", lowerD);
  }, []);

  const startLoopRef = useRef(() => {});
  const tickRef = useRef(() => {});

  useEffect(() => {
    tickRef.current = (now) => {
      const p = physicsRef.current;
      const dt = lastFrameRef.current
        ? (now - lastFrameRef.current) / 1000
        : 1 / 60;
      lastFrameRef.current = now;

      let settled = true;
      if (!stepSpring(p.pisSpringX, p.pisTargetX, PIS_SPRING, dt)) {
        settled = false;
      }
      if (!stepSpring(p.pisSpringY, p.pisTargetY, PIS_SPRING, dt)) {
        settled = false;
      }

      for (let i = 0; i < 4; i++) {
        if (!stepSpring(p.leafSpringX[i], p.leafTargetX[i], LEAF_SPRING, dt)) {
          settled = false;
        }
        if (!stepSpring(p.leafSpringY[i], p.leafTargetY[i], LEAF_SPRING, dt)) {
          settled = false;
        }
        if (!stepSpring(p.sheenSpring[i], p.sheenTarget[i], SHEEN_SPRING, dt)) {
          settled = false;
        }
      }

      paintFrame(now);

      const { enableRichFx: rich, reduceMotion: still } = latestModeRef.current;
      const keepRunning =
        !still &&
        p.isInView &&
        !document.hidden &&
        (rich || !settled || p.isPisActive || p.draggingBlade >= 0);

      if (keepRunning) {
        rafRef.current = requestAnimationFrame(tickRef.current);
      } else {
        rafRef.current = 0;
        lastFrameRef.current = 0;
      }
    };
  }, [paintFrame]);

  const startLoop = useCallback(() => {
    if (rafRef.current || latestModeRef.current.reduceMotion) {
      paintFrame(performance.now());
      return;
    }
    lastFrameRef.current = 0;
    rafRef.current = requestAnimationFrame(tickRef.current);
  }, [paintFrame]);

  useEffect(() => {
    startLoopRef.current = startLoop;
    if (enableRichFx && physicsRef.current.isInView) {
      startLoop();
    }
  }, [startLoop, enableRichFx]);

  useEffect(() => {
    const el = assemblyRef.current;
    if (!el) return;

    const updateHeight = () => {
      physicsRef.current.assemblyHeight = el.offsetHeight || 680;
      paintFrame(performance.now());
    };
    updateHeight();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateHeight)
        : null;
    ro?.observe(el);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const inView = entries.some((entry) => entry.isIntersecting);
              physicsRef.current.isInView = inView;
              if (inView) {
                startLoopRef.current();
              }
            },
            { rootMargin: "200px 0px" },
          )
        : null;
    io?.observe(el);

    const onVisibility = () => {
      if (!document.hidden && physicsRef.current.isInView) {
        startLoopRef.current();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [paintFrame]);

  const registerLeafRefs = useCallback(
    (index, leafEl, sheenEl) => {
      bladeElsRef.current[index] = leafEl;
      sheenElsRef.current[index] = sheenEl;
      paintFrame(performance.now());
    },
    [paintFrame],
  );

  const registerCoinRefs = useCallback(
    (coinEl, cordBaseEl, cordDashEl) => {
      coinElRef.current = coinEl;
      lowerCordBaseRef.current = cordBaseEl;
      lowerCordDashRef.current = cordDashEl;
      paintFrame(performance.now());
    },
    [paintFrame],
  );

  const handleLocalTarget = useCallback(
    (index, x, y, sheen) => {
      const p = physicsRef.current;
      p.leafTargetX[index] = x;
      p.leafTargetY[index] = y;
      p.sheenTarget[index] = sheen;
      startLoop();
    },
    [startLoop],
  );

  const handleLeafInfluence = useCallback(
    (dx, dy) => {
      const p = physicsRef.current;
      if (p.isPisActive) return;
      p.pisTargetX = dx;
      p.pisTargetY = dy;
      startLoop();
    },
    [startLoop],
  );

  const handleBladeDraggingChange = useCallback((index, dragging) => {
    physicsRef.current.draggingBlade = dragging ? index : -1;
  }, []);

  const handlePisTargetChange = useCallback(
    (x, y) => {
      const p = physicsRef.current;
      p.pisTargetX = x;
      p.pisTargetY = y;
      startLoop();
    },
    [startLoop],
  );

  const handlePisActiveChange = useCallback(
    (active) => {
      physicsRef.current.isPisActive = active;
      if (active) startLoop();
    },
    [startLoop],
  );

  return (
    <section
      id="peta-lontar"
      aria-labelledby="peta-lontar-heading"
      className="nv-flow-lontar nv-cv-auto text-chalk scroll-mt-[var(--nv-nav-h)]"
    >
      <div className="max-w-7xl mx-auto nv-safe-x py-12 md:py-24 [@media(orientation:landscape)_and_(max-height:520px)]:py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 md:mb-10 pb-6 border-b border-line">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-champagne">
              04 · {content.ui.nav.lontarMap}
            </p>
            <h2
              id="peta-lontar-heading"
              className="font-display font-semibold text-[1.75rem] sm:text-5xl text-chalk tracking-[-0.018em] leading-[1.08]"
            >
              {content.ui.lontarMap.heading}
            </h2>
            <p className="text-sm text-graphite leading-relaxed">
              {content.ui.lontarMap.subheading}
            </p>
          </div>

          <p className="text-xs text-graphite max-w-full md:max-w-[280px] md:text-right leading-relaxed border-l md:border-l-0 md:border-r border-line pl-3 md:pl-0 md:pr-3">
            {isDesktop
              ? content.ui.lontarMap.desktopHint
              : content.ui.lontarMap.mobileHint}
          </p>
        </div>

        <div
          ref={assemblyRef}
          className="relative max-w-[1040px] mx-auto pt-8 pb-20 isolate"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-10 bottom-10 -z-10"
            style={{
              background:
                "radial-gradient(ellipse 68% 48% at 50% 45%, rgba(230, 194, 122, 0.08), transparent 72%)",
            }}
          />

          <div
            aria-hidden="true"
            className="absolute top-0 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none"
          >
            <div className="w-5 h-5 rounded-full border-2 border-[#A88138] bg-obsidian flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-champagne" />
            </div>
          </div>

          <svg
            aria-hidden="true"
            width="1"
            height="1"
            className="overflow-visible pointer-events-none absolute top-0 left-1/2 z-0"
          >
            <path
              ref={upperCordBaseRef}
              d="M 0 14 L 0 600"
              fill="none"
              stroke="#5E462C"
              strokeWidth="3.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              ref={upperCordDashRef}
              d="M 0 14 L 0 600"
              fill="none"
              stroke="#E6C27A"
              strokeWidth="1.3"
              strokeDasharray="3 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div className="relative z-10 flex flex-col gap-5">
            {content.blades.map((blade, index) => {
              const isRecommended = selectedLevel
                ? blade.recommendedFor.includes(selectedLevel)
                : false;
              const isCompleted = completedChapters.includes(blade.id);

              return (
                <LontarLeaf
                  key={blade.id}
                  blade={blade}
                  index={index}
                  isRecommended={isRecommended}
                  isCompleted={isCompleted}
                  quizScore={quizScores[blade.id]}
                  isDesktop={isDesktop}
                  reduceMotion={reduceMotion}
                  registerRefs={registerLeafRefs}
                  onLocalTarget={handleLocalTarget}
                  onLeafInfluence={handleLeafInfluence}
                  onDraggingChange={handleBladeDraggingChange}
                  onOpen={() =>
                    navigate(blade.slug, { state: { transitionDir: 1 } })
                  }
                />
              );
            })}
          </div>

          <PisBolongPendulum
            restY={PIS_BOLONG_REST_Y}
            reduceMotion={reduceMotion}
            registerCoinRefs={registerCoinRefs}
            onTargetChange={handlePisTargetChange}
            onActiveChange={handlePisActiveChange}
          />
        </div>
      </div>
    </section>
  );
}
