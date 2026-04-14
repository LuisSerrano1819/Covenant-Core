
export interface ScriptureEntry {
  id: string;
  reference: string;
  text: string;
  notes?: string;
  labels: string[];
  concepts: string[];
  createdAt: number;
}

export interface QuizAttempt {
  id: string;
  timestamp: number;
  score: number;
  totalQuestions: number;
  details: {
    question: string;
    userAnswer: string;
    correctAnswer: string;
    isCorrect: boolean;
    concept: string;
  }[];
}
