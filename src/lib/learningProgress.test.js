import { describe, expect, it } from "vitest";
import { buildQuizScoreRecord, computeOverallProgress, computePercentage, dedupeQuizRecords, DEFAULT_LEARNING_STATE, mergeChapterCompletion, mergeQuizScore, parseStoredLearningState } from "./learningProgress";
describe("learningProgress", () => {
	it("returns 0% for a brand-new user with empty LocalStorage", () => {
		const state = parseStoredLearningState(null);
		expect(state).toEqual(DEFAULT_LEARNING_STATE);
		expect(computeOverallProgress(state.completedChapters)).toBe(0);
	});
	it("computes accurate percentage for partially completed chapters", () => {
		let state = DEFAULT_LEARNING_STATE;
		state = mergeChapterCompletion(state, 1);
		state = mergeChapterCompletion(state, 2);
		expect(state.completedChapters).toEqual([1, 2]);
		expect(computeOverallProgress(state.completedChapters)).toBe(50);
	});
	it("caps at 100% for fully completed chapters and does not duplicate on repeated completion", () => {
		let state = DEFAULT_LEARNING_STATE;
		state = mergeChapterCompletion(state, 1);
		state = mergeChapterCompletion(state, 2);
		state = mergeChapterCompletion(state, 3);
		state = mergeChapterCompletion(state, 4);
		// Repeat completions
		state = mergeChapterCompletion(state, 1);
		state = mergeQuizScore(state, 2, 5, 5);
		state = mergeQuizScore(state, 2, 5, 5);
		expect(state.completedChapters).toEqual([
			1,
			2,
			3,
			4
		]);
		expect(computeOverallProgress(state.completedChapters)).toBe(100);
		expect(state.quizScores[2]?.percentage).toBe(100);
	});
	it("produces identical state and percentages across repeated reloads/hydrations", () => {
		const initial = mergeQuizScore(mergeChapterCompletion(DEFAULT_LEARNING_STATE, 1), 2, 4, 5, "2026-12-27T00:00:00.000Z");
		const serialized = JSON.stringify(initial);
		const hydrated1 = parseStoredLearningState(serialized);
		const hydrated2 = parseStoredLearningState(JSON.stringify(hydrated1));
		expect(hydrated1).toEqual(hydrated2);
		expect(computeOverallProgress(hydrated2.completedChapters)).toBe(50);
		expect(hydrated2.quizScores[2]?.percentage).toBe(80);
	});
	it("replaces rather than accumulates quiz scores and clamps out-of-range stored values", () => {
		const corruptedJson = JSON.stringify({
			selectedLevel: "beginner",
			completedChapters: [
				1,
				1,
				2,
				99,
				"invalid"
			],
			quizScores: {
				"1": {
					score: 12,
					total: 5,
					percentage: 240,
					updatedAt: "2026-12-20T00:00:00.000Z"
				},
				"2": {
					score: -3,
					total: 5,
					percentage: -60,
					updatedAt: "2026-12-20T00:00:00.000Z"
				}
			}
		});
		const parsed = parseStoredLearningState(corruptedJson);
		expect(parsed.completedChapters).toEqual([1, 2]);
		expect(computeOverallProgress(parsed.completedChapters)).toBe(50);
		expect(parsed.quizScores[1]?.score).toBe(5);
		expect(parsed.quizScores[1]?.percentage).toBe(100);
		expect(parsed.quizScores[2]?.score).toBe(0);
		expect(parsed.quizScores[2]?.percentage).toBe(0);
		// Updating chapter 1 score replaces instead of adding
		const updated = mergeQuizScore(parsed, 1, 3, 5);
		expect(updated.quizScores[1]?.score).toBe(3);
		expect(updated.quizScores[1]?.percentage).toBe(60);
	});
	it("migrates legacy LocalStorage schema safely without losing valid progress", () => {
		const legacyJson = JSON.stringify({
			selectedLevel: "explorer",
			completedChapters: [1, 3],
			quizScores: { "3": {
				score: 4,
				total: 4
			} }
		});
		const migrated = parseStoredLearningState(null, legacyJson);
		expect(migrated.selectedLevel).toBe("explorer");
		expect(migrated.completedChapters).toEqual([1, 3]);
		expect(migrated.quizScores[3]?.percentage).toBe(100);
		expect(computeOverallProgress(migrated.completedChapters)).toBe(50);
	});
	it("handles corrupted JSON gracefully without crashing", () => {
		const state = parseStoredLearningState("{not-valid-json");
		expect(state).toEqual(DEFAULT_LEARNING_STATE);
		expect(computeOverallProgress(state.completedChapters)).toBe(0);
	});
	it("deduplicates quiz answer records by questionId and filters to active questions", () => {
		const deduped = dedupeQuizRecords([
			{
				questionId: "q1",
				isCorrect: true
			},
			{
				questionId: "q1",
				isCorrect: false
			},
			{
				questionId: "q2",
				isCorrect: true
			},
			{
				questionId: "stale-q",
				isCorrect: true
			}
		], new Set(["q1", "q2"]));
		expect(deduped).toEqual([{
			questionId: "q1",
			isCorrect: false
		}, {
			questionId: "q2",
			isCorrect: true
		}]);
		expect(computePercentage(deduped.filter((r) => r.isCorrect).length, 2)).toBe(50);
		expect(buildQuizScoreRecord(10, 4).percentage).toBe(100);
	});
	it("persists and sanitizes per-question records inside quizScores", () => {
		const sampleRecords = [
			{
				questionId: "fq-1",
				diagnosticCategory: "wianjana",
				isCorrect: true,
				attempts: 1,
				userAnswer: "bapa dan nyama",
				selectedOptionIndex: 1
			},
			{
				questionId: "bad",
				diagnosticCategory: "invalid",
				isCorrect: true,
				userAnswer: "x"
			}
		];
		const state = mergeQuizScore(DEFAULT_LEARNING_STATE, 4, 1, 1, "2026-12-28T00:00:00.000Z", sampleRecords);
		const hydrated = parseStoredLearningState(JSON.stringify(state));
		expect(hydrated.quizScores[4]?.records).toEqual([sampleRecords[0]]);
	});
});
