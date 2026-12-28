import { Link } from "react-router-dom";
import { ArrowRight, Check, Loader2, RotateCcw } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { computePercentage, dedupeQuizRecords } from "@/lib/learningProgress";
import { cn } from "@/lib/utils";

const DIAGNOSTIC_CATEGORIES = ["wianjana", "suara", "tengenan"];
const BALINESE_SCRIPT_RE = /[\u1B00-\u1B7F]/;
const PURE_BALINESE_RE = /^[\u1B00-\u1B7F\s·]+$/;

export function QuizSummary({
  questions,
  records,
  reviewMap = {},
  reviewLoading = false,
  reviewError = false,
  onRetryReview,
  onRetake,
}) {
  const { language, content } = useLanguage();
  const { quizUi, examUi } = content.ui;
  const { categoryLabels } = content.finalQuiz;
  const validQuestionIds = new Set(questions.map((q) => q.id));
  const uniqueRecords = dedupeQuizRecords(records, validQuestionIds);
  const totalCorrect = uniqueRecords.filter((r) => r.isCorrect).length;
  const totalQuestions = questions.length;
  const totalPercent = computePercentage(totalCorrect, totalQuestions);
  const wrongItems = uniqueRecords
    .map((record) => ({
      record,
      question: questions.find((q) => q.id === record.questionId),
    }))
    .filter((item) => !item.record.isCorrect && item.question);

  return (
    <div className="space-y-10">
      <section className="border border-line bg-obsidian-surface p-5 sm:p-10 rounded-[12px]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-champagne">
              04 · {content.finalQuiz.title}
            </span>
            <h1 className="mt-2 font-display font-semibold text-2xl sm:text-4xl text-chalk leading-[1.12]">
              {examUi.diagnosticHeading}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-graphite max-w-2xl leading-relaxed">
              {examUi.diagnosticSubheading}
            </p>
            <p className="mt-2 font-mono text-[11px] text-champagne">
              {examUi.examCompletedNote.replace(
                "{total}",
                String(totalQuestions),
              )}
            </p>
          </div>

          <div className="border border-line bg-obsidian text-chalk px-6 py-4 shrink-0 rounded-[10px]">
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-graphite">
              {examUi.examScoreLabel}
            </span>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span className="font-mono text-3xl sm:text-4xl font-semibold text-chalk tabular-nums">
                {totalCorrect}/{totalQuestions}
              </span>
              <span
                className={cn(
                  "font-mono text-sm font-medium tabular-nums",
                  totalPercent >= 70 ? "text-sage-light" : "text-champagne",
                )}
              >
                {totalPercent}%
              </span>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="diagnostic-breakdown-heading">
        <h2
          id="diagnostic-breakdown-heading"
          className="font-mono text-xs uppercase tracking-[0.16em] text-graphite mb-4"
        >
          {language === "en"
            ? "Breakdown by Topic (01-03)"
            : "Rincian per Topik (01-03)"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DIAGNOSTIC_CATEGORIES.map((cat, idx) => {
            const catRecords = uniqueRecords.filter(
              (r) => r.diagnosticCategory === cat,
            );
            const catTotal = questions.filter(
              (q) => q.diagnosticCategory === cat,
            ).length;
            const correctCount = catRecords.filter((r) => r.isCorrect).length;
            const denom = catRecords.length || catTotal || 1;
            const pct = computePercentage(correctCount, denom);
            const isMastered = pct >= 70;
            const meta = categoryLabels[cat];

            return (
              <div
                key={cat}
                className="border border-line bg-obsidian-surface p-4 sm:p-5 flex flex-col justify-between gap-4 rounded-[10px]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-xs font-semibold text-graphite">
                        0{idx + 1}
                      </span>
                      <h3 className="mt-0.5 font-display font-semibold text-xl sm:text-2xl text-chalk leading-snug">
                        {meta.title}
                      </h3>
                    </div>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] shrink-0 rounded-[4px]",
                        isMastered
                          ? "border-sage-light text-sage-light bg-sage-light/12"
                          : "border-rust-light text-rust-light bg-rust-light/12",
                      )}
                    >
                      {isMastered && (
                        <Check className="w-3 h-3" aria-hidden="true" />
                      )}
                      {isMastered
                        ? examUi.masteryBadge
                        : examUi.needsReviewBadge}
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between font-mono text-xs text-graphite mb-1.5 tabular-nums">
                      <span>
                        {correctCount}/{denom}
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 w-full bg-obsidian border border-line rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full transition-all duration-500",
                          isMastered ? "bg-sage-light" : "bg-rust-light",
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-line flex justify-end">
                  <Link
                    to={meta.href}
                    className="inline-flex min-h-10 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] font-semibold text-chalk hover:text-champagne transition-colors"
                  >
                    <span>{examUi.reviewSectionAction}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="wrong-answers-heading">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2
            id="wrong-answers-heading"
            className="font-mono text-xs uppercase tracking-[0.16em] text-graphite"
          >
            {examUi.wrongReviewHeading}
          </h2>
          {reviewLoading && (
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-graphite">
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              {language === "en" ? "Loading review..." : "Memuat pembahasan..."}
            </span>
          )}
        </div>

        {wrongItems.length === 0 ? (
          <div className="border border-sage-light/35 bg-sage-light/10 p-6 text-sm text-sage-light rounded-[10px]">
            {examUi.allCorrectNote}
          </div>
        ) : (
          <div className="space-y-3">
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
                {onRetryReview && (
                  <button
                    type="button"
                    onClick={onRetryReview}
                    className="font-mono uppercase tracking-[0.1em] underline underline-offset-4 hover:text-chalk cursor-pointer"
                  >
                    {language === "en" ? "Retry" : "Coba lagi"}
                  </button>
                )}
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
                  className="border border-line bg-obsidian-surface p-4 sm:p-5 space-y-2.5 rounded-[10px]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0 flex-1">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-graphite">
                        {categoryLabels[question.diagnosticCategory].title}
                      </span>
                      <p
                        className={cn(
                          "text-base font-medium text-chalk",
                          BALINESE_SCRIPT_RE.test(question.prompt) &&
                            "leading-[1.8]",
                        )}
                      >
                        {question.prompt}
                      </p>
                    </div>
                    {question.type === "reading" && (
                      <span
                        className="font-balinese text-2xl text-champagne bg-obsidian border border-line px-3 py-1 rounded-[6px] leading-[1.75] shrink-0"
                        lang="ban"
                      >
                        {question.balinesePrompt}
                      </span>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2 text-xs pt-1">
                    <p className="text-rust-light">
                      <span className="font-mono uppercase tracking-wider mr-1.5">
                        {examUi.yourAnswerLabel}:
                      </span>
                      <span
                        lang={
                          PURE_BALINESE_RE.test(String(userAnswerLabel ?? ""))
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
                    <p className="text-xs text-graphite leading-relaxed border-t border-line pt-2.5">
                      {review.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="pt-6 border-t border-line flex flex-col-reverse sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3">
        <button
          type="button"
          onClick={onRetake}
          className="inline-flex w-full sm:w-auto min-h-11 justify-center items-center gap-2 border border-line bg-obsidian-surface px-5 py-2.5 text-sm font-medium text-chalk hover:border-champagne transition-colors cursor-pointer rounded-[6px]"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>{examUi.retakeExam}</span>
        </button>

        <Link
          to="/"
          state={{ scrollTo: "peta-lontar" }}
          className="inline-flex w-full sm:w-auto min-h-11 justify-center items-center gap-2 bg-chalk px-6 py-2.5 text-sm font-semibold text-obsidian hover:bg-champagne transition-colors rounded-[6px]"
        >
          <span>{examUi.backToLontar}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
