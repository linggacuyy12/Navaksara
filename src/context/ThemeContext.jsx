import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
const THEME_STORAGE_KEY = "navaksara_theme";
const ThemeContext = createContext(undefined);
function readStoredTheme() {
	try {
		const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
		if (saved === "dark" || saved === "light") {
			return saved;
		}
	} catch {
		// Ignore storage access errors (e.g. private browsing)
	}
	return "dark";
}
export function ThemeProvider({ children }) {
	const [theme, setThemeState] = useState(() => readStoredTheme());
	useEffect(() => {
		document.documentElement.dataset.theme = theme;
		const metaTheme = document.querySelector("meta[name=\"theme-color\"]");
		if (metaTheme) {
			metaTheme.content = theme === "light" ? "#F8F7F4" : "#0B0B0E";
		}
		try {
			window.localStorage.setItem(THEME_STORAGE_KEY, theme);
		} catch {
			// Ignore storage write errors
		}
	}, [theme]);
	const setTheme = useCallback((mode) => {
		setThemeState(mode);
	}, []);
	const toggleTheme = useCallback(() => {
		setThemeState((prev) => prev === "dark" ? "light" : "dark");
	}, []);
	const value = useMemo(() => ({
		theme,
		setTheme,
		toggleTheme
	}), [
		theme,
		setTheme,
		toggleTheme
	]);
	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
	const context = useContext(ThemeContext);
	if (!context) {
		throw new Error("useTheme must be used within a ThemeProvider");
	}
	return context;
}
