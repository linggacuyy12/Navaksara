export const LEARNING_STORAGE_KEY = "navaksara_learning_state_v2";
export const LEGACY_LEARNING_STORAGE_KEYS = ["navaksara_learning_state_v1", "navaksara_learning_state"];
export const VALID_CHAPTER_IDS = [
	1,
	2,
	3,
	4
];
export const TOTAL_CHAPTERS = VALID_CHAPTER_IDS.length;
export const DEFAULT_LEARNING_STATE = {
	selectedLevel: null,
	completedChapters: [],
	quizScores: {},
	isExamActive: false
};
export function isValidUserLevel(value) {
	return value === "beginner" || value === "intermediate" || value === "explorer";
}
export function isValidChapterId(value) {
	return value === 1 || value === 2 || value === 3 || value === 4;
}
function toFiniteNonNegativeInt(value) {
	if (typeof value !== "number" || !Number.isFinite(value)) return 0;
	return Math.max(0, Math.round(value));
}
/**
* Single source of truth for percentage calculation (always bounded to 0..100).
*/
export function computePercentage(numerator, denominator) {
	if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) {
		return 0;
	}
	const clampedNumerator = Math.min(Math.max(0, numerator), denominator);
	return Math.round(clampedNumerator / denominator * 100);
}
/**
* Build a validated, self-consistent QuizScoreRecord where `score <= total`
* and `percentage` is always derived from `score / total`.
*/
export function buildQuizScoreRecord(score, total, updatedAt = new Date().toISOString()) {
	const safeTotal = toFiniteNonNegativeInt(total);
	const rawScore = toFiniteNonNegativeInt(score);
	const safeScore = safeTotal > 0 ? Math.min(rawScore, safeTotal) : 0;
	return {
		score: safeScore,
		total: safeTotal,
		percentage: computePercentage(safeScore, safeTotal),
		updatedAt: typeof updatedAt === "string" ? updatedAt : ""
	};
}
/**
* Normalize and deduplicate a list of chapter IDs to valid unique chapters [1..4].
*/
export function normalizeCompletedChapters(chapters) {
	if (!Array.isArray(chapters)) return [];
	const unique = new Set();
	for (const item of chapters) {
		const numeric = typeof item === "string" ? Number(item) : item;
		if (isValidChapterId(numeric)) {
			unique.add(numeric);
		}
	}
	return Array.from(unique).sort((a, b) => a - b);
}
/**
* Compute overall learning progress (0..100) from unique valid completed chapters.
*/
export function computeOverallProgress(completedChapters) {
	const validUnique = normalizeCompletedChapters(completedChapters);
	return computePercentage(validUnique.length, TOTAL_CHAPTERS);
}
/**
* Deduplicate quiz answer records by `questionId` (preserving latest entry per question)
* and optionally restrict to active `validQuestionIds` so switching language or
* re-submitting never double-counts questions.
*/
export function dedupeQuizRecords(records, validQuestionIds) {
	const byId = new Map();
	for (const record of records) {
		if (!record || typeof record.questionId !== "string") continue;
		if (validQuestionIds && !validQuestionIds.has(record.questionId)) continue;
		byId.set(record.questionId, record);
	}
	return Array.from(byId.values());
}
/**
* Parse and reconcile persisted learning state from JSON string(s).
* Safely handles corrupted JSON, legacy v1 keys, duplicate chapter IDs,
* and out-of-range scores/percentages.
*/
export function parseStoredLearningState(rawPrimary, rawLegacy) {
	const source = rawPrimary ?? rawLegacy;
	if (!source) return DEFAULT_LEARNING_STATE;
	try {
		const parsed = JSON.parse(source);
		if (!parsed || typeof parsed !== "object") {
			return DEFAULT_LEARNING_STATE;
		}
		const selectedLevel = isValidUserLevel(parsed.selectedLevel) ? parsed.selectedLevel : null;
		const completedSet = new Set(normalizeCompletedChapters(parsed.completedChapters));
		const quizScores = {};
		if (parsed.quizScores && typeof parsed.quizScores === "object") {
			const rawScores = parsed.quizScores;
			for (const id of VALID_CHAPTER_IDS) {
				const entry = rawScores[String(id)];
				if (entry && typeof entry === "object" && typeof entry.score === "number" && typeof entry.total === "number") {
					const rec = entry;
					quizScores[id] = buildQuizScoreRecord(rec.score, rec.total, rec.updatedAt);
					if (quizScores[id].total > 0) {
						completedSet.add(id);
					}
				}
			}
		}
		return {
			selectedLevel,
			completedChapters: Array.from(completedSet).sort((a, b) => a - b),
			quizScores,
			isExamActive: false
		};
	} catch {
		return DEFAULT_LEARNING_STATE;
	}
}
export function mergeChapterCompletion(prev, chapterId) {
	if (!isValidChapterId(chapterId) || prev.completedChapters.includes(chapterId)) {
		return prev;
	}
	return {
		...prev,
		completedChapters: [...prev.completedChapters, chapterId].sort((a, b) => a - b)
	};
}
export function mergeQuizScore(prev, chapterId, score, total, updatedAt = new Date().toISOString()) {
	if (!isValidChapterId(chapterId)) return prev;
	const nextRecord = buildQuizScoreRecord(score, total, updatedAt);
	const nextCompleted = prev.completedChapters.includes(chapterId) ? prev.completedChapters : [...prev.completedChapters, chapterId].sort((a, b) => a - b);
	return {
		...prev,
		completedChapters: nextCompleted,
		quizScores: {
			...prev.quizScores,
			[chapterId]: nextRecord
		}
	};
}
