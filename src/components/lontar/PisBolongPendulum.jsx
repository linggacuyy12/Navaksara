import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsapMotion";

/**
 * Traditional Balinese Pis Bolong coin suspended beneath Blade 04.
 * Uses a gentle GSAP sway when motion is allowed.
 */
export function PisBolongPendulum() {
  const coinRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || !coinRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(coinRef.current, {
        rotation: 2.5,
        duration: 2.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        transformOrigin: "50% -28px",
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <div
      aria-hidden="true"
      className="relative z-10 flex flex-col items-center pointer-events-none select-none mt-2"
    >
      {/* Hanging cord */}
      <div className="w-0.5 h-10 bg-gradient-to-b from-[#A88138] to-[#5E462C]" />

      {/* Pis Bolong coin */}
      <div
        ref={coinRef}
        className="w-14 h-14 rounded-full border-2 border-[#A88138] flex items-center justify-center shadow-[0_10px_24px_rgba(0,0,0,0.55)]"
        style={{
          background:
            "radial-gradient(circle at 32% 28%, #E6C27A 0%, #B88A44 58%, #6E4E2B 100%)",
        }}
      >
        {/* Square center hole (Kepeng / Pis Bolong) */}
        <div className="w-3.5 h-3.5 bg-obsidian border border-[#6E4E2B] rotate-45" />
      </div>
    </div>
  );
}
