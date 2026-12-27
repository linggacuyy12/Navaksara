import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import Home from "./pages/Home/App";

const ChapterPage = lazy(() =>
  import("./pages/Lessons/ChapterPage").then((m) => ({ default: m.ChapterPage })),
);
const LabAksaraPage = lazy(() =>
  import("./pages/Lessons/LabAksaraPage").then((m) => ({ default: m.LabAksaraPage })),
);
const FinalQuizPage = lazy(() =>
  import("./pages/Quiz/FinalQuizPage").then((m) => ({ default: m.FinalQuizPage })),
);

export default function App() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-obsidian" />}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/bab/:slug" element={<ChapterPage />} />
          <Route path="/lab" element={<LabAksaraPage />} />
          <Route path="/ujian" element={<FinalQuizPage />} />

          {/* Legacy route redirects */}
          <Route path="/chapter/1" element={<Navigate to="/#sejarah" replace />} />
          <Route path="/chapter/2" element={<Navigate to="/bab/wianjana" replace />} />
          <Route path="/chapter/3" element={<Navigate to="/bab/pengangge-suara" replace />} />
          <Route path="/chapter/4" element={<Navigate to="/bab/pengangge-tengenan" replace />} />
          <Route path="/chapter/5" element={<Navigate to="/ujian" replace />} />
          <Route path="/final-quiz" element={<Navigate to="/ujian" replace />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
