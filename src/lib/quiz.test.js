import { describe, expect, it } from "vitest";
import {
  createInitialAttemptState,
  isValidQuizDraft,
  normalizeAnswer,
  orderQuestionsByIds,
  sanitizeQuizRecords,
  shuffleQuestions,
} from "./quiz";

describe("client quiz helpers", () => {
  it("normalizes accents and whitespace while preserving periods and commas", () => {
    expect(normalizeAnswer("Soré  bapa,  meli lélé.")).toBe(
      "sore bapa, meli lele.",
    );
    expect(normalizeAnswer("... ,")).toBe("");
    expect(normalizeAnswer("ᬓᬘ.")).toBe("");
  });

  it("shuffles deterministically and reorders by ids", () => {
    const items = [{ id: "a" }, { id: "b" }, { id: "c" }];
    const shuffled = shuffleQuestions(items, () => 0);
    expect(shuffled.map((i) => i.id)).toEqual(["b", "c", "a"]);
    expect(
      orderQuestionsByIds(items, ["c", "a", "b"]).map((i) => i.id),
    ).toEqual(["c", "a", "b"]);
  });

  it("sanitizes stored records and validates drafts", () => {
    expect(
      sanitizeQuizRecords([
        {
          questionId: "fq-1",
          diagnosticCategory: "wianjana",
          isCorrect: true,
          userAnswer: "bapa dan nyama",
        },
        { bad: true },
      ]),
    ).toEqual([
      {
        questionId: "fq-1",
        diagnosticCategory: "wianjana",
        isCorrect: true,
        attempts: 1,
        userAnswer: "bapa dan nyama",
      },
    ]);

    const questions = [{ id: "q1" }, { id: "q2" }];
    const validDraft = {
      questionIds: ["q2", "q1"],
      currentIndex: 0,
      selectedOption: null,
      readingInput: "",
      attemptState: createInitialAttemptState(),
      records: [],
    };
    expect(isValidQuizDraft(validDraft, questions)).toBe(true);
    expect(
      isValidQuizDraft({ ...validDraft, questionIds: ["q1", "q1"] }, questions),
    ).toBe(false);
  });
});
