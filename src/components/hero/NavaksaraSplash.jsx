import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsapMotion";
import { rememberSplash, shouldShowSplash } from "@/lib/homeIntro";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";

export function NavaksaraSplash({ onOpenHero }) {
	const [visible, setVisible] = useState(shouldShowSplash);
	const overlayRef = useRef(null);
	const wordRef = useRef(null);
	const openedRef = useRef(false);
	const skipRef = useRef(() => {});
	const { language } = useLanguage();
	const { theme } = useTheme();

	useEffect(() => {
		if (!visible) return undefined;

		const overlay = overlayRef.current;
		const word = wordRef.current;
		const letters = word?.querySelectorAll("[data-splash-letter]");
		const subtitle = overlay?.querySelector("[data-splash-subtitle]");
		const dot = overlay?.querySelector("[data-splash-dot]");
		if (!overlay || !word || !letters || !subtitle || !dot) return undefined;

		const root = document.documentElement;
		const inkColor = theme === "light" ? "#111113" : "#FFFFFF";
		const goldColor = theme === "light" ? "#9A6B1F" : "#F0CE86";
		let handedOff = false;
		let timeline;

		const openHeroOnce = () => {
			if (openedRef.current) return;
			openedRef.current = true;
			onOpenHero();
		};

		const finish = () => {
			root.removeAttribute("data-splash");
			setVisible(false);
		};

		const handoff = () => {
			if (handedOff) return;
			handedOff = true;
			rememberSplash();
			openHeroOnce();

			const navWordmark = document.querySelector("[data-nav-wordmark]");
			if (!navWordmark) {
				gsap.to(overlay, { autoAlpha: 0, duration: 0.3, onComplete: finish });
				return;
			}

			const from = word.getBoundingClientRect();
			const to = navWordmark.getBoundingClientRect();
			const moveTimeline = gsap.timeline({ onComplete: finish });
			moveTimeline.to(overlay.querySelector("[data-splash-backdrop]"), {
				autoAlpha: 0,
				duration: 0.65,
				ease: "power2.inOut"
			}, 0);
			moveTimeline.to(word, {
				x: to.left - from.left,
				y: to.top - from.top,
				scale: Math.min(1, to.height / from.height),
				transformOrigin: "top left",
				duration: 0.72,
				ease: "power3.inOut"
			}, 0);
		};

		const skip = () => {
			if (handedOff) return;
			handedOff = true;
			timeline?.kill();
			rememberSplash();
			openHeroOnce();
			gsap.to(overlay, { autoAlpha: 0, duration: 0.22, onComplete: finish });
		};
		skipRef.current = skip;

		root.setAttribute("data-splash", "on");
		gsap.set(letters, { autoAlpha: 0, yPercent: 55, color: goldColor });
		gsap.set(dot, { autoAlpha: 0, y: 6 });
		gsap.set(subtitle, { autoAlpha: 0, y: 6 });

		timeline = gsap.timeline({ delay: 0.12 });
		timeline.to(letters, {
			autoAlpha: 1,
			yPercent: 0,
			color: inkColor,
			duration: 0.56,
			stagger: 0.065,
			ease: "power3.out"
		});
		timeline.to(dot, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power3.out" }, "-=0.34");
		timeline.to(subtitle, { autoAlpha: 1, y: 0, duration: 0.55, ease: "power2.out" }, "-=0.2");
		timeline.call(handoff, null, "+=0.38");

		window.addEventListener("keydown", skip, { once: true });
		return () => {
			timeline?.kill();
			window.removeEventListener("keydown", skip);
			skipRef.current = () => {};
			root.removeAttribute("data-splash");
		};
	}, [language, onOpenHero, theme, visible]);

	if (!visible) return null;

	return (
		<div
			ref={overlayRef}
			className="nv-splash fixed inset-0 z-[100] grid cursor-pointer place-items-center"
			onPointerDown={() => skipRef.current()}
		>
			<div data-splash-backdrop className="absolute inset-0 bg-obsidian" />
			<div className="nv-splash-aura pointer-events-none absolute size-[64vmin] rounded-full" />
			<div className="relative flex flex-col items-center">
				<div ref={wordRef} className="nv-splash-word relative flex items-baseline font-display leading-none text-chalk">
					<span className="inline-flex">
						{"Navaksara".split("").map((letter, index) => (
							<span data-splash-letter key={`${letter}-${index}`} className="inline-block">{letter}</span>
						))}
					</span>
					<span data-splash-dot className="inline-block text-champagne">.</span>
				</div>
				<p data-splash-subtitle className="absolute top-[calc(100%+1.25rem)] w-[86vw] max-w-[28rem] text-center font-mono text-[10px] uppercase tracking-[0.26em] text-graphite sm:text-[11px]">
					<span className="mr-2.5 font-balinese normal-case tracking-normal text-champagne">ᬦᬯᬓ᭄ᬱᬭ</span>
					· {language === "en" ? "Learn Balinese Script" : "Belajar Aksara Bali"}
				</p>
			</div>
			<p className="absolute bottom-8 font-mono text-[10px] uppercase tracking-[0.12em] text-graphite/75">
				{language === "en" ? "Tap or press any key to skip" : "Ketuk atau tekan tombol untuk melewati"}
			</p>
		</div>
	);
}
