export interface StudentDashboard {
  scoreHistory: Array<{
    attemptId: number;
    title: string;
    score: number;
    totalCorrect: number;
    totalQuestions: number;
    avgResponseTimeSeconds: number;
    completedAt: string;
  }>;
  accuracy: number;
  averageResponseTimeSeconds: number;
  improvementGraph: Array<{
    label: string;
    score: number;
    completedAt: string;
  }>;
  upcomingQuizzes: Array<{
    id: number;
    title: string;
    subject: string;
    available_from: string;
    available_until: string;
  }>;
}

export interface TeacherDashboard {
  quizPerformance: Array<{
    id: number;
    title: string;
    subject: string;
    attempts_count: number;
    average_score: number | null;
    completed_attempts: number;
  }>;
  difficultyStats: Array<{
    quizId: number;
    difficulty: string;
    responsesCount: number;
    accuracyPercentage: number;
  }>;
  recentAttempts: Array<{
    id: number;
    student_name: string;
    title: string;
    score: number;
    completed_at: string;
  }>;
}

export interface NotificationItem {
  id: number;
  type: "reminder" | "result";
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}
