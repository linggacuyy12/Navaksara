import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "framer-motion";
import { BrowserRouter } from "react-router-dom";
import { LanguageProvider } from "@/context/LanguageContext";
import { LearningProvider } from "@/context/LearningContext";
import { ThemeProvider } from "@/context/ThemeContext";
import "./index.css";
import App from "./App.jsx";

// Recover cleanly if a user's browser has cached an older index.html referencing removed hashed chunks
window.addEventListener("vite:preloadError", () => {
  const reloadKey = "navaksara_preload_reload";
  try {
    if (!window.sessionStorage.getItem(reloadKey)) {
      window.sessionStorage.setItem(reloadKey, "1");
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ThemeProvider>
          <LanguageProvider>
            <LearningProvider>
              <App />
            </LearningProvider>
          </LanguageProvider>
        </ThemeProvider>
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
);
