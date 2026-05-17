export type Difficulty = "easy" | "medium" | "hard";
export type QuizAvailabilityStatus = "available" | "upcoming" | "closed";

export interface QuizQuestion {
  id: number;
  quizId: number;
  difficulty: Difficulty;
  questionText: string;
  options: string[];
  correctAnswer?: string;
  orderIndex?: number;
}

export interface QuizSummary {
  id: number;
  title: string;
  subject: string;
  durationMinutes: number;
  availableFrom: string | null;
  availableUntil: string | null;
  questionCount?: number;
  attemptCount?: number;
  createdByName?: string;
  availabilityStatus?: QuizAvailabilityStatus;
  canStart?: boolean;
}

export interface QuizDetail extends QuizSummary {
  questions: QuizQuestion[];
}

export interface QuestionImportResult {
  message: string;
  importedCount: number;
  filesProcessed: number;
  questions: QuizQuestion[];
}

export interface AttemptStartResponse {
  attemptId: number;
  currentDifficulty: Difficulty;
  remainingSeconds: number;
  question: QuizQuestion;
}

export interface AnswerResponse {
  isCorrect: boolean;
  score: number;
  nextDifficulty: Difficulty;
  nextQuestion: QuizQuestion | null;
  attemptCompleted: boolean;
}