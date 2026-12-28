import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  computeOverallProgress,
  DEFAULT_LEARNING_STATE,
  LEARNING_STORAGE_KEY,
  LEGACY_LEARNING_STORAGE_KEYS,
  mergeChapterCompletion,
  mergeQuizScore,
  parseStoredLearningState,
} from "@/lib/learningProgress";

const LearningContext = createContext(undefined);

function readStoredLearningState() {
  try {
    const rawPrimary = window.localStorage.getItem(LEARNING_STORAGE_KEY);
    if (rawPrimary !== null) {
      return parseStoredLearningState(rawPrimary);
    }
    for (const legacyKey of LEGACY_LEARNING_STORAGE_KEYS) {
      const rawLegacy = window.localStorage.getItem(legacyKey);
      if (rawLegacy !== null) {
        return parseStoredLearningState(null, rawLegacy);
      }
    }
    return DEFAULT_LEARNING_STATE;
  } catch {
    return DEFAULT_LEARNING_STATE;
  }
}

export function LearningProvider({ children }) {
  const [state, setState] = useState(() => readStoredLearningState());

  useEffect(() => {
    try {
      const toPersist = {
        selectedLevel: state.selectedLevel,
        completedChapters: state.completedChapters,
        quizScores: state.quizScores,
      };
      window.localStorage.setItem(
        LEARNING_STORAGE_KEY,
        JSON.stringify(toPersist),
      );
    } catch {
      // Ignore storage quota or privacy mode errors.
    }
  }, [state.selectedLevel, state.completedChapters, state.quizScores]);

  const setSelectedLevel = useCallback((level) => {
    setState((prev) => ({
      ...prev,
      selectedLevel: level,
    }));
  }, []);

  const markChapterCompleted = useCallback((chapterId) => {
    setState((prev) => mergeChapterCompletion(prev, chapterId));
  }, []);

  const saveQuizScore = useCallback((chapterId, score, total, records) => {
    setState((prev) =>
      mergeQuizScore(prev, chapterId, score, total, undefined, records),
    );
  }, []);

  const setExamActive = useCallback((active) => {
    setState((prev) =>
      prev.isExamActive === active ? prev : { ...prev, isExamActive: active },
    );
  }, []);

  const isChapterCompleted = useCallback(
    (chapterId) => state.completedChapters.includes(chapterId),
    [state.completedChapters],
  );

  const resetProgress = useCallback(() => {
    setState(DEFAULT_LEARNING_STATE);
  }, []);

  const overallProgress = useMemo(
    () => computeOverallProgress(state.completedChapters),
    [state.completedChapters],
  );

  const value = useMemo(
    () => ({
      ...state,
      setSelectedLevel,
      markChapterCompleted,
      saveQuizScore,
      setExamActive,
      isChapterCompleted,
      resetProgress,
      overallProgress,
    }),
    [
      state,
      setSelectedLevel,
      markChapterCompleted,
      saveQuizScore,
      setExamActive,
      isChapterCompleted,
      resetProgress,
      overallProgress,
    ],
  );

  return (
    <LearningContext.Provider value={value}>
      {children}
    </LearningContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLearning() {
  const context = useContext(LearningContext);
  if (!context) {
    throw new Error("useLearning must be used within a LearningProvider");
  }
  return context;
}
