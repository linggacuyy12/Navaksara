import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
let pluginRegistered = false;
export function ensureGsapPlugins() {
	if (!pluginRegistered && typeof window !== "undefined") {
		gsap.registerPlugin(ScrollTrigger);
		pluginRegistered = true;
	}
}
export function prefersReducedMotion() {
	if (typeof window === "undefined" || !window.matchMedia) return false;
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
/**
* Run a subtle, StrictMode-safe GSAP reveal on elements within `scope`.
* Immediately sets final state without animation when `prefers-reduced-motion` is active.
*/
export function createRevealContext(scope, selector, options) {
	if (!scope || prefersReducedMotion()) return null;
	ensureGsapPlugins();
	const { y = 14, duration = .5, stagger = .06, scrollTrigger = false } = options ?? {};
	return gsap.context(() => {
		const targets = gsap.utils.toArray(selector, scope);
		if (targets.length === 0) return;
		gsap.fromTo(targets, {
			autoAlpha: 0,
			y
		}, {
			autoAlpha: 1,
			y: 0,
			duration,
			stagger,
			ease: "power2.out",
			clearProps: "transform,opacity,visibility",
			...scrollTrigger ? { scrollTrigger: {
				trigger: scope,
				start: "top 86%",
				once: true
			} } : {}
		});
	}, scope);
}
export { gsap, ScrollTrigger };
