import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { gsap, prefersReducedMotion } from "@/lib/gsapMotion";

export function PageBladeTransition({ routeKey, children }) {
  const location = useLocation();
  const dir = location.state?.transitionDir ?? 1;
  const contentRef = useRef(null);
  const sweepRef = useRef(null);

  useLayoutEffect(() => {
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      if (reduced) {
        if (contentRef.current) {
          gsap.fromTo(
            contentRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.16, ease: "power1.out", clearProps: "opacity" },
          );
        }
        return;
      }

      if (sweepRef.current) {
        gsap
          .timeline()
          .fromTo(
            sweepRef.current,
            { scaleX: 0, opacity: 0.9 },
            { scaleX: 0.85, opacity: 0.9, duration: 0.3, ease: "power2.out" },
          )
          .to(sweepRef.current, {
            scaleX: 1,
            opacity: 0,
            duration: 0.18,
            ease: "power2.in",
          });
      }

      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current,
          { opacity: 0, x: dir * 20 },
          {
            opacity: 1,
            x: 0,
            duration: 0.32,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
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
      <div ref={contentRef} className="flex-1 flex flex-col">
        {children}
      </div>
    </>
  );
}
