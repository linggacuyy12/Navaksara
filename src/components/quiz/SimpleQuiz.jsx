import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  HelpCircle,
  Loader2,
  RotateCcw,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useLearning } from "@/context/LearningContext";
import { createRevealContext } from "@/lib/gsapMotion";
import { computePercentage, dedupeQuizRecords } from "@/lib/learningProgress";
import {
  checkQuizAnswer,
  clearQuizDraft,
  createInitialAttemptState,
  fetchQuizReview,
  loadQuizDraft,
  normalizeAnswer,
  orderQuestionsByIds,
  saveQuizDraft,
} from "@/lib/quiz";
import { cn } from "@/lib/utils";

const OPTION_LETTERS = ["A", "B", "C", "D"];
const BALINESE_SCRIPT_RE = /[\u1B00-\u1B7F]/;
const PURE_BALINESE_RE = /^[\u1B00-\u1B7F\s·]+$/;

function scrollQuizCardIfNeeded(cardEl) {
  if (!cardEl) return;
  const rect = cardEl.getBoundingClientRect();
  if (rect.top < 72) {
    const targetTop = Math.max(0, window.scrollY + rect.top - 84);
    window.scrollTo({ top: targetTop, behavior: "smooth" });
  }
}

export function SimpleQuiz({
  mode,
  questions,
  chapterId,
  draftKey,
  initialDraft,
  onCompleteExam,
  nextChapterPath,
  nextChapterLabel,
}) {
  const { language, content } = useLanguage();
  const { markChapterCompleted, saveQuizScore, quizScores } = useLearning();
  const { quizUi, examUi, chapterUi } = content.ui;

  const isExam = mode === "exam";
  const resolvedDraftKey =
    draftKey ?? (chapterId ? `chapter-${chapterId}` : "exam");

  const savedChapterScore =
    !isExam && chapterId ? quizScores[chapterId] : undefined;

  const [bootState] = useState(() => {
    const draft =
      initialDraft !== undefined
        ? initialDraft
        : isExam
          ? null
          : loadQuizDraft(resolvedDraftKey, questions);

    if (draft) {
      return {
        orderedQuestions: orderQuestionsByIds(questions, draft.questionIds),
        currentIndex: draft.currentIndex,
        selectedOption: draft.selectedOption,
        readingInput: draft.readingInput,
        attemptState: draft.attemptState,
        records: draft.records,
        isCompleted: false,
      };
    }

    return {
      orderedQuestions: questions,
      currentIndex: 0,
      selectedOption: null,
      readingInput: "",
      attemptState: createInitialAttemptState(),
      records: [],
      isCompleted: Boolean(!isExam && savedChapterScore),
    };
  });

  const orderedQuestions = useMemo(
    () =>
      orderQuestionsByIds(
        questions,
        bootState.orderedQuestions.map((q) => q.id),
      ),
    [questions, bootState.orderedQuestions],
  );

  const [currentIndex, setCurrentIndex] = useState(bootState.currentIndex);
  const [selectedOption, setSelectedOption] = useState(bootState.selectedOption);
  const [readingInput, setReadingInput] = useState(bootState.readingInput);
  const [attemptState, setAttemptState] = useState(bootState.attemptState);
  const [records, setRecords] = useState(bootState.records);
  const [isCompleted, setIsCompleted] = useState(bootState.isCompleted);

  const [isChecking, setIsChecking] = useState(false);
  const [checkError, setCheckError] = useState(null);
  const [solvedExplanation, setSolvedExplanation] = useState(null);
  const [lastFeedback, setLastFeedback] = useState(() => {
    if (!bootState.attemptState.isSolved) return null;
    const q = bootState.orderedQuestions[bootState.currentIndex];
    const rec = q ? bootState.records.find((r) => r.questionId === q.id) : null;
    if (isExam && rec && !rec.isCorrect) return "locked-wrong";
    return "solved";
  });
  const [showHint, setShowHint] = useState(false);
  const [reviewMap, setReviewMap] = useState({});
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState(false);
  const [reviewRetryKey, setReviewRetryKey] = useState(0);

  const cardRef = useRef(null);
  const questionBodyRef = useRef(null);
  const nextButtonRef = useRef(null);
  const readingInputRef = useRef(null);
  const optionRefs = useRef([]);

  const validQuestionIds = useMemo(
    () => new Set(orderedQuestions.map((q) => q.id)),
    [orderedQuestions],
  );
  const currentQuestion = orderedQuestions[currentIndex];
  const isLastQuestion = currentIndex === orderedQuestions.length - 1;
  const activeRecords =
    isCompleted && !isExam && savedChapterScore?.records
      ? savedChapterScore.records
      : records;

  useEffect(() => {
    if (isCompleted) return;
    saveQuizDraft(resolvedDraftKey, {
      questionIds: orderedQuestions.map((q) => q.id),
      currentIndex,
      selectedOption,
      readingInput,
      attemptState,
      records,
    });
  }, [
    resolvedDraftKey,
    orderedQuestions,
    currentIndex,
    selectedOption,
    readingInput,
    attemptState,
    records,
    isCompleted,
  ]);

  useEffect(() => {
    if (isCompleted) return;
    const ctx = createRevealContext(
      questionBodyRef.current,
      "[data-quiz-fade]",
      { y: 8, duration: 0.28, stagger: 0.03 },
    );
    return () => ctx?.revert();
  }, [currentIndex, isCompleted]);

  useEffect(() => {
    if (attemptState.isSolved && nextButtonRef.current) {
      nextButtonRef.current.focus({ preventScroll: true });
    }
  }, [attemptState.isSolved]);

  useEffect(() => {
    if (
      !isCompleted &&
      !attemptState.isSolved &&
      currentQuestion?.type === "reading" &&
      readingInputRef.current
    ) {
      const el = readingInputRef.current;
      el.focus({ preventScroll: true });
      const end = el.value.length;
      el.setSelectionRange(end, end);
    }
  }, [currentIndex, isCompleted, attemptState.isSolved, currentQuestion?.type]);

  useEffect(() => {
    if (!isCompleted || isExam) return;
    const missedIds = dedupeQuizRecords(activeRecords, validQuestionIds)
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
  }, [isCompleted, isExam, language, activeRecords, validQuestionIds, reviewRetryKey]);

  useEffect(() => {
    if (isExam || isCompleted || !attemptState.isSolved || !currentQuestion) {
      return;
    }
    if (
      solvedExplanation &&
      solvedExplanation.questionId === currentQuestion.id &&
      solvedExplanation.language === language
    ) {
      return;
    }

    let cancelled = false;
    const refresh = async () => {
      try {
        const res = await fetchQuizReview({
          questionIds: [currentQuestion.id],
          language,
        });
        const item = res.items?.[currentQuestion.id];
        if (!cancelled && item?.explanation) {
          setSolvedExplanation({
            questionId: currentQuestion.id,
            language,
            text: item.explanation,
          });
        }
      } catch {
        // Keep previously visible explanation if network is unavailable.
      }
    };
    void refresh();
    return () => {
      cancelled = true;
    };
  }, [isExam, isCompleted, attemptState.isSolved, currentQuestion, language, solvedExplanation]);

  if (!currentQuestion && !isCompleted) return null;

  const upsertRecord = (nextRecord) => {
    const updated = dedupeQuizRecords(
      [...records, nextRecord],
      validQuestionIds,
    );
    setRecords(updated);
    return updated;
  };

  const handleCheck = async () => {
    if (!currentQuestion || attemptState.isSolved || isChecking) return;

    setCheckError(null);

    if (currentQuestion.type === "multiple-choice") {
      if (
        selectedOption === null ||
        (!isExam && attemptState.wrongOptionIndices.includes(selectedOption))
      ) {
        setLastFeedback("empty");
        return;
      }

      setIsChecking(true);
      try {
        const res = await checkQuizAnswer({
          questionId: currentQuestion.id,
          selectedOptionIndex: selectedOption,
          language,
          mode,
        });
        const chosenText = currentQuestion.options[selectedOption] ?? "";

        if (isExam) {
          const record = {
            questionId: currentQuestion.id,
            diagnosticCategory: currentQuestion.diagnosticCategory,
            isCorrect: res.isCorrect,
            attempts: 1,
            userAnswer: chosenText,
            selectedOptionIndex: selectedOption,
          };
          upsertRecord(record);
          setAttemptState((prev) => ({
            ...prev,
            attempts: 1,
            isSolved: true,
            wrongOptionIndices: res.isCorrect ? [] : [selectedOption],
            firstWrongAnswer: res.isCorrect ? null : chosenText,
            firstWrongOptionIndex: res.isCorrect ? undefined : selectedOption,
          }));
          setLastFeedback(res.isCorrect ? "solved" : "locked-wrong");
          return;
        }

        const nextAttempts = attemptState.attempts + 1;
        if (!res.isCorrect) {
          setAttemptState((prev) => ({
            ...prev,
            attempts: nextAttempts,
            isSolved: false,
            wrongOptionIndices: [...prev.wrongOptionIndices, selectedOption],
            firstWrongAnswer: prev.firstWrongAnswer ?? chosenText,
            firstWrongOptionIndex:
              prev.firstWrongOptionIndex ?? selectedOption,
          }));
          setSelectedOption(null);
          setLastFeedback("wrong");
          return;
        }

        const record = {
          questionId: currentQuestion.id,
          diagnosticCategory: currentQuestion.diagnosticCategory,
          isCorrect: nextAttempts === 1,
          attempts: nextAttempts,
          userAnswer: attemptState.firstWrongAnswer ?? chosenText,
          selectedOptionIndex:
            attemptState.firstWrongOptionIndex ?? selectedOption,
        };
        upsertRecord(record);
        setSolvedExplanation(
          res.explanation
            ? { questionId: currentQuestion.id, language, text: res.explanation }
            : null,
        );
        setAttemptState((prev) => ({
          ...prev,
          attempts: nextAttempts,
          isSolved: true,
        }));
        setLastFeedback("solved");
      } catch (err) {
        setCheckError(
          err instanceof Error
            ? err.message
            : language === "en"
              ? "Unable to verify answer. Please try again."
              : "Gagal memeriksa jawaban. Silakan coba lagi.",
        );
      } finally {
        setIsChecking(false);
      }
      return;
    }

    const trimmed = readingInput.trim();
    const normalized = normalizeAnswer(trimmed);
    if (!trimmed || !normalized) {
      setLastFeedback("empty");
      return;
    }

    if (
      !isExam &&
      attemptState.lastWrongNormalized !== null &&
      attemptState.lastWrongNormalized === normalized
    ) {
      setLastFeedback("duplicate-wrong");
      return;
    }

    setIsChecking(true);
    try {
      const res = await checkQuizAnswer({
        questionId: currentQuestion.id,
        textAnswer: trimmed,
        language,
        mode,
      });

      if (isExam) {
        const record = {
          questionId: currentQuestion.id,
          diagnosticCategory: currentQuestion.diagnosticCategory,
          isCorrect: res.isCorrect,
          attempts: 1,
          userAnswer: trimmed,
        };
        upsertRecord(record);
        setAttemptState((prev) => ({
          ...prev,
          attempts: 1,
          isSolved: true,
          lastWrongNormalized: res.isCorrect ? null : normalized,
          firstWrongAnswer: res.isCorrect ? null : trimmed,
        }));
        setLastFeedback(res.isCorrect ? "solved" : "locked-wrong");
        return;
      }

      const nextAttempts = attemptState.attempts + 1;
      if (!res.isCorrect) {
        setAttemptState((prev) => ({
          ...prev,
          attempts: nextAttempts,
          isSolved: false,
          lastWrongNormalized: normalized,
          firstWrongAnswer: prev.firstWrongAnswer ?? trimmed,
        }));
        setLastFeedback("wrong");
        return;
      }

      const record = {
        questionId: currentQuestion.id,
        diagnosticCategory: currentQuestion.diagnosticCategory,
        isCorrect: nextAttempts === 1,
        attempts: nextAttempts,
        userAnswer: attemptState.firstWrongAnswer ?? trimmed,
      };
      upsertRecord(record);
      setSolvedExplanation(
        res.explanation
          ? { questionId: currentQuestion.id, language, text: res.explanation }
          : null,
      );
      setAttemptState((prev) => ({
        ...prev,
        attempts: nextAttempts,
        isSolved: true,
        lastWrongNormalized: null,
      }));
      setLastFeedback("solved");
    } catch (err) {
      setCheckError(
        err instanceof Error
          ? err.message
          : language === "en"
            ? "Unable to verify answer. Please try again."
            : "Gagal memeriksa jawaban. Silakan coba lagi.",
      );
    } finally {
      setIsChecking(false);
    }
  };

  const handleNext = () => {
    if (!isLastQuestion) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setReadingInput("");
      setAttemptState(createInitialAttemptState());
      setSolvedExplanation(null);
      setLastFeedback(null);
      setCheckError(null);
      setShowHint(false);
      scrollQuizCardIfNeeded(cardRef.current);
      return;
    }

    const uniqueRecords = dedupeQuizRecords(records, validQuestionIds);
    clearQuizDraft(resolvedDraftKey);

    if (isExam) {
      onCompleteExam?.(uniqueRecords);
      return;
    }

    if (chapterId) {
      const correctCount = uniqueRecords.filter((r) => r.isCorrect).length;
      markChapterCompleted(chapterId);
      saveQuizScore(chapterId, correctCount, orderedQuestions.length, uniqueRecords);
    }
    setIsCompleted(true);
    scrollQuizCardIfNeeded(cardRef.current);
  };

  const handleRetry = () => {
    clearQuizDraft(resolvedDraftKey);
    setCurrentIndex(0);
    setSelectedOption(null);
    setReadingInput("");
    setAttemptState(createInitialAttemptState());
    setSolvedExplanation(null);
    setLastFeedback(null);
    setCheckError(null);
    setShowHint(false);
    setRecords([]);
    setIsCompleted(false);
    scrollQuizCardIfNeeded(cardRef.current);
  };

  const handleCancelRetake = () => {
    clearQuizDraft(resolvedDraftKey);
    setIsCompleted(true);
  };

  const handleOptionKeyDown = (event, idx) => {
    if (attemptState.isSolved || isChecking) return;
    const count = currentQuestion.options.length;
    let moveDir = 0;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") moveDir = 1;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft") moveDir = -1;
    else if (event.key === "Enter" && selectedOption !== null) {
      event.preventDefault();
      void handleCheck();
      return;
    }

    if (moveDir === 0) return;
    event.preventDefault();
    for (let step = 1; step <= count; step++) {
      const candidate = (idx + moveDir * step + count) % count;
      if (!isExam && attemptState.wrongOptionIndices.includes(candidate)) {
        continue;
      }
      setSelectedOption(candidate);
      setLastFeedback(null);
      setCheckError(null);
      optionRefs.current[candidate]?.focus();
      return;
    }
  };

  if (isCompleted && !isExam) {
    const uniqueRecords = dedupeQuizRecords(activeRecords, validQuestionIds);
    const hasPerQuestionRecords = uniqueRecords.length > 0;
    const correctCount = hasPerQuestionRecords
      ? uniqueRecords.filter((r) => r.isCorrect).length
      : (savedChapterScore?.score ?? 0);
    const total = hasPerQuestionRecords
      ? orderedQuestions.length
      : (savedChapterScore?.total ?? orderedQuestions.length);
    const percentage = computePercentage(correctCount, total);
    const wrongItems = uniqueRecords
      .map((rec) => ({
        record: rec,
        question: orderedQuestions.find((q) => q.id === rec.questionId),
      }))
      .filter((item) => !item.record.isCorrect && item.question);

    return (
      <div
        ref={cardRef}
        className="border border-line bg-obsidian-surface p-5 sm:p-8 rounded-[12px]"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-line">
          <div>
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] font-semibold text-sage-light">
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              {quizUi.chapterCompletedToast}
            </span>
            <h3 className="mt-1.5 font-display font-semibold text-2xl sm:text-3xl leading-tight text-chalk">
              {quizUi.chapterQuizDoneHeading}
            </h3>
            <p className="mt-1 text-xs text-graphite">
              {hasPerQuestionRecords
                ? quizUi.allSolvedNote.replace("{total}", String(total))
                : quizUi.legacyScoreNote}
            </p>
          </div>
          <div className="border border-line bg-obsidian px-5 py-3 text-left sm:text-right rounded-[8px] shrink-0">
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite">
              {quizUi.totalScoreLabel}
            </span>
            <span className="font-mono text-2xl font-semibold text-chalk tabular-nums">
              {correctCount}/{total}
            </span>
            <span className="ml-2 font-mono text-xs font-medium text-sage-light tabular-nums">
              ({percentage}%)
            </span>
          </div>
        </div>

        {hasPerQuestionRecords && (
          <div className="mt-6">
            {wrongItems.length === 0 ? (
              <p className="text-sm leading-relaxed text-sage-light border border-sage-light/35 bg-sage-light/10 p-4 rounded-[8px]">
                {quizUi.noMistakes}
              </p>
            ) : (
              <div className="space-y-3">
                <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-graphite">
                  {quizUi.wrongReviewHeading}
                </h4>
                {reviewLoading && (
                  <p className="text-xs font-mono text-graphite flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <span>
                      {language === "en" ? "Loading explanations..." : "Memuat pembahasan..."}
                    </span>
                  </p>
                )}
                {reviewError && !reviewLoading && (
                  <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-rust-light/50 bg-rust-light/10 px-3.5 py-2.5 text-xs text-rust-light"
                  >
                    <span>
                      {language === "en"
                        ? "Failed to load answer explanations."
                        : "Gagal memuat pembahasan jawaban."}
                    </span>
                    <button
                      type="button"
                      onClick={() => setReviewRetryKey((k) => k + 1)}
                      className="font-mono uppercase tracking-[0.1em] underline underline-offset-4 hover:text-chalk cursor-pointer"
                    >
                      {language === "en" ? "Retry" : "Coba lagi"}
                    </button>
                  </div>
                )}
                {wrongItems.map(({ record, question }) => {
                  if (!question) return null;
                  const userAnswerLabel =
                    question.type === "multiple-choice" &&
                    record.selectedOptionIndex !== undefined
                      ? (question.options[record.selectedOptionIndex] ??
                        record.userAnswer)
                      : record.userAnswer;
                  const review = reviewMap[question.id];
                  const rightAnswerLabel =
                    review?.type === "multiple-choice"
                      ? question.options[review.correctIndex]
                      : review?.correctAnswer;
                  const userHasBalinese = BALINESE_SCRIPT_RE.test(
                    String(userAnswerLabel ?? ""),
                  );
                  const rightHasBalinese = BALINESE_SCRIPT_RE.test(
                    String(rightAnswerLabel ?? ""),
                  );

                  return (
                    <div
                      key={question.id}
                      className="border border-line bg-obsidian-well p-4 space-y-2.5 rounded-[8px]"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <span className="inline-block font-mono text-[10px] uppercase tracking-[0.12em] text-champagne">
                            {quizUi.attemptsSummary.replace(
                              "{count}",
                              String(record.attempts),
                            )}
                          </span>
                          <p
                            className={cn(
                              "text-sm font-medium text-chalk",
                              BALINESE_SCRIPT_RE.test(question.prompt) &&
                                "leading-[1.8]",
                            )}
                          >
                            {question.prompt}
                          </p>
                        </div>
                        {question.type === "reading" && (
                          <span
                            className="font-balinese text-xl text-champagne shrink-0 leading-[1.75]"
                            lang="ban"
                          >
                            {question.balinesePrompt}
                          </span>
                        )}
                      </div>

                      <div className="grid sm:grid-cols-2 gap-2 text-xs">
                        <p className="text-rust-light">
                          <span className="font-mono uppercase tracking-wider mr-1.5">
                            {quizUi.yourAnswerLabel}:
                          </span>
                          <span
                            lang={
                              PURE_BALINESE_RE.test(
                                String(userAnswerLabel ?? ""),
                              )
                                ? "ban"
                                : undefined
                            }
                            className={cn(
                              userHasBalinese &&
                                (PURE_BALINESE_RE.test(
                                  String(userAnswerLabel ?? ""),
                                )
                                  ? "font-balinese text-base leading-[1.75]"
                                  : "text-sm leading-[1.75]"),
                            )}
                          >
                            {userAnswerLabel}
                          </span>
                        </p>
                        {rightAnswerLabel && (
                          <p className="text-sage-light">
                            <span className="font-mono uppercase tracking-wider mr-1.5">
                              {quizUi.correctAnswerLabel}:
                            </span>
                            <span
                              lang={
                                PURE_BALINESE_RE.test(
                                  String(rightAnswerLabel ?? ""),
                                )
                                  ? "ban"
                                  : undefined
                              }
                              className={cn(
                                rightHasBalinese &&
                                  (PURE_BALINESE_RE.test(
                                    String(rightAnswerLabel ?? ""),
                                  )
                                    ? "font-balinese text-base leading-[1.75]"
                                    : "text-sm leading-[1.75]"),
                              )}
                            >
                              {rightAnswerLabel}
                            </span>
                          </p>
                        )}
                      </div>

                      {review?.explanation && (
                        <p className="text-xs text-graphite leading-relaxed border-t border-line pt-2">
                          {review.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-line flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex w-full sm:w-auto min-h-11 justify-center items-center gap-2 border border-line bg-obsidian-well px-4 py-2.5 text-sm font-medium text-chalk hover:border-champagne transition-colors cursor-pointer rounded-[6px]"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            {quizUi.retryQuiz}
          </button>

          <div className="w-full sm:w-auto flex flex-col sm:flex-row gap-2.5">
            <Link
              to="/"
              state={{ scrollTo: "peta-lontar" }}
              className="inline-flex w-full sm:w-auto min-h-11 justify-center items-center gap-2 border border-line bg-obsidian-well px-4 py-2.5 text-sm font-medium text-chalk hover:border-champagne transition-colors rounded-[6px]"
            >
              {chapterUi.backToMap}
            </Link>
            {nextChapterPath && nextChapterLabel && (
              <Link
                to={nextChapterPath}
                state={{ transitionDir: 1 }}
                className="inline-flex w-full sm:w-auto min-h-11 justify-center items-center gap-2 bg-chalk px-5 py-2.5 text-sm font-semibold text-obsidian hover:bg-champagne transition-colors rounded-[6px]"
              >
                <span>{nextChapterLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  const promptHasBalinese = BALINESE_SCRIPT_RE.test(currentQuestion.prompt);
  const progressRatio =
    ((currentIndex + (attemptState.isSolved ? 1 : 0)) /
      orderedQuestions.length) *
    100;

  return (
    <div
      ref={cardRef}
      className="border border-line bg-obsidian-surface rounded-[12px] overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-7 py-3.5 sm:py-4 border-b border-line bg-obsidian-elevated">
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-graphite tabular-nums">
          {quizUi.questionOf
            .replace("{current}", String(currentIndex + 1))
            .replace("{total}", String(orderedQuestions.length))}
        </span>

        <div className="flex items-center gap-4">
          {!isExam && currentQuestion.hint && (
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className="inline-flex min-h-9 px-2 -my-1 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-graphite hover:text-chalk transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              {quizUi.hintLabel}
            </button>
          )}
          {!isExam && savedChapterScore && (
            <button
              type="button"
              onClick={handleCancelRetake}
              className="font-mono text-[11px] uppercase tracking-[0.1em] text-champagne hover:text-chalk transition-colors cursor-pointer"
            >
              {quizUi.cancelRetake}
            </button>
          )}
          <span className="font-mono text-xs text-graphite tabular-nums">
            {isExam ? examUi.answeredLabel : quizUi.scoreLabel}:{" "}
            <strong className="text-chalk">
              {isExam
                ? `${records.length}/${orderedQuestions.length}`
                : records.filter((r) => r.isCorrect).length}
            </strong>
          </span>
        </div>
      </div>

      <div className="h-[2px] w-full bg-line">
        <div
          className="h-full bg-champagne transition-all duration-300"
          style={{ width: `${progressRatio}%` }}
        />
      </div>

      <div ref={questionBodyRef} className="p-4 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            data-quiz-fade
            className={cn(
              "font-display font-semibold text-lg sm:text-2xl md:text-3xl text-chalk",
              promptHasBalinese ? "leading-[1.8]" : "leading-snug",
            )}
          >
            {currentQuestion.prompt}
          </p>
          {!isExam && attemptState.attempts > 0 && !attemptState.isSolved && (
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] px-2.5 py-1 border border-champagne/40 bg-champagne/10 text-champagne rounded-[4px] shrink-0">
              {quizUi.attemptBadge.replace(
                "{count}",
                String(attemptState.attempts + 1),
              )}
            </span>
          )}
        </div>

        {currentQuestion.type === "multiple-choice" &&
          currentQuestion.promptGlyph && (
            <div className="mt-5 inline-flex max-w-full items-center justify-center bg-obsidian rounded-[10px] px-5 sm:px-7 py-4 sm:py-5 border border-line">
              <span
                className="font-balinese text-3xl sm:text-5xl text-champagne leading-[1.75] break-words max-w-full"
                lang="ban"
              >
                {currentQuestion.promptGlyph}
              </span>
            </div>
          )}

        {currentQuestion.type === "reading" && (
          <div className="mt-5 bg-obsidian rounded-[10px] p-6 sm:p-8 text-center border border-line">
            <p
              className="font-balinese text-3xl sm:text-5xl text-champagne leading-[1.85] tracking-wide break-words"
              lang="ban"
            >
              {currentQuestion.balinesePrompt}
            </p>
            {!isExam && currentQuestion.phoneticGuide && (
              <p className="mt-3 font-mono text-xs text-graphite">
                {currentQuestion.phoneticGuide}
              </p>
            )}
          </div>
        )}

        {!isExam && showHint && currentQuestion.hint && (
          <div className="mt-4 border-l-2 border-champagne bg-obsidian-well px-4 py-2.5 text-xs text-chalk/88 rounded-r-[6px]">
            <span className="font-mono uppercase tracking-wider text-champagne mr-2 font-semibold">
              {quizUi.hintLabel}:
            </span>
            {currentQuestion.hint}
          </div>
        )}

        {currentQuestion.type === "multiple-choice" ? (
          <div
            role="radiogroup"
            aria-label={currentQuestion.prompt}
            className="mt-6 grid grid-cols-1 gap-2.5"
          >
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isWrongEliminated =
                attemptState.wrongOptionIndices.includes(idx);
              const isSolvedChoice =
                attemptState.isSolved &&
                lastFeedback === "solved" &&
                isSelected;
              const optionHasBalinese = BALINESE_SCRIPT_RE.test(option);

              let stateClasses =
                "border-line bg-obsidian-well hover:border-champagne/50 text-chalk";
              if (isSolvedChoice) {
                stateClasses = "border-sage-light bg-sage-light/12 text-chalk";
              } else if (isWrongEliminated) {
                stateClasses =
                  "border-rust-light/70 bg-rust-light/10 text-graphite line-through opacity-75";
              } else if (attemptState.isSolved) {
                stateClasses =
                  "border-line bg-obsidian-well text-graphite opacity-65";
              } else if (isSelected) {
                stateClasses =
                  "border-champagne bg-obsidian-elevated text-chalk";
              }

              const isDisabled =
                attemptState.isSolved || isChecking || isWrongEliminated;

              return (
                <button
                  key={`${currentQuestion.id}-opt-${idx}`}
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isDisabled}
                  tabIndex={
                    isDisabled
                      ? -1
                      : isSelected ||
                          (selectedOption === null &&
                            idx ===
                              currentQuestion.options.findIndex(
                                (_, i) =>
                                  !attemptState.wrongOptionIndices.includes(i),
                              ))
                        ? 0
                        : -1
                  }
                  onKeyDown={(e) => handleOptionKeyDown(e, idx)}
                  onClick={() => {
                    setSelectedOption(idx);
                    setLastFeedback(null);
                    setCheckError(null);
                  }}
                  className={cn(
                    "flex items-center justify-between gap-4 w-full min-h-12 text-left border px-3.5 sm:px-4 py-3 sm:py-3.5 transition-colors rounded-[6px]",
                    !isDisabled && "cursor-pointer",
                    stateClasses,
                  )}
                >
                  <div className="flex items-start sm:items-center gap-3">
                    <span
                      className={cn(
                        "mt-0.5 sm:mt-0 inline-flex items-center justify-center w-6 h-6 border font-mono text-xs shrink-0 rounded-[4px]",
                        isSolvedChoice
                          ? "border-sage-light bg-sage-light text-obsidian"
                          : isWrongEliminated
                            ? "border-rust-light bg-rust-light text-obsidian"
                            : isSelected
                              ? "border-champagne bg-champagne text-obsidian"
                              : "border-line text-graphite",
                      )}
                    >
                      {OPTION_LETTERS[idx] ?? idx + 1}
                    </span>
                    <span
                      lang={PURE_BALINESE_RE.test(option) ? "ban" : undefined}
                      className={cn(
                        PURE_BALINESE_RE.test(option)
                          ? "font-balinese text-xl sm:text-2xl leading-[1.6]"
                          : optionHasBalinese
                            ? "text-sm sm:text-base leading-[1.75]"
                            : "text-sm sm:text-base leading-snug",
                      )}
                    >
                      {option}
                    </span>
                  </div>

                  {isSolvedChoice && (
                    <Check
                      className="w-4 h-4 text-sage-light shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  {isWrongEliminated && (
                    <X
                      className="w-4 h-4 text-rust-light shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-6">
            <label
              htmlFor={`quiz-reading-${currentQuestion.id}`}
              className="sr-only"
            >
              {quizUi.inputPlaceholder}
            </label>
            <input
              ref={readingInputRef}
              id={`quiz-reading-${currentQuestion.id}`}
              type="text"
              value={readingInput}
              disabled={attemptState.isSolved || isChecking}
              onChange={(e) => {
                setReadingInput(e.target.value);
                setLastFeedback(null);
                setCheckError(null);
              }}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !attemptState.isSolved &&
                  !isChecking
                ) {
                  e.preventDefault();
                  void handleCheck();
                }
              }}
              placeholder={quizUi.inputPlaceholder}
              className="w-full border border-line bg-obsidian px-4 py-3.5 text-base text-chalk placeholder:text-graphite/65 focus:outline-none focus:border-champagne disabled:opacity-80 rounded-[6px]"
            />
          </div>
        )}

        {lastFeedback === "empty" && !attemptState.isSolved && (
          <p role="alert" className="mt-3 font-mono text-xs text-rust-light">
            {quizUi.emptyAnswerWarning}
          </p>
        )}

        {lastFeedback === "duplicate-wrong" && !attemptState.isSolved && (
          <p role="alert" className="mt-3 font-mono text-xs text-champagne">
            {quizUi.duplicateWrongWarning}
          </p>
        )}

        {checkError && !attemptState.isSolved && (
          <div
            role="alert"
            className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-rust-light/60 bg-rust-light/10 px-3.5 py-2.5 text-xs text-rust-light"
          >
            <span>{checkError}</span>
            <button
              type="button"
              onClick={() => void handleCheck()}
              className="font-mono uppercase tracking-[0.1em] underline underline-offset-4 hover:text-chalk cursor-pointer"
            >
              {language === "en" ? "Retry" : "Coba lagi"}
            </button>
          </div>
        )}

        {lastFeedback === "wrong" && !attemptState.isSolved && (
          <div
            aria-live="polite"
            className="mt-5 border border-rust-light/70 bg-rust-light/10 p-4 rounded-[8px] space-y-1"
          >
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] font-semibold text-rust-light">
              <X className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{quizUi.incorrectFeedback}</span>
            </div>
            <p className="text-xs sm:text-sm text-chalk/85 leading-relaxed">
              {currentQuestion.type === "reading"
                ? quizUi.tryAgainReading
                : quizUi.tryAgainMultipleChoice}
            </p>
          </div>
        )}

        {attemptState.isSolved && lastFeedback === "locked-wrong" && (
          <div
            aria-live="polite"
            className="mt-6 border border-rust-light bg-rust-light/12 p-4 sm:p-5 rounded-[8px] space-y-1.5"
          >
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] font-semibold text-rust-light">
              <X className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{examUi.wrongLockedTitle}</span>
            </div>
            <p className="text-xs sm:text-sm text-chalk/85 leading-relaxed">
              {examUi.wrongLockedNote}
            </p>
          </div>
        )}

        {attemptState.isSolved && lastFeedback !== "locked-wrong" && (
          <div
            aria-live="polite"
            className="mt-6 border border-sage-light bg-sage-light/12 p-4 sm:p-5 rounded-[8px] space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs uppercase tracking-[0.14em] font-semibold text-sage-light">
              <span className="inline-flex items-center gap-2">
                <Check className="w-4 h-4" aria-hidden="true" />
                {quizUi.correctFeedback}
              </span>
              {!isExam && attemptState.attempts > 1 && (
                <span className="text-[10.5px] text-champagne">
                  {quizUi.solvedAfterRetries.replace(
                    "{count}",
                    String(attemptState.attempts),
                  )}
                </span>
              )}
            </div>
            {!isExam && solvedExplanation?.text && (
              <p className="text-sm text-chalk/90 leading-relaxed">
                {solvedExplanation.text}
              </p>
            )}
            {!isExam && currentQuestion.meaning && (
              <p className="text-xs text-graphite">
                {language === "en" ? "Meaning:" : "Arti:"}{" "}
                <span className="text-chalk/85">{currentQuestion.meaning}</span>
              </p>
            )}
          </div>
        )}

        <div className="mt-6 pt-5 border-t border-line flex justify-end">
          {!attemptState.isSolved ? (
            <button
              type="button"
              disabled={isChecking}
              onClick={() => void handleCheck()}
              className="inline-flex w-full sm:w-auto min-h-11 justify-center items-center gap-2 bg-chalk px-5 py-2.5 text-sm font-semibold text-obsidian hover:bg-champagne disabled:opacity-60 transition-colors cursor-pointer rounded-[6px]"
            >
              {isChecking && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              <span>{isExam ? examUi.lockAnswer : quizUi.checkAnswer}</span>
            </button>
          ) : (
            <button
              ref={nextButtonRef}
              type="button"
              onClick={handleNext}
              className="inline-flex w-full sm:w-auto min-h-11 justify-center items-center gap-2 bg-chalk px-5 py-2.5 text-sm font-semibold text-obsidian hover:bg-champagne transition-colors cursor-pointer rounded-[6px]"
            >
              <span>
                {isLastQuestion ? quizUi.finishQuiz : quizUi.nextQuestion}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
