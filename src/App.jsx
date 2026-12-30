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

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
