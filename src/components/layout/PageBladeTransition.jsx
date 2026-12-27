import { motion, useReducedMotion } from "framer-motion";
import { useLocation } from "react-router-dom";
const EASE_OUT = [
	.22,
	1,
	.36,
	1
];
/**
* Lightweight GPU-composited transition between learning blades and lab pages.
* Uses only transform and opacity (zero blur/layout thrash) for smooth playback on older phones.
*/
export function PageBladeTransition({ routeKey, children }) {
	const location = useLocation();
	const reduceMotion = Boolean(useReducedMotion());
	const dir = location.state?.transitionDir ?? 1;
	return <>
      {!reduceMotion && <motion.div key={`sweep-${routeKey}`} aria-hidden="true" initial={{
		scaleX: 0,
		opacity: .9
	}} animate={{
		scaleX: 1,
		opacity: [
			.9,
			.9,
			0
		]
	}} transition={{
		duration: .42,
		ease: EASE_OUT
	}} className={`fixed top-[var(--nv-nav-h)] inset-x-0 h-[2px] z-30 pointer-events-none bg-champagne ${dir >= 0 ? "origin-left" : "origin-right"}`} />}

      <motion.div key={routeKey} initial={{
		opacity: 0,
		x: reduceMotion ? 0 : dir * 22
	}} animate={{
		opacity: 1,
		x: 0
	}} transition={{
		duration: reduceMotion ? .16 : .34,
		ease: EASE_OUT
	}}>
        {children}
      </motion.div>
    </>;
}
