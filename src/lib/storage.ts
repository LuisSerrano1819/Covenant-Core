
import { ScriptureEntry, QuizAttempt } from '@/types/scriptures';

const SCRIPTURES_KEY = 'covenant_core_scriptures';
const QUIZ_HISTORY_KEY = 'covenant_core_quiz_history';

export const getScriptures = (): ScriptureEntry[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(SCRIPTURES_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const saveScripture = (entry: ScriptureEntry) => {
  const current = getScriptures();
  const updated = [...current, entry];
  localStorage.setItem(SCRIPTURES_KEY, JSON.stringify(updated));
};

export const updateScripture = (updatedEntry: ScriptureEntry) => {
  const current = getScriptures();
  const updated = current.map(s => s.id === updatedEntry.id ? updatedEntry : s);
  localStorage.setItem(SCRIPTURES_KEY, JSON.stringify(updated));
};

export const deleteScripture = (id: string) => {
  const current = getScriptures();
  const updated = current.filter(s => s.id !== id);
  localStorage.setItem(SCRIPTURES_KEY, JSON.stringify(updated));
};

export const getQuizHistory = (): QuizAttempt[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(QUIZ_HISTORY_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const saveQuizAttempt = (attempt: QuizAttempt) => {
  const current = getQuizHistory();
  const updated = [attempt, ...current];
  localStorage.setItem(QUIZ_HISTORY_KEY, JSON.stringify(updated));
};
