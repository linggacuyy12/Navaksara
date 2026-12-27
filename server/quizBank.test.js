import { describe, expect, it } from "vitest";
import { gradeQuizSubmission, QUIZ_ANSWER_BANK } from "./quizBank.js";

describe("server quizBank", () => {
  it("contains all 23 chapter and final exam questions", () => {
    expect(Object.keys(QUIZ_ANSWER_BANK)).toHaveLength(23);
  });

  it("grades multiple-choice questions accurately and returns localized explanation", () => {
    const correct = gradeQuizSubmission({
      questionId: "w-q1",
      language: "en",
      selectedOptionIndex: 0,
    });
    expect(correct.status).toBe(200);
    expect(correct.result?.isCorrect).toBe(true);
    expect(correct.result?.correctIndex).toBe(0);
    expect(correct.result?.explanation).toBeTruthy();

    const wrong = gradeQuizSubmission({
      questionId: "w-q1",
      language: "id",
      selectedOptionIndex: 2,
    });
    expect(wrong.status).toBe(200);
    expect(wrong.result?.isCorrect).toBe(false);
    expect(wrong.result?.correctIndex).toBe(0);
  });

  it("grades reading questions with diacritic and punctuation normalization", () => {
    const res = gradeQuizSubmission({
      questionId: "s-q5",
      language: "id",
      textAnswer: "Sore bapa meli lele",
    });
    expect(res.status).toBe(200);
    expect(res.result?.isCorrect).toBe(true);
    expect(res.result?.correctAnswer).toBe("Soré bapa meli lélé.");
  });

  it("returns 404 for unknown questionId and 400 for empty reading answer", () => {
    expect(
      gradeQuizSubmission({ questionId: "unknown-q", selectedOptionIndex: 0 }).status,
    ).toBe(404);
    expect(
      gradeQuizSubmission({ questionId: "w-q3", textAnswer: "   " }).status,
    ).toBe(400);
  });
});
