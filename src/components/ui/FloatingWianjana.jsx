import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useLearning } from "@/context/LearningContext";
import { useTheme } from "@/context/ThemeContext";
import { WIANJANA_DATA } from "@/data/wianjanaData";
import {
  clampDragPosition,
  computeDockedPosition,
  resolveSnapTarget,
} from "@/lib/floatingSnap";
import { gsap, prefersReducedMotion } from "@/lib/gsapMotion";
import { cn } from "@/lib/utils";

const DOCK_STORAGE_KEY = "navaksara_wianjana_dock_v1";
const DEFAULT_DOCK_STATE = { side: "right", yRatio: 1 };
const DRAG_THRESHOLD_PX = 6;
const KEYBOARD_STEP_Y = 0.12;

function readStoredDockState() {
  if (typeof window === "undefined") return DEFAULT_DOCK_STATE;
  try {
    const raw = window.localStorage.getItem(DOCK_STORAGE_KEY);
    if (!raw) return DEFAULT_DOCK_STATE;
    const parsed = JSON.parse(raw);
    const side =
      parsed.side === "left" || parsed.side === "right"
        ? parsed.side
        : DEFAULT_DOCK_STATE.side;
    const yRatio =
      typeof parsed.yRatio === "number" && Number.isFinite(parsed.yRatio)
        ? Math.min(1, Math.max(0, parsed.yRatio))
        : DEFAULT_DOCK_STATE.yRatio;
    return { side, yRatio };
  } catch {
    return DEFAULT_DOCK_STATE;
  }
}

