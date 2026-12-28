/**
 * Validate a quiz answer against the server-side answer bank.
 * Answer keys are never bundled into client code.
 */
export async function checkQuizAnswer(payload) {
  const response = await fetch("/api/quiz/check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? `Quiz validation failed (${response.status})`);
  }
  return await response.json();
}

export async function fetchQuizReview({ questionIds, language = "id" }) {
  const response = await fetch("/api/quiz/review", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ questionIds, language }),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? `Quiz review failed (${response.status})`);
  }
  return await response.json();
}

/**
 * Normalize transliteration answers ignoring accents, casing, and extra spaces
 * while keeping Latin periods (.) and commas (,) for punctuation checks.
 */
export function normalizeAnswer(value) {
  const normalized = String(value ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[!?;:'"()[\]\-᭞᭟]/g, " ")
    .replace(/\s*([.,])\s*/g, "$1 ")
    .replace(/\s+/g, " ")
    .trim();

  return /[a-z0-9]/.test(normalized) ? normalized : "";
}

function getRandomUnit() {
  if (
    typeof globalThis !== "undefined" &&
    globalThis.crypto &&
    typeof globalThis.crypto.getRandomValues === "function"
  ) {
    const buffer = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buffer);
    return buffer[0] / 0x100000000;
  }
  return Math.random();
}

export function shuffleQuestions(items, rng = getRandomUnit) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function orderQuestionsByIds(questions, ids) {
  if (!Array.isArray(ids) || ids.length !== questions.length) {
    return [...questions];
  }
  const byId = new Map();
  for (const question of questions) {
    byId.set(question.id, question);
  }
  const ordered = [];
  for (const id of ids) {
    const found = byId.get(id);
    if (!found) return [...questions];
    ordered.push(found);
  }
  return ordered;
}

export function createInitialAttemptState() {
  return {
    attempts: 0,
    isSolved: false,
    wrongOptionIndices: [],
    lastWrongNormalized: null,
    firstWrongAnswer: null,
  };
}

const VALID_DIAGNOSTIC_CATEGORIES = new Set(["wianjana", "suara", "tengenan"]);

function sanitizeSingleRecord(entry) {
  if (!entry || typeof entry !== "object") return null;
  if (typeof entry.questionId !== "string" || !entry.questionId) return null;
  if (
    typeof entry.diagnosticCategory !== "string" ||
    !VALID_DIAGNOSTIC_CATEGORIES.has(entry.diagnosticCategory)
  ) {
    return null;
  }
  if (typeof entry.isCorrect !== "boolean") return null;
  if (typeof entry.userAnswer !== "string") return null;

  const attempts =
    typeof entry.attempts === "number" &&
    Number.isFinite(entry.attempts) &&
    entry.attempts >= 1
      ? Math.floor(entry.attempts)
      : entry.isCorrect
        ? 1
        : 2;

  const record = {
    questionId: entry.questionId,
    diagnosticCategory: entry.diagnosticCategory,
    isCorrect: entry.isCorrect,
    attempts,
    userAnswer: entry.userAnswer,
  };

  if (
    typeof entry.selectedOptionIndex === "number" &&
    Number.isInteger(entry.selectedOptionIndex)
  ) {
    record.selectedOptionIndex = entry.selectedOptionIndex;
  }

  return record;
}

export function sanitizeQuizRecords(raw) {
  if (!Array.isArray(raw)) return undefined;
  const cleaned = raw.map(sanitizeSingleRecord).filter((rec) => rec !== null);
  return cleaned.length > 0 ? cleaned : undefined;
}

const QUIZ_DRAFT_PREFIX = "navaksara_quiz_draft_v1_";

function isValidAttemptState(raw) {
  if (!raw || typeof raw !== "object") return false;
  if (
    typeof raw.attempts !== "number" ||
    !Number.isInteger(raw.attempts) ||
    raw.attempts < 0
  ) {
    return false;
  }
  if (typeof raw.isSolved !== "boolean") return false;
  if (
    !Array.isArray(raw.wrongOptionIndices) ||
    !raw.wrongOptionIndices.every(
      (n) => typeof n === "number" && Number.isInteger(n) && n >= 0,
    )
  ) {
    return false;
  }
  if (
    raw.lastWrongNormalized !== null &&
    typeof raw.lastWrongNormalized !== "string"
  ) {
    return false;
  }
  if (
    raw.firstWrongAnswer !== null &&
    typeof raw.firstWrongAnswer !== "string"
  ) {
    return false;
  }
  if (
    raw.firstWrongOptionIndex !== undefined &&
    (typeof raw.firstWrongOptionIndex !== "number" ||
      !Number.isInteger(raw.firstWrongOptionIndex))
  ) {
    return false;
  }
  return true;
}

export function isValidQuizDraft(raw, questions) {
  if (!raw || typeof raw !== "object") return false;
  if (!Array.isArray(raw.questionIds)) return false;
  if (raw.questionIds.length !== questions.length) return false;
  const expectedIds = new Set(questions.map((q) => q.id));
  const seenIds = new Set();
  for (const id of raw.questionIds) {
    if (typeof id !== "string" || !expectedIds.has(id) || seenIds.has(id)) {
      return false;
    }
    seenIds.add(id);
  }
  if (seenIds.size !== questions.length) return false;
  if (
    typeof raw.currentIndex !== "number" ||
    !Number.isInteger(raw.currentIndex) ||
    raw.currentIndex < 0 ||
    raw.currentIndex >= questions.length
  ) {
    return false;
  }
  if (
    raw.selectedOption !== null &&
    (typeof raw.selectedOption !== "number" ||
      !Number.isInteger(raw.selectedOption) ||
      raw.selectedOption < 0)
  ) {
    return false;
  }
  if (typeof raw.readingInput !== "string") return false;
  if (!isValidAttemptState(raw.attemptState)) return false;
  if (!Array.isArray(raw.records)) return false;
  if (raw.records.some((r) => sanitizeSingleRecord(r) === null)) return false;
  return true;
}

export function loadQuizDraft(draftKey, questions) {
  try {
    const raw = window.sessionStorage.getItem(`${QUIZ_DRAFT_PREFIX}${draftKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!isValidQuizDraft(parsed, questions)) return null;
    return {
      ...parsed,
      records: parsed.records
        .map(sanitizeSingleRecord)
        .filter((rec) => rec !== null),
    };
  } catch {
    return null;
  }
}

export function saveQuizDraft(draftKey, draft) {
  try {
    window.sessionStorage.setItem(
      `${QUIZ_DRAFT_PREFIX}${draftKey}`,
      JSON.stringify(draft),
    );
  } catch {
    // Ignore storage quota or privacy mode errors.
  }
}

export function clearQuizDraft(draftKey) {
  try {
    window.sessionStorage.removeItem(`${QUIZ_DRAFT_PREFIX}${draftKey}`);
  } catch {
    // Ignore storage quota or privacy mode errors.
  }
}
