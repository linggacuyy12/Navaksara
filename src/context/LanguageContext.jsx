import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { idContent } from "@/data/id";

const LANGUAGE_STORAGE_KEY = "navaksara_lang";

let cachedEnContent = null;
let enLoadPromise = null;

function loadEnglishContent() {
  if (cachedEnContent) return Promise.resolve(cachedEnContent);
  if (!enLoadPromise) {
    enLoadPromise = import("@/data/en")
      .then((mod) => {
        cachedEnContent = mod.enContent;
        return mod.enContent;
      })
      .catch((error) => {
        enLoadPromise = null;
        throw error;
      });
  }
  return enLoadPromise;
}

// eslint-disable-next-line react-refresh/only-export-components
export function prefetchEnglishContent() {
  if (cachedEnContent) return;
  loadEnglishContent().catch(() => {
    // Retry on explicit language toggle if prefetch fails.
  });
}

const LanguageContext = createContext(undefined);

function readStoredLanguage() {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === "id" || saved === "en") {
      return saved;
    }
  } catch {
    // Ignore storage access errors.
  }
  return "id";
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => readStoredLanguage());
  const [enContentState, setEnContentState] = useState(() => cachedEnContent);

  useEffect(() => {
    if (language !== "en" || enContentState) return;
    let cancelled = false;
    loadEnglishContent()
      .then((loaded) => {
        if (!cancelled) {
          setEnContentState(loaded);
        }
      })
      .catch(() => {
        // Keep Indonesian content visible if the English chunk fails to load.
      });
    return () => {
      cancelled = true;
    };
  }, [language, enContentState]);

  const activeLang = language === "en" && enContentState ? "en" : "id";

  useEffect(() => {
    document.documentElement.lang = activeLang;
  }, [activeLang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage write errors.
    }
  }, [language]);

  const setLanguage = useCallback((lang) => {
    if (lang === "en" && !cachedEnContent) {
      loadEnglishContent()
        .then((loaded) => {
          setEnContentState(loaded);
        })
        .catch(() => {});
    }
    setLanguageState(lang);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => {
      const next = prev === "id" ? "en" : "id";
      if (next === "en" && !cachedEnContent) {
        loadEnglishContent()
          .then((loaded) => {
            setEnContentState(loaded);
          })
          .catch(() => {});
      }
      return next;
    });
  }, []);

  const content = useMemo(
    () => (language === "en" && enContentState ? enContentState : idContent),
    [language, enContentState],
  );

  const value = useMemo(
    () => ({
      language: activeLang,
      requestedLanguage: language,
      setLanguage,
      toggleLanguage,
      content,
    }),
    [activeLang, language, setLanguage, toggleLanguage, content],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
