import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { gsap, prefersReducedMotion } from "@/lib/gsapMotion";

/**
 * Lightweight GPU-composited transition between learning blades and lab pages.
 * Uses GSAP transform and opacity, respecting prefers-reduced-motion.
 */
export function PageBladeTransition({ routeKey, children }) {
  const location = useLocation();
  const dir = location.state?.transitionDir ?? 1;
  const contentRef = useRef(null);
  const sweepRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (sweepRef.current) {
        gsap.fromTo(
          sweepRef.current,
          { scaleX: 0, opacity: 0.9 },
          { scaleX: 1, opacity: 0, duration: 0.42, ease: "power2.out" },
        );
      }
      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current,
          { opacity: 0, x: dir * 20 },
          { opacity: 1, x: 0, duration: 0.32, ease: "power2.out", clearProps: "transform,opacity" },
        );
      }
    });
    return () => ctx.revert();
  }, [routeKey, dir]);

  return (
    <>
      <div
        ref={sweepRef}
        aria-hidden="true"
        className={`fixed top-[var(--nv-nav-h)] inset-x-0 h-[2px] z-30 pointer-events-none bg-champagne ${
          dir >= 0 ? "origin-left" : "origin-right"
        }`}
        style={{ opacity: 0 }}
      />
      <div ref={contentRef}>{children}</div>
    </>
  );
}
