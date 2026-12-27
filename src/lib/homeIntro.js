import { prefersReducedMotion } from "@/lib/gsapMotion";

const SPLASH_STORAGE_KEY = "navaksara_intro_v1";

export function shouldShowSplash() {
	if (typeof window === "undefined" || prefersReducedMotion()) return false;
	try {
		return window.sessionStorage.getItem(SPLASH_STORAGE_KEY) !== "1";
	} catch {
		return true;
	}
}

export function rememberSplash() {
	try {
		window.sessionStorage.setItem(SPLASH_STORAGE_KEY, "1");
	} catch {
		// The intro can still run when browser storage is unavailable.
	}
}
