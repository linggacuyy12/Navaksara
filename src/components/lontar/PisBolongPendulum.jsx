import { useEffect, useId, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import {
  DRAG_MAX_RADIUS,
  HOVER_MAX_RADIUS,
  HOVER_RELEASE_DISTANCE,
  PIS_BOLONG_REST_Y,
  softBoundOffset,
} from "@/lib/lontarPhysics";

export function PisBolongPendulum({
  restY = PIS_BOLONG_REST_Y,
  reduceMotion = false,
  registerCoinRefs,
  onTargetChange,
  onActiveChange,
}) {
  const { language } = useLanguage();
  const gradientId = useId();
  const maskId = useId();
  const anchorRef = useRef(null);
  const coinWrapRef = useRef(null);
  const cordBaseRef = useRef(null);
  const cordDashRef = useRef(null);
  const anchorRectRef = useRef({ left: 0, top: 0, stale: true });
  const moveRafRef = useRef(null);
  const latestPointerRef = useRef(null);

  const [isFollowing, setIsFollowing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const isActive = isFollowing || isDragging;

  useEffect(() => {
    registerCoinRefs(
      coinWrapRef.current,
      cordBaseRef.current,
      cordDashRef.current,
    );
    return () => registerCoinRefs(null, null, null);
  }, [registerCoinRefs]);

  useEffect(() => {
    onActiveChange(isActive);
  }, [isActive, onActiveChange]);

  useEffect(() => {
    if (!isActive || reduceMotion) return;

    const cancelPendingFrame = () => {
      if (moveRafRef.current !== null) {
        cancelAnimationFrame(moveRafRef.current);
        moveRafRef.current = null;
      }
      latestPointerRef.current = null;
    };

    const readAnchorOrigin = () => {
      const el = anchorRef.current;
      if (!el) return anchorRectRef.current;
      if (anchorRectRef.current.stale) {
        const rect = el.getBoundingClientRect();
        anchorRectRef.current = { left: rect.left, top: rect.top, stale: false };
      }
      return anchorRectRef.current;
    };

    const markStale = () => {
      anchorRectRef.current.stale = true;
    };

    const releaseToRest = () => {
      cancelPendingFrame();
      setIsDragging(false);
      setIsFollowing(false);
      onTargetChange(0, 0);
    };

    const flushPointer = () => {
      moveRafRef.current = null;
      const pt = latestPointerRef.current;
      if (!pt) return;

      const origin = readAnchorOrigin();
      const dx = pt.x - origin.left;
      const dy = pt.y - (origin.top + restY);
      const dist = Math.hypot(dx, dy);

      if (!isDragging && dist > HOVER_RELEASE_DISTANCE) {
        releaseToRest();
        return;
      }

      const bounded = softBoundOffset(
        dx,
        dy,
        isDragging ? DRAG_MAX_RADIUS : HOVER_MAX_RADIUS,
      );
      onTargetChange(bounded.x, bounded.y);
    };

    const handlePointerMove = (event) => {
      latestPointerRef.current = { x: event.clientX, y: event.clientY };
      if (moveRafRef.current === null) {
        moveRafRef.current = requestAnimationFrame(flushPointer);
      }
    };

    const handlePointerUp = () => {
      if (isDragging) releaseToRest();
    };

    const handleWindowLeave = () => {
      if (!isDragging) releaseToRest();
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("scroll", markStale, { passive: true });
    window.addEventListener("resize", markStale);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    window.addEventListener("blur", releaseToRest);
    document.addEventListener("mouseleave", handleWindowLeave);

    return () => {
      cancelPendingFrame();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", markStale);
      window.removeEventListener("resize", markStale);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      window.removeEventListener("blur", releaseToRest);
      document.removeEventListener("mouseleave", handleWindowLeave);
    };
  }, [isActive, isDragging, onTargetChange, reduceMotion, restY]);

  const measureAndTarget = (clientX, clientY, maxRadius) => {
    const el = anchorRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    anchorRectRef.current = { left: rect.left, top: rect.top, stale: false };
    const bounded = softBoundOffset(
      clientX - rect.left,
      clientY - (rect.top + restY),
      maxRadius,
    );
    onTargetChange(bounded.x, bounded.y);
  };

  const handleCoinPointerEnter = (event) => {
    if (reduceMotion || event.pointerType !== "mouse") return;
    setIsFollowing(true);
    measureAndTarget(event.clientX, event.clientY, HOVER_MAX_RADIUS);
  };

  const handleCoinPointerDown = (event) => {
    if (reduceMotion || (event.pointerType === "mouse" && event.button !== 0)) {
      return;
    }
    event.preventDefault();
    setIsDragging(true);
    setIsFollowing(true);
    measureAndTarget(event.clientX, event.clientY, DRAG_MAX_RADIUS);
  };

  const tooltipLabel =
    language === "id"
      ? "Pis Bolong · geser atau sentuh pelan"
      : "Pis Bolong · drag or hover gently";

  return (
    <div
      ref={anchorRef}
      className="absolute bottom-20 left-1/2 z-20 w-0 h-0 select-none"
    >
      <svg
        aria-hidden="true"
        width="1"
        height="1"
        className="overflow-visible pointer-events-none absolute top-0 left-0"
      >
        <path
          ref={cordBaseRef}
          d={`M 0 -2 C 0 18, 0 38, 0 ${restY - 6}`}
          fill="none"
          stroke="#5E462C"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          ref={cordDashRef}
          d={`M 0 -2 C 0 18, 0 38, 0 ${restY - 6}`}
          fill="none"
          stroke="#DEC08A"
          strokeWidth="1.3"
          strokeDasharray="3 4"
          strokeLinecap="round"
        />
      </svg>

      <div
        ref={coinWrapRef}
        style={{
          top: restY,
          left: 0,
          marginLeft: -27,
          marginTop: -27,
        }}
        className="absolute w-[54px] h-[54px] will-change-transform"
      >
        <button
          type="button"
          aria-label={tooltipLabel}
          title={tooltipLabel}
          onPointerEnter={handleCoinPointerEnter}
          onPointerDown={handleCoinPointerDown}
          style={{
            transformOrigin: "50% 15%",
            transform: isActive && !reduceMotion ? "scale(1.04)" : "scale(1)",
            transition: "transform 0.25s ease-out",
          }}
          className="group relative flex items-center justify-center p-2 -m-2 rounded-full touch-none cursor-grab active:cursor-grabbing focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
        >
          <svg
            width="54"
            height="54"
            viewBox="0 0 54 54"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="md:drop-shadow-[0_6px_10px_rgba(22,20,18,0.25)] transition-[filter] duration-200 md:group-hover:drop-shadow-[0_8px_14px_rgba(22,20,18,0.32)]"
          >
            <defs>
              <radialGradient id={gradientId} cx="38%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#E6CA94" />
                <stop offset="55%" stopColor="#B88E45" />
                <stop offset="100%" stopColor="#85602B" />
              </radialGradient>
              <mask id={maskId}>
                <rect width="54" height="54" fill="white" />
                <rect x="21" y="21" width="12" height="12" fill="black" />
              </mask>
            </defs>

            <g mask={`url(#${maskId})`}>
              <circle
                cx="27"
                cy="27"
                r="23"
                fill={`url(#${gradientId})`}
                stroke="#6E4E25"
                strokeWidth="2"
              />
              <circle
                cx="27"
                cy="27"
                r="18"
                stroke="#F0D8A8"
                strokeOpacity="0.65"
                strokeWidth="1.2"
              />
              <path
                d="M27 11.5V14.5M27 39.5V42.5M11.5 27H14.5M39.5 27H42.5"
                stroke="#6E4E25"
                strokeOpacity="0.65"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </g>
            <rect
              x="21"
              y="21"
              width="12"
              height="12"
              fill="none"
              stroke="#6E4E25"
              strokeWidth="1.6"
            />
            <circle cx="27" cy="21" r="2.2" fill="#E6C27A" />
          </svg>
        </button>
      </div>
    </div>
  );
}
