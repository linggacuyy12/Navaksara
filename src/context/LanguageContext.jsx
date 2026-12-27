import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { enContent } from "@/data/en";
import { idContent } from "@/data/id";
const LANGUAGE_STORAGE_KEY = "navaksara_lang";
const LanguageContext = createContext(undefined);
function readStoredLanguage() {
	try {
		const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
		if (saved === "id" || saved === "en") {
			return saved;
		}
	} catch {
		// Ignore storage access errors (e.g. private browsing restrictions)
	}
	return "id";
}
export function LanguageProvider({ children }) {
	const [language, setLanguageState] = useState(() => readStoredLanguage());
	useEffect(() => {
		document.documentElement.lang = language;
		try {
			window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
		} catch {
			// Ignore storage write errors
		}
	}, [language]);
	const setLanguage = useCallback((lang) => {
		setLanguageState(lang);
	}, []);
	const toggleLanguage = useCallback(() => {
		setLanguageState((prev) => prev === "id" ? "en" : "id");
	}, []);
	const content = useMemo(() => language === "en" ? enContent : idContent, [language]);
	const value = useMemo(() => ({
		language,
		setLanguage,
		toggleLanguage,
		content
	}), [
		language,
		setLanguage,
		toggleLanguage,
		content
	]);
	return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
	const context = useContext(LanguageContext);
	if (!context) {
		throw new Error("useLanguage must be used within a LanguageProvider");
	}
	return context;
}