function persistDockState(state) {
  try {
    window.localStorage.setItem(DOCK_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage write failures in private browsing.
  }
}

function readBounds(el) {
  const viewportWidth =
    typeof window === "undefined" ? 1280 : window.innerWidth;
  const viewportHeight =
    typeof window === "undefined" ? 720 : window.innerHeight;
  const edgeMargin = viewportWidth >= 640 ? 20 : 12;
  const headerHeight =
    typeof document === "undefined"
      ? 64
      : (document.querySelector("header")?.getBoundingClientRect().height ?? 64);
  const rect = el?.getBoundingClientRect();

  return {
    viewportWidth,
    viewportHeight,
    elementWidth:
      rect && rect.width > 0 ? rect.width : viewportWidth >= 1024 ? 136 : 44,
    elementHeight: rect && rect.height > 0 ? rect.height : 44,
    edgeMargin,
    topInset: headerHeight + edgeMargin,
    bottomInset: viewportWidth >= 640 ? edgeMargin : edgeMargin + 12,
  };
}

export function FloatingWianjana() {
  const { language, content } = useLanguage();
  const { isExamActive } = useLearning();
  const { theme } = useTheme();

  const [open, setOpen] = useState(false);
  const [prevExamActive, setPrevExamActive] = useState(isExamActive);
  const [dockState, setDockState] = useState(() => readStoredDockState());
  const [positioned, setPositioned] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [previewSide, setPreviewSide] = useState(null);

  const triggerRef = useRef(null);
  const dialogRef = useRef(null);
  const posRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef(null);
  const isDraggingRef = useRef(false);
  const animateNextSyncRef = useRef(false);
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef(null);

  if (isExamActive !== prevExamActive) {
    setPrevExamActive(isExamActive);
    if (isExamActive && open) {
      setOpen(false);
    }
  }

  const syncDockedPosition = useCallback((targetState, animated = false) => {
    const el = triggerRef.current;
    if (!el) return;
    const pos = computeDockedPosition(targetState, readBounds(el));
    posRef.current = { x: pos.x, y: pos.y };

    gsap.killTweensOf(el);
    if (!animated) {
      gsap.set(el, { x: pos.x, y: pos.y });
      setPositioned((prev) => (prev ? prev : true));
      return;
    }

    const reduced = prefersReducedMotion();
    gsap.to(el, {
      x: pos.x,
      y: pos.y,
      duration: reduced ? 0.08 : 0.42,
      ease: reduced ? "power1.out" : "back.out(1.25)",
      overwrite: "auto",
    });
  }, []);

  useLayoutEffect(() => {
    if (isExamActive || isDraggingRef.current) return;
    const shouldAnimate = animateNextSyncRef.current;
    animateNextSyncRef.current = false;
    syncDockedPosition(dockState, shouldAnimate);
  }, [dockState, isExamActive, open, syncDockedPosition]);

  useEffect(() => {
    if (isExamActive) return;

    const handleResize = () => {
      if (isDraggingRef.current) return;
      syncDockedPosition(dockState, false);
    };

    window.addEventListener("resize", handleResize);
    const el = triggerRef.current;
    const observer =
      el && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (!isDraggingRef.current) {
              syncDockedPosition(dockState, false);
            }
          })
        : null;
    if (el && observer) observer.observe(el);

    return () => {
      window.removeEventListener("resize", handleResize);
      observer?.disconnect();
    };
  }, [dockState, isExamActive, syncDockedPosition]);

  useEffect(() => {
    if (!isDragging) return;
    const handleBlur = () => {
      dragRef.current = null;
      isDraggingRef.current = false;
      setIsDragging(false);
      setPreviewSide(null);
      syncDockedPosition(dockState, true);
    };
    window.addEventListener("blur", handleBlur);
    return () => window.removeEventListener("blur", handleBlur);
  }, [dockState, isDragging, syncDockedPosition]);

  useEffect(() => {
    return () => {
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
      }
    };
  }, []);

  useLayoutEffect(() => {
    if (!open || isExamActive || !dialogRef.current) return;
    const reduced = prefersReducedMotion();
    gsap.fromTo(
      dialogRef.current,
      { opacity: 0, y: reduced ? 0 : 16, scale: reduced ? 1 : 0.96 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: reduced ? 0.12 : 0.24,
        ease: "power3.out",
        clearProps: "transform,opacity",
      },
    );
  }, [open, isExamActive]);

  const closePanel = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    if (!open || isExamActive) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") closePanel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closePanel, isExamActive, open]);

  useEffect(() => {
    if (!open || isExamActive) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open, isExamActive]);

  const handlePointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const el = event.currentTarget;
    gsap.killTweensOf(el);
    try {
      el.setPointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable.
    }

    dragRef.current = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: posRef.current.x,
      startY: posRef.current.y,
      lastClientX: event.clientX,
      lastTime: performance.now(),
      velocityX: 0,
      moved: false,
      bounds: readBounds(el),
    };
  };

  const handlePointerMove = (event) => {
    const session = dragRef.current;
    if (!session || session.pointerId !== event.pointerId) return;

    const dx = event.clientX - session.startClientX;
    const dy = event.clientY - session.startClientY;

    if (!session.moved) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
      session.moved = true;
      isDraggingRef.current = true;
      setIsDragging(true);
    }

    const now = performance.now();
    const dtSec = Math.max(0.008, (now - session.lastTime) / 1000);
    const instantVx = (event.clientX - session.lastClientX) / dtSec;
    session.velocityX = session.velocityX * 0.65 + instantVx * 0.35;
    session.lastClientX = event.clientX;
    session.lastTime = now;

    const clamped = clampDragPosition(
      session.startX + dx,
      session.startY + dy,
      session.bounds,
    );
    posRef.current = clamped;
    gsap.set(event.currentTarget, { x: clamped.x, y: clamped.y });

    const target = resolveSnapTarget(
      clamped.x,
      clamped.y,
      session.velocityX,
      session.bounds,
    );
    setPreviewSide((prev) => (prev === target.side ? prev : target.side));
  };

  const finishDrag = (event) => {
    const session = dragRef.current;
    if (!session || session.pointerId !== event.pointerId) return;

    dragRef.current = null;
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore if pointer was already released.
    }

    const wasMoved = session.moved;
    isDraggingRef.current = false;
    setIsDragging(false);
    setPreviewSide(null);

    if (!wasMoved) return;

    suppressClickRef.current = true;
    if (suppressTimerRef.current !== null) {
      window.clearTimeout(suppressTimerRef.current);
    }
    suppressTimerRef.current = window.setTimeout(() => {
      suppressClickRef.current = false;
      suppressTimerRef.current = null;
    }, 350);

    const target = resolveSnapTarget(
      posRef.current.x,
      posRef.current.y,
      session.velocityX,
      session.bounds,
    );
    const nextState = { side: target.side, yRatio: target.yRatio };
    posRef.current = { x: target.x, y: target.y };

    persistDockState(nextState);
    if (
      nextState.side === dockState.side &&
      nextState.yRatio === dockState.yRatio
    ) {
      syncDockedPosition(nextState, true);
    } else {
      animateNextSyncRef.current = true;
      setDockState(nextState);
    }
  };

  const handleTriggerClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      if (suppressTimerRef.current !== null) {
        window.clearTimeout(suppressTimerRef.current);
        suppressTimerRef.current = null;
      }
      return;
    }
    setOpen(true);
  };

  const handleTriggerKeyDown = (event) => {
    let nextState = null;
    if (event.key === "ArrowLeft") {
      nextState = { side: "left", yRatio: dockState.yRatio };
    } else if (event.key === "ArrowRight") {
      nextState = { side: "right", yRatio: dockState.yRatio };
    } else if (event.key === "ArrowUp") {
      nextState = {
        side: dockState.side,
        yRatio: Math.max(
          0,
          Number((dockState.yRatio - KEYBOARD_STEP_Y).toFixed(3)),
        ),
      };
    } else if (event.key === "ArrowDown") {
      nextState = {
        side: dockState.side,
        yRatio: Math.min(
          1,
          Number((dockState.yRatio + KEYBOARD_STEP_Y).toFixed(3)),
        ),
      };
    }

    if (!nextState) return;
    event.preventDefault();
    persistDockState(nextState);
    if (
      nextState.side === dockState.side &&
      nextState.yRatio === dockState.yRatio
    ) {
      syncDockedPosition(nextState, true);
    } else {
      animateNextSyncRef.current = true;
      setDockState(nextState);
    }
  };

  if (isExamActive) {
    return null;
  }

  const triggerLabel =
    language === "en"
      ? "18 Wianjana Letter Chart (click to open, drag to left or right edge)"
      : "Daftar 18 Huruf Wianjana (klik untuk buka, geser ke tepi kiri atau kanan)";

  const dialogAlignClass =
    dockState.side === "left"
      ? "md:left-5 md:right-auto md:origin-bottom-left"
      : "md:right-5 md:left-auto md:origin-bottom-right";

  return (
    <>
      {isDragging && previewSide && (
        <div
          aria-hidden="true"
          className={cn(
            "fixed top-1/2 -translate-y-1/2 z-40 h-24 w-[3px] rounded-full bg-champagne/80 pointer-events-none transition-opacity duration-150",
            previewSide === "left" ? "left-1.5" : "right-1.5",
          )}
        />
      )}

      {open && (
        <div
          onClick={closePanel}
          className="fixed inset-0 z-50 bg-black/65"
          aria-hidden="true"
        />
      )}

      {open && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="floating-wianjana-title"
          className={cn(
            "fixed z-50 inset-x-0 bottom-0 md:inset-x-auto md:bottom-5 w-full md:w-[720px] max-h-[85dvh] origin-bottom flex flex-col bg-obsidian-surface border border-line text-chalk shadow-2xl rounded-t-[14px] md:rounded-[12px] overflow-hidden pb-[env(safe-area-inset-bottom)] md:pb-0",
            dialogAlignClass,
          )}
        >
          <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-line bg-obsidian text-chalk flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h2
                id="floating-wianjana-title"
                className="font-display font-semibold text-xl sm:text-2xl text-chalk leading-tight"
              >
                {content.ui.floatingWianjana.panelTitle}
              </h2>
              <p className="text-xs text-graphite">
                {content.ui.floatingWianjana.panelSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={closePanel}
              aria-label={content.ui.floatingWianjana.closeLabel}
              className="inline-flex items-center justify-center w-11 h-11 shrink-0 border border-line rounded-[8px] text-chalk hover:bg-chalk hover:text-obsidian transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-champagne focus-visible:outline-offset-2"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="p-4 sm:p-5 overflow-y-auto bg-obsidian-surface">
            <div className="grid grid-cols-3 md:grid-cols-6 border-t border-l border-line">
              {WIANJANA_DATA.map((item) => (
                <div
                  key={item.id}
                  className="border-r border-b border-line p-2.5 sm:p-3 bg-obsidian-well hover:bg-obsidian-elevated transition-colors flex flex-col items-center text-center gap-1"
                >
                  <span className="font-mono text-[10px] text-graphite self-start">
                    {item.order.toString().padStart(2, "0")}
                  </span>
                  <span
                    className="font-balinese text-3xl sm:text-4xl text-champagne leading-tight my-1"
                    lang="ban"
                  >
                    {item.glyph}
                  </span>
                  <span className="font-mono text-xs font-semibold text-chalk">
                    {item.latin}
                  </span>
                  <span className="text-[10px] text-graphite leading-snug line-clamp-2">
                    {language === "en" ? item.analogyEn : item.analogyId}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        tabIndex={open ? -1 : 0}
        aria-hidden={open || undefined}
        aria-label={triggerLabel}
        title={triggerLabel}
        style={{
          background: "linear-gradient(180deg, #DEC08A 0%, #C79E5E 100%)",
        }}
        className={cn(
          "fixed top-0 left-0 z-30 h-11 w-11 lg:w-auto px-0 lg:px-3.5 rounded-[12px] border border-[#8A6338] overflow-hidden flex items-center justify-center gap-0 lg:gap-2.5 select-none touch-none transition-[opacity,filter] duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne",
          theme === "light"
            ? "shadow-[0_3px_10px_rgba(22,20,18,0.12)]"
            : "shadow-[0_6px_16px_rgba(0,0,0,0.32)]",
          open || !positioned
            ? "opacity-0 invisible pointer-events-none"
            : "opacity-100 visible hover:brightness-105 active:brightness-95",
          isDragging ? "cursor-grabbing will-change-transform" : "cursor-grab",
        )}
      >
        <span
          aria-hidden="true"
          className="lg:hidden absolute inset-[3px] rounded-[9px] border border-[#6E4E2B]/30 pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="hidden lg:block absolute inset-x-2 top-2.5 h-px bg-[#6E4E2B]/30 pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="hidden lg:block absolute inset-x-2 bottom-2.5 h-px bg-[#6E4E2B]/30 pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="hidden lg:flex relative z-10 w-5 h-5 rounded-full bg-ink-deep/90 ring-1 ring-[#6E4E2B] items-center justify-center shrink-0"
        >
          <span className="flex flex-col gap-[1px]">
            <span className="w-2.5 h-[2px] bg-[#B85A3A]" />
            <span className="w-2.5 h-[2px] bg-[#F5F2EB]" />
            <span className="w-2.5 h-[2px] bg-[#161412]" />
          </span>
        </span>

        <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
          <span
            className="font-balinese text-xl lg:text-lg text-ink-deep leading-none"
            lang="ban"
          >
            ᬳ
          </span>
          <span className="hidden lg:inline font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-deep">
            {content.ui.floatingWianjana.buttonLabel}
          </span>
        </span>
      </button>
    </>
  );
}
