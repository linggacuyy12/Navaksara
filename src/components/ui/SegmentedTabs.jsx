import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsapMotion";
import {
  computeDragThumb,
  computeRelativeSegmentRect,
} from "@/lib/segmentedSlider";
import { cn } from "@/lib/utils";

const DRAG_THRESHOLD_PX = 5;
const SCROLL_ABORT_PX = 10;
const HOLD_MOVE_TOLERANCE_PX = 6;
const ACTIVE_HOLD_MS = 140;
const INACTIVE_HOLD_MS = 180;
const CLICK_SUPPRESS_MS = 400;
const PRESS_SCALE = 0.97;
const DRAG_SCALE = 1.02;

function tryVibrate(durationMs) {
  try {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.vibrate === "function"
    ) {
      navigator.vibrate(durationMs);
    }
  } catch {
    // Ignore platforms that block haptics.
  }
}

export function SegmentedTabs({
  items,
  value,
  onChange,
  onItemHover,
  ariaLabel,
  role = "radiogroup",
  className,
  thumbClassName,
  itemClassName,
  activeItemClassName,
  inactiveItemClassName,
  maxOvershoot = 3,
}) {
  const trackRef = useRef(null);
  const thumbRef = useRef(null);
  const buttonRefs = useRef([]);
  const rectsRef = useRef([]);
  const initializedRef = useRef(false);
  const prevValueRef = useRef(value);
  const suppressClickRef = useRef(false);
  const clickResetTimerRef = useRef(null);
  const orientationRafRef = useRef(null);
  const windowCleanupRef = useRef(null);

  const dragRef = useRef({
    active: false,
    dragging: false,
    pointerId: -1,
    pointerType: "mouse",
    startClientX: 0,
    startClientY: 0,
    lastClientX: 0,
    startedOnActive: false,
    pressedIndex: -1,
    grabCenterOffset: 0,
    targetIndex: -1,
    abortedByScroll: false,
    holdTimer: null,
    trackOriginLeft: 0,
    trackScaleX: 1,
  });

  const [isGrabbing, setIsGrabbing] = useState(false);
  const [dragPreviewIndex, setDragPreviewIndex] = useState(null);

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.value === value),
  );

  const itemsRef = useRef(items);
  const activeIndexRef = useRef(activeIndex);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const onItemHoverRef = useRef(onItemHover);

  useEffect(() => {
    itemsRef.current = items;
    activeIndexRef.current = activeIndex;
    valueRef.current = value;
    onChangeRef.current = onChange;
    onItemHoverRef.current = onItemHover;
  }, [items, activeIndex, value, onChange, onItemHover]);

  const clearHoldTimer = useCallback(() => {
    if (dragRef.current.holdTimer !== null) {
      clearTimeout(dragRef.current.holdTimer);
      dragRef.current.holdTimer = null;
    }
  }, []);

  const measureSegments = useCallback(() => {
    const track = trackRef.current;
    if (!track) return [];
    const trackRect = track.getBoundingClientRect();
    const trackStyle = getComputedStyle(track);
    const borderLeft = parseFloat(trackStyle.borderLeftWidth) || track.clientLeft;
    const borderTop = parseFloat(trackStyle.borderTopWidth) || track.clientTop;
    const scaleX = track.offsetWidth > 0 ? trackRect.width / track.offsetWidth : 1;
    const scaleY =
      track.offsetHeight > 0 ? trackRect.height / track.offsetHeight : 1;

    const measured = itemsRef.current.map((_, index) => {
      const btn = buttonRefs.current[index];
      if (!btn) return { left: 0, top: 0, width: 0, height: 0 };
      const r = btn.getBoundingClientRect();
      return computeRelativeSegmentRect(r, trackRect, {
        borderLeft,
        borderTop,
        scaleX,
        scaleY,
      });
    });

    rectsRef.current = measured;
    return measured;
  }, []);

  const moveThumbTo = useCallback((rect, { immediate = false } = {}) => {
    const thumb = thumbRef.current;
    if (!thumb || !rect || rect.width <= 0) return;

    const reduced = prefersReducedMotion();
    if (immediate) {
      gsap.killTweensOf(thumb);
      gsap.set(thumb, {
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
        scaleX: 1,
        scaleY: 1,
        opacity: 1,
      });
      return;
    }

    gsap.to(thumb, {
      x: rect.left,
      y: rect.top,
      width: rect.width,
      height: rect.height,
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
      duration: reduced ? 0.08 : 0.34,
      ease: reduced ? "power1.out" : "back.out(1.18)",
      overwrite: "auto",
    });
  }, []);

  useLayoutEffect(() => {
    const measured = measureSegments();
    const rect = measured[activeIndex];
    if (!rect) return;

    const shouldSnap = !initializedRef.current;
    moveThumbTo(rect, { immediate: shouldSnap });
    initializedRef.current = true;
    prevValueRef.current = value;
  }, [activeIndex, value, items.length, measureSegments, moveThumbTo]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const resync = () => {
      if (dragRef.current.dragging) return;
      const measured = measureSegments();
      const rect = measured[activeIndexRef.current];
      if (rect) moveThumbTo(rect, { immediate: true });
    };

    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resync) : null;
    ro?.observe(track);
    for (const btn of buttonRefs.current) {
      if (btn) ro?.observe(btn);
    }

    window.addEventListener("resize", resync);
    const onOrientation = () => {
      if (orientationRafRef.current !== null) {
        cancelAnimationFrame(orientationRafRef.current);
      }
      orientationRafRef.current = requestAnimationFrame(() => {
        orientationRafRef.current = null;
        resync();
      });
    };
    window.addEventListener("orientationchange", onOrientation);

    let disposed = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (!disposed) resync();
        })
        .catch(() => {});
    }

    return () => {
      disposed = true;
      ro?.disconnect();
      window.removeEventListener("resize", resync);
      window.removeEventListener("orientationchange", onOrientation);
      if (orientationRafRef.current !== null) {
        cancelAnimationFrame(orientationRafRef.current);
        orientationRafRef.current = null;
      }
    };
  }, [items.length, measureSegments, moveThumbTo]);

  useEffect(() => {
    return () => {
      clearHoldTimer();
      windowCleanupRef.current?.();
      windowCleanupRef.current = null;
      if (clickResetTimerRef.current !== null) {
        clearTimeout(clickResetTimerRef.current);
        clickResetTimerRef.current = null;
      }
    };
  }, [clearHoldTimer]);

  const applyDragGeometry = useCallback(
    (clientX) => {
      const state = dragRef.current;
      const segments = rectsRef.current;
      const thumb = thumbRef.current;
      if (!thumb || segments.length === 0) return;

      const localX = (clientX - state.trackOriginLeft) / state.trackScaleX;
      const desiredCenter = localX - state.grabCenterOffset;
      const metrics = computeDragThumb(segments, desiredCenter, maxOvershoot);
      const targetRect = segments[metrics.targetIndex] ?? segments[0];

      gsap.set(thumb, {
        x: metrics.left,
        y: targetRect.top,
        width: metrics.width,
        height: targetRect.height,
        opacity: 1,
      });

      if (metrics.targetIndex !== state.targetIndex) {
        state.targetIndex = metrics.targetIndex;
        setDragPreviewIndex(metrics.targetIndex);
        tryVibrate(6);
      }
    },
    [maxOvershoot],
  );

  const beginDragMode = useCallback(
    (clientX, indexForCenter) => {
      const state = dragRef.current;
      if (state.dragging || state.abortedByScroll) return;

      const segments = measureSegments();
      const track = trackRef.current;
      const thumb = thumbRef.current;
      if (!track || !thumb || segments.length === 0) return;

      const trackRect = track.getBoundingClientRect();
      const borderLeft =
        parseFloat(getComputedStyle(track).borderLeftWidth) || track.clientLeft;
      state.trackScaleX =
        track.offsetWidth > 0 ? trackRect.width / track.offsetWidth : 1;
      state.trackOriginLeft = trackRect.left + borderLeft * state.trackScaleX;

      const localX = (clientX - state.trackOriginLeft) / state.trackScaleX;
      const seg = segments[indexForCenter] ?? segments[activeIndexRef.current];
      state.grabCenterOffset = state.startedOnActive
        ? localX - (seg.left + seg.width / 2)
        : 0;
      state.dragging = true;
      state.targetIndex = activeIndexRef.current;
      try {
        if (state.pointerId !== -1) {
          track.setPointerCapture(state.pointerId);
        }
      } catch {
        // Ignore if pointer capture is unavailable on this platform.
      }
      setIsGrabbing(true);
      setDragPreviewIndex(activeIndexRef.current);
      tryVibrate(10);

      gsap.to(thumb, {
        scaleX: prefersReducedMotion() ? 1 : DRAG_SCALE,
        scaleY: prefersReducedMotion() ? 1 : DRAG_SCALE,
        duration: 0.16,
        ease: "power2.out",
        overwrite: "auto",
      });
      applyDragGeometry(clientX);
    },
    [applyDragGeometry, measureSegments],
  );

  const finishInteraction = useCallback(
    (cancelled) => {
      clearHoldTimer();
      windowCleanupRef.current?.();
      windowCleanupRef.current = null;

      const state = dragRef.current;
      const wasDragging = state.dragging;
      const targetIndex = state.targetIndex;
      const pid = state.pointerId;
      const track = trackRef.current;

      if (pid !== -1 && track) {
        try {
          if (track.hasPointerCapture?.(pid)) {
            track.releasePointerCapture(pid);
          }
        } catch {
          // Ignore if pointer capture was already released.
        }
      }

      state.active = false;
      state.dragging = false;
      state.pointerId = -1;
      state.abortedByScroll = false;

      setIsGrabbing(false);
      setDragPreviewIndex(null);

      if (wasDragging) {
        suppressClickRef.current = true;
        if (clickResetTimerRef.current !== null) {
          clearTimeout(clickResetTimerRef.current);
        }
        clickResetTimerRef.current = setTimeout(() => {
          suppressClickRef.current = false;
          clickResetTimerRef.current = null;
        }, CLICK_SUPPRESS_MS);

        const nextIndex =
          !cancelled && targetIndex >= 0 && targetIndex < itemsRef.current.length
            ? targetIndex
            : activeIndexRef.current;
        const nextItem = itemsRef.current[nextIndex];
        const nextRect = rectsRef.current[nextIndex];
        if (nextRect) {
          moveThumbTo(nextRect, { immediate: false });
        }
        if (nextItem && nextItem.value !== valueRef.current && !cancelled) {
          onChangeRef.current(nextItem.value);
        }
      } else {
        const thumb = thumbRef.current;
        if (thumb) {
          gsap.to(thumb, {
            scaleX: 1,
            scaleY: 1,
            duration: 0.18,
            ease: "power2.out",
            overwrite: "auto",
          });
        }
      }
    },
    [clearHoldTimer, moveThumbTo],
  );

  const handlePointerDown = (index) => (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const state = dragRef.current;
    clearHoldTimer();
    windowCleanupRef.current?.();

    const startedOnActive = index === activeIndexRef.current;
    state.active = true;
    state.dragging = false;
    state.pointerId = event.pointerId;
    state.pointerType = event.pointerType;
    state.startClientX = event.clientX;
    state.startClientY = event.clientY;
    state.lastClientX = event.clientX;
    state.startedOnActive = startedOnActive;
    state.pressedIndex = index;
    state.targetIndex = activeIndexRef.current;
    state.abortedByScroll = false;

    if (startedOnActive && thumbRef.current && !prefersReducedMotion()) {
      gsap.to(thumbRef.current, {
        scaleX: PRESS_SCALE,
        scaleY: PRESS_SCALE,
        duration: 0.12,
        ease: "power2.out",
        overwrite: "auto",
      });
    }

    if (event.pointerType !== "mouse") {
      state.holdTimer = setTimeout(
        () => {
          state.holdTimer = null;
          if (state.active && !state.dragging && !state.abortedByScroll) {
            beginDragMode(state.lastClientX, index);
          }
        },
        startedOnActive ? ACTIVE_HOLD_MS : INACTIVE_HOLD_MS,
      );
    }

    const onMove = (moveEvent) => {
      if (moveEvent.pointerId !== state.pointerId) return;
      const dx = moveEvent.clientX - state.startClientX;
      const dy = moveEvent.clientY - state.startClientY;
      state.lastClientX = moveEvent.clientX;

      if (!state.dragging) {
        if (Math.hypot(dx, dy) > HOLD_MOVE_TOLERANCE_PX) {
          clearHoldTimer();
        }
        if (
          moveEvent.pointerType !== "mouse" &&
          Math.abs(dy) > SCROLL_ABORT_PX &&
          Math.abs(dy) > Math.abs(dx) * 1.25
        ) {
          state.abortedByScroll = true;
          finishInteraction(true);
          return;
        }
        if (
          Math.abs(dx) >= DRAG_THRESHOLD_PX &&
          (moveEvent.pointerType === "mouse" || Math.abs(dx) >= Math.abs(dy))
        ) {
          clearHoldTimer();
          beginDragMode(moveEvent.clientX, index);
        }
        return;
      }

      if (moveEvent.cancelable) {
        moveEvent.preventDefault();
      }
      applyDragGeometry(moveEvent.clientX);
    };

    const onTouchMove = (touchEvent) => {
      if (state.dragging && touchEvent.cancelable) {
        touchEvent.preventDefault();
      }
    };

    const onUp = (upEvent) => {
      if (upEvent.pointerId !== state.pointerId) return;
      finishInteraction(false);
    };

    const onCancel = (cancelEvent) => {
      if (cancelEvent.pointerId !== state.pointerId) return;
      finishInteraction(!state.dragging);
    };

    const onBlur = () => finishInteraction(true);

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("blur", onBlur);

    windowCleanupRef.current = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("blur", onBlur);
    };
  };

  const handleKeyDown = (event) => {
    const count = items.length;
    if (count === 0) return;

    let nextIndex = -1;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (activeIndex + 1) % count;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (activeIndex - 1 + count) % count;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = count - 1;
    }

    if (nextIndex < 0) return;
    event.preventDefault();
    const nextItem = items[nextIndex];
    onChange(nextItem.value);
    buttonRefs.current[nextIndex]?.focus();
  };

  const highlightedIndex = dragPreviewIndex ?? activeIndex;

  return (
    <div
      ref={trackRef}
      role={role}
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      onPointerLeave={() => onItemHoverRef.current?.(null)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          onItemHoverRef.current?.(null);
        }
      }}
      className={cn(
        "relative select-none touch-pan-y",
        isGrabbing && "cursor-grabbing touch-none",
        className,
      )}
    >
      <span
        ref={thumbRef}
        aria-hidden="true"
        style={{ opacity: 0, width: 0, height: 0, left: 0, top: 0 }}
        className={cn(
          "pointer-events-none absolute z-0 will-change-transform",
          thumbClassName,
        )}
      />

      {items.map((item, index) => {
        const isActive = index === activeIndex;
        const isHighlighted = index === highlightedIndex;
        const itemRole = role === "tablist" ? "tab" : "radio";
        const ariaState =
          role === "tablist"
            ? { "aria-selected": isActive }
            : { "aria-checked": isActive };

        return (
          <button
            key={item.value}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role={itemRole}
            {...ariaState}
            aria-label={item.ariaLabel}
            tabIndex={isActive ? 0 : -1}
            data-highlighted={isHighlighted ? "true" : undefined}
            data-active={isActive ? "true" : undefined}
            onPointerDown={handlePointerDown(index)}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") {
                onItemHoverRef.current?.(item.value);
              }
            }}
            onFocus={() => onItemHoverRef.current?.(item.value)}
            onClick={(event) => {
              if (suppressClickRef.current) {
                event.preventDefault();
                return;
              }
              if (item.value !== value) {
                onChange(item.value);
              }
            }}
            className={cn(
              "relative z-10 inline-flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-inset",
              isGrabbing && "cursor-grabbing",
              itemClassName,
              item.buttonClassName,
              isHighlighted ? activeItemClassName : inactiveItemClassName,
            )}
          >
            {item.label}
            {item.badge}
          </button>
        );
      })}
    </div>
  );
}
