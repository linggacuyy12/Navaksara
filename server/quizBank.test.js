import { describe, expect, it } from "vitest";
import {
  getQuizReview,
  gradeQuizSubmission,
  QUIZ_ANSWER_BANK,
} from "./quizBank.js";

describe("server quizBank", () => {
  it("contains all 23 chapter and final exam questions", () => {
    expect(Object.keys(QUIZ_ANSWER_BANK)).toHaveLength(23);
  });

  it("grades chapter MC questions and returns explanation only when solved", () => {
    const correct = gradeQuizSubmission({
      questionId: "w-q1",
      language: "en",
      selectedOptionIndex: 0,
      mode: "chapter",
    });
    expect(correct.status).toBe(200);
    expect(correct.result?.isCorrect).toBe(true);
    expect(correct.result?.explanation).toContain("plain Wianjana");

    const wrong = gradeQuizSubmission({
      questionId: "w-q1",
      language: "id",
      selectedOptionIndex: 2,
      mode: "chapter",
    });
    expect(wrong.status).toBe(200);
    expect(wrong.result).toEqual({ questionId: "w-q1", isCorrect: false });
  });

  it("never returns explanations mid-exam even when correct", () => {
    const correctExam = gradeQuizSubmission({
      questionId: "fq-1",
      language: "id",
      selectedOptionIndex: 1,
      mode: "exam",
    });
    expect(correctExam.status).toBe(200);
    expect(correctExam.result).toEqual({ questionId: "fq-1", isCorrect: true });

    const wrongExam = gradeQuizSubmission({
      questionId: "fq-1",
      language: "id",
      selectedOptionIndex: 0,
      mode: "exam",
    });
    expect(wrongExam.status).toBe(200);
    expect(wrongExam.result).toEqual({ questionId: "fq-1", isCorrect: false });
  });

  it("strictly enforces period count for carik kalih reading questions", () => {
    const missingPeriod = gradeQuizSubmission({
      questionId: "s-q5",
      language: "id",
      textAnswer: "Sore bapa meli lele",
    });
    expect(missingPeriod.status).toBe(200);
    expect(missingPeriod.result?.isCorrect).toBe(false);

    const withPeriod = gradeQuizSubmission({
      questionId: "s-q5",
      language: "id",
      textAnswer: "Sore bapa meli lele.",
    });
    expect(withPeriod.status).toBe(200);
    expect(withPeriod.result?.isCorrect).toBe(true);

    const extraPeriod = gradeQuizSubmission({
      questionId: "fq-6",
      language: "id",
      textAnswer: "buku dan sate.",
    });
    expect(extraPeriod.status).toBe(200);
    expect(extraPeriod.result?.isCorrect).toBe(false);
  });

  it("grades all 10 new final exam questions in ID and EN", () => {
    const mcAnswers = {
      "fq-1": 1,
      "fq-2": 2,
      "fq-3": 2,
      "fq-4": 0,
      "fq-5": 2,
    };
    for (const [id, idx] of Object.entries(mcAnswers)) {
      const res = gradeQuizSubmission({
        questionId: id,
        selectedOptionIndex: idx,
        mode: "exam",
      });
      expect(res.result?.isCorrect).toBe(true);
    }

    expect(
      gradeQuizSubmission({
        questionId: "fq-6",
        textAnswer: "buku dan sate",
        mode: "exam",
      }).result?.isCorrect,
    ).toBe(true);
    expect(
      gradeQuizSubmission({
        questionId: "fq-6",
        textAnswer: "buku and sate",
        mode: "exam",
      }).result?.isCorrect,
    ).toBe(true);
    expect(
      gradeQuizSubmission({
        questionId: "fq-7",
        textAnswer: "kursi dan yéh",
        mode: "exam",
      }).result?.isCorrect,
    ).toBe(true);
    expect(
      gradeQuizSubmission({
        questionId: "fq-7",
        textAnswer: "kursi and yeh",
        mode: "exam",
      }).result?.isCorrect,
    ).toBe(true);
    expect(
      gradeQuizSubmission({
        questionId: "fq-8",
        textAnswer: "ibu meli biyu.",
        mode: "exam",
      }).result?.isCorrect,
    ).toBe(true);
    expect(
      gradeQuizSubmission({
        questionId: "fq-9",
        textAnswer: "di balé gedé.",
        mode: "exam",
      }).result?.isCorrect,
    ).toBe(true);
    expect(
      gradeQuizSubmission({
        questionId: "fq-10",
        textAnswer: "bapa ngaba kopi di gelas.",
        mode: "exam",
      }).result?.isCorrect,
    ).toBe(true);
  });

  it("returns localized review map for completed exam review", () => {
    const idReview = getQuizReview({
      questionIds: ["fq-1", "fq-6", "fq-10"],
      language: "id",
    });
    expect(idReview.status).toBe(200);
    expect(idReview.result?.items["fq-1"]).toMatchObject({
      type: "multiple-choice",
      correctIndex: 1,
    });
    expect(idReview.result?.items["fq-6"].correctAnswer).toBe("buku dan sate");

    const enReview = getQuizReview({
      questionIds: ["fq-6", "fq-7"],
      language: "en",
    });
    expect(enReview.result?.items["fq-6"].correctAnswer).toBe("buku and sate");
    expect(enReview.result?.items["fq-7"].correctAnswer).toBe("kursi and yeh");
  });

  it("returns 404 for unknown questionId and 400 for invalid inputs", () => {
    expect(
      gradeQuizSubmission({ questionId: "unknown-q", selectedOptionIndex: 0 })
        .status,
    ).toBe(404);
    expect(
      gradeQuizSubmission({ questionId: "w-q3", textAnswer: "   " }).status,
    ).toBe(400);
    expect(
      gradeQuizSubmission({ questionId: "w-q1", selectedOptionIndex: 4 })
        .status,
    ).toBe(400);
    expect(getQuizReview({ questionIds: "not-an-array" }).status).toBe(400);
  });
});
