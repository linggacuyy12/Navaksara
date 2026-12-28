import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Lock, RotateCcw, ShieldCheck } from "lucide-react";
import { QuizSummary } from "@/components/quiz/QuizSummary";
import { SimpleQuiz } from "@/components/quiz/SimpleQuiz";
import { PatraDivider } from "@/components/ui/PatraDivider";
import { useLanguage } from "@/context/LanguageContext";
import { useLearning } from "@/context/LearningContext";
import {
  clearQuizDraft,
  createInitialAttemptState,
  fetchQuizReview,
  loadQuizDraft,
  shuffleQuestions,
} from "@/lib/quiz";

const DIAGNOSTIC_ORDER = ["wianjana", "suara", "tengenan"];
const EXAM_DRAFT_KEY = "exam";

export function FinalQuizPage() {
  const { language, content } = useLanguage();
  const {
    isExamActive,
    setExamActive,
    markChapterCompleted,
    saveQuizScore,
    quizScores,
  } = useLearning();
  const { finalQuiz, ui } = content;
  const { examUi } = ui;

  const savedExam = quizScores[4];

  const [initialBoot] = useState(() => {
    const loadedDraft = loadQuizDraft(EXAM_DRAFT_KEY, finalQuiz.questions);
    const resumeLocked = Boolean(isExamActive && loadedDraft);
    return {
      draft: loadedDraft,
      phase: resumeLocked
        ? "running"
        : savedExam?.records?.length && !loadedDraft
          ? "summary"
          : "intro",
      sessionDraft: resumeLocked ? loadedDraft : null,
    };
  });

  const [examDraft, setExamDraft] = useState(initialBoot.draft);
  const [phase, setPhase] = useState(initialBoot.phase);
  const [attemptKey, setAttemptKey] = useState(0);
  const [sessionDraft, setSessionDraft] = useState(initialBoot.sessionDraft);
  const [showLockNotice, setShowLockNotice] = useState(false);
  const [examRecords, setExamRecords] = useState(
    () => savedExam?.records ?? [],
  );
  const [reviewMap, setReviewMap] = useState({});
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState(false);
  const [reviewRetryKey, setReviewRetryKey] = useState(0);
  const bypassingGuardRef = useRef(false);

  const releaseExamGuard = () => {
    if (window.history.state?.navaksaraExamGuard) {
      bypassingGuardRef.current = true;
      window.addEventListener(
        "popstate",
        (event) => {
          bypassingGuardRef.current = false;
          event.stopImmediatePropagation();
        },
        { capture: true, once: true },
      );
      window.history.back();
    }
  };

  useEffect(() => {
    if (phase !== "running") return;
    bypassingGuardRef.current = false;

    if (!window.history.state?.navaksaraExamGuard) {
      window.history.pushState(
        { ...window.history.state, navaksaraExamGuard: true },
        "",
        window.location.pathname + window.location.search,
      );
    }

    const handlePopState = (event) => {
      if (bypassingGuardRef.current) {
        bypassingGuardRef.current = false;
        event.stopImmediatePropagation();
        return;
      }
      event.stopImmediatePropagation();
      window.history.pushState(
        { ...window.history.state, navaksaraExamGuard: true },
        "",
        "/ujian",
      );
      setShowLockNotice(true);
    };

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("popstate", handlePopState, true);
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("popstate", handlePopState, true);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== "summary") return;
    const missedIds = examRecords
      .filter((r) => !r.isCorrect)
      .map((r) => r.questionId);
    if (missedIds.length === 0) return;

    let cancelled = false;
    let finished = false;
    const id = window.requestAnimationFrame(() => {
      if (!cancelled && !finished) setReviewLoading(true);
    });
    const load = async () => {
      try {
        setReviewError(false);
        const res = await fetchQuizReview({ questionIds: missedIds, language });
        if (!cancelled) setReviewMap(res.items ?? {});
      } catch {
        if (!cancelled) setReviewError(true);
      } finally {
        finished = true;
        if (!cancelled) setReviewLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(id);
    };
  }, [phase, examRecords, language, reviewRetryKey]);

  const handleStartExam = () => {
    clearQuizDraft(EXAM_DRAFT_KEY);
    const shuffled = shuffleQuestions(finalQuiz.questions);
    setExamDraft(null);
    setExamRecords([]);
    setReviewMap({});
    setShowLockNotice(false);
    setSessionDraft({
      questionIds: shuffled.map((q) => q.id),
      currentIndex: 0,
      selectedOption: null,
      readingInput: "",
      attemptState: createInitialAttemptState(),
      records: [],
    });
    setAttemptKey((prev) => prev + 1);
    setExamActive(true);
    setPhase("running");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResumeExam = () => {
    const freshDraft =
      loadQuizDraft(EXAM_DRAFT_KEY, finalQuiz.questions) ?? examDraft;
    if (!freshDraft) {
      handleStartExam();
      return;
    }
    setShowLockNotice(false);
    setSessionDraft(freshDraft);
    setAttemptKey((prev) => prev + 1);
    setExamActive(true);
    setPhase("running");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleViewLastResult = () => {
    if (!savedExam?.records?.length) return;
    setExamRecords(savedExam.records);
    setPhase("summary");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCompleteExam = (records) => {
    clearQuizDraft(EXAM_DRAFT_KEY);
    const correctCount = records.filter((r) => r.isCorrect).length;
    markChapterCompleted(4);
    saveQuizScore(4, correctCount, finalQuiz.questions.length, records);
    setExamDraft(null);
    setShowLockNotice(false);
    setExamActive(false);
    releaseExamGuard();
    setExamRecords(records);
    setPhase("summary");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleExitExam = () => {
    setExamDraft(loadQuizDraft(EXAM_DRAFT_KEY, finalQuiz.questions));
    setShowLockNotice(false);
    setExamActive(false);
    releaseExamGuard();
    setPhase("intro");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex-1 -mt-[var(--nv-nav-h)] pt-[calc(var(--nv-nav-h)+1.5rem)] sm:pt-[calc(var(--nv-nav-h)+2.5rem)] [@media(orientation:landscape)_and_(max-height:520px)]:pt-[calc(var(--nv-nav-h)+1.25rem)] pb-28 sm:pb-20 text-chalk nv-page-canvas relative">
      <div
        aria-hidden="true"
        className="nv-arch-grid-dark pointer-events-none absolute inset-0 max-w-6xl mx-auto"
      />
      <div className="relative max-w-6xl mx-auto nv-safe-x space-y-8">
        {phase !== "summary" && (
          <header className="pb-8 border-b border-line">
            {phase === "intro" && (
              <>
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
                  {ui.chapterUi.chapterIndicator} 04
                </span>
                <p
                  className="mt-3 font-balinese text-2xl sm:text-3xl text-champagne"
                  lang="ban"
                >
                  ᬧᬭᬶᬓ᭄ᬱᬮᭀᬦ᭄ᬢᬃ
                </p>
                <h1 className="mt-2 font-display font-semibold text-[1.85rem] sm:text-5xl lg:text-6xl text-chalk tracking-[-0.018em] leading-[1.06]">
                  {finalQuiz.title}
                </h1>
                <p className="mt-3 text-base sm:text-lg text-graphite max-w-3xl leading-relaxed">
                  {finalQuiz.subtitle}
                </p>
              </>
            )}

            {phase === "running" && (
              <div className="space-y-4">
                <div className="flex flex-wrap sm:flex-nowrap items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-start gap-2 font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.14em] leading-relaxed font-semibold text-champagne">
                      <ShieldCheck
                        className="w-4 h-4 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{examUi.examInProgress}</span>
                    </div>
                    <h1 className="font-display font-semibold text-xl sm:text-3xl text-chalk">
                      {finalQuiz.title}
                    </h1>
                  </div>
                  <button
                    type="button"
                    onClick={handleExitExam}
                    className="nv-bracket-btn min-h-10 shrink-0 font-mono text-[11px] uppercase tracking-[0.12em] text-chalk/85 hover:text-chalk cursor-pointer"
                  >
                    {examUi.exitExam}
                  </button>
                </div>

                {showLockNotice && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-[8px] border border-champagne/45 bg-obsidian-well px-3.5 py-2.5 text-sm leading-relaxed text-chalk"
                  >
                    <Lock
                      className="w-4 h-4 text-champagne shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{examUi.navigationLockedNotice}</span>
                  </div>
                )}
              </div>
            )}
          </header>
        )}

        {phase === "intro" && (
          <div className="border border-line bg-obsidian-surface p-5 sm:p-8 space-y-6 rounded-[12px]">
            <div>
              <h2 className="font-display font-semibold text-2xl sm:text-3xl text-chalk leading-tight">
                {finalQuiz.introHeading}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-graphite max-w-3xl">
                {finalQuiz.introDescription}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {DIAGNOSTIC_ORDER.map((cat, idx) => (
                <div
                  key={cat}
                  className="border border-line bg-obsidian-well p-4 rounded-[8px]"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-champagne font-semibold">
                    0{idx + 1}
                  </span>
                  <p className="mt-1 text-sm font-medium text-chalk">
                    {finalQuiz.categoryLabels[cat].title}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-3 border border-line bg-obsidian-well p-4 rounded-[8px] text-sm text-graphite">
              <Lock
                className="w-4 h-4 text-champagne shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="leading-relaxed">{finalQuiz.examModeNotice}</p>
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3">
              <Link
                to="/"
                state={{ scrollTo: "peta-lontar" }}
                className="inline-flex min-h-10 items-center justify-center sm:justify-start font-mono text-xs uppercase tracking-[0.12em] text-graphite hover:text-chalk transition-colors"
              >
                ← {examUi.backToLontar}
              </Link>

              <div className="flex flex-col sm:flex-row gap-2.5">
                {savedExam?.records?.length > 0 && (
                  <button
                    type="button"
                    onClick={handleViewLastResult}
                    className="inline-flex w-full sm:w-auto min-h-12 justify-center items-center gap-2 border border-line bg-obsidian-well px-5 py-3 text-sm font-medium text-chalk hover:border-champagne transition-colors cursor-pointer rounded-[6px]"
                  >
                    <span>{examUi.viewLastResult}</span>
                  </button>
                )}

                {examDraft && (
                  <button
                    type="button"
                    onClick={handleStartExam}
                    className="inline-flex w-full sm:w-auto min-h-12 justify-center items-center gap-2 border border-line bg-obsidian-well px-5 py-3 text-sm font-medium text-chalk hover:border-champagne transition-colors cursor-pointer rounded-[6px]"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>{examUi.restartExam}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={examDraft ? handleResumeExam : handleStartExam}
                  className="nv-sheen relative overflow-hidden inline-flex w-full sm:w-auto min-h-12 justify-center items-center gap-2.5 bg-chalk px-6 py-3 text-sm font-semibold text-obsidian hover:bg-champagne transition-colors cursor-pointer rounded-[6px]"
                >
                  <span className="relative">
                    {examDraft
                      ? examUi.resumeExam
                          .replace(
                            "{current}",
                            String(examDraft.currentIndex + 1),
                          )
                          .replace("{total}", String(finalQuiz.questions.length))
                      : examUi.startExam}
                  </span>
                  <ArrowRight className="relative w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}

        {phase === "running" && (
          <div className="space-y-6">
            <SimpleQuiz
              key={`exam-${attemptKey}`}
              mode="exam"
              draftKey={EXAM_DRAFT_KEY}
              initialDraft={sessionDraft}
              questions={finalQuiz.questions}
              onCompleteExam={handleCompleteExam}
            />
            <PatraDivider className="pt-4" />
          </div>
        )}

        {phase === "summary" && (
          <QuizSummary
            questions={finalQuiz.questions}
            records={examRecords}
            reviewMap={reviewMap}
            reviewLoading={reviewLoading}
            reviewError={reviewError}
            onRetryReview={() => setReviewRetryKey((k) => k + 1)}
            onRetake={handleStartExam}
          />
        )}
      </div>
    </div>
  );
}
