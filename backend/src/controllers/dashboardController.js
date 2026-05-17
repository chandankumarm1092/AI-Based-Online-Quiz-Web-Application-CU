const pool = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

const getStudentDashboard = asyncHandler(async (req, res) => {
  const [scoreHistory] = await pool.execute(
    `SELECT a.id, q.title, a.score, a.total_correct, a.total_questions,
            a.avg_response_time_seconds, a.completed_at
     FROM attempts a
     JOIN quizzes q ON q.id = a.quiz_id
     WHERE a.user_id = ? AND a.status IN ('completed', 'expired')
     ORDER BY a.completed_at ASC`,
    [req.user.id]
  );

  const [summaryRows] = await pool.execute(
    `SELECT COUNT(*) AS total_responses,
            SUM(CASE WHEN r.is_correct THEN 1 ELSE 0 END) AS total_correct,
            AVG(r.response_time_seconds) AS avg_response_time
     FROM responses r
     JOIN attempts a ON a.id = r.attempt_id
     WHERE a.user_id = ?`,
    [req.user.id]
  );

  const [upcomingQuizzes] = await pool.execute(
    `SELECT id, title, subject, available_from, available_until
     FROM quizzes
     WHERE available_from IS NOT NULL AND available_from >= NOW()
     ORDER BY available_from ASC
     LIMIT 5`
  );

  const summary = summaryRows[0];
  const totalResponses = Number(summary.total_responses || 0);
  const totalCorrect = Number(summary.total_correct || 0);

  res.json({
    scoreHistory: scoreHistory.map((item) => ({
      attemptId: item.id,
      title: item.title,
      score: Number(item.score),
      totalCorrect: item.total_correct,
      totalQuestions: item.total_questions,
      avgResponseTimeSeconds: Number(item.avg_response_time_seconds),
      completedAt: item.completed_at
    })),
    accuracy: totalResponses ? Number(((totalCorrect / totalResponses) * 100).toFixed(2)) : 0,
    averageResponseTimeSeconds: totalResponses
      ? Number(Number(summary.avg_response_time || 0).toFixed(2))
      : 0,
    improvementGraph: scoreHistory.map((item) => ({
      label: item.title,
      score: Number(item.score),
      completedAt: item.completed_at
    })),
    upcomingQuizzes
  });
});

const getTeacherDashboard = asyncHandler(async (req, res) => {
  const [quizPerformance] = await pool.execute(
    `SELECT q.id, q.title, q.subject,
            COUNT(DISTINCT a.id) AS attempts_count,
            AVG(a.score) AS average_score,
            COUNT(DISTINCT CASE WHEN a.status = 'completed' THEN a.id END) AS completed_attempts
     FROM quizzes q
     LEFT JOIN attempts a ON a.quiz_id = q.id
     WHERE q.created_by = ?
     GROUP BY q.id
     ORDER BY q.created_at DESC`,
    [req.user.id]
  );

  const [difficultyStats] = await pool.execute(
    `SELECT ques.quiz_id, ques.difficulty,
            COUNT(r.id) AS responses_count,
            AVG(CASE WHEN r.is_correct THEN 1 ELSE 0 END) * 100 AS accuracy_percentage
     FROM questions ques
     JOIN quizzes q ON q.id = ques.quiz_id
     LEFT JOIN responses r ON r.question_id = ques.id
     WHERE q.created_by = ?
     GROUP BY ques.quiz_id, ques.difficulty
     ORDER BY ques.quiz_id ASC`,
    [req.user.id]
  );

  const [recentAttempts] = await pool.execute(
    `SELECT a.id, u.name AS student_name, q.title, a.score, a.completed_at
     FROM attempts a
     JOIN quizzes q ON q.id = a.quiz_id
     JOIN users u ON u.id = a.user_id
     WHERE q.created_by = ? AND a.status IN ('completed', 'expired')
     ORDER BY a.completed_at DESC
     LIMIT 10`,
    [req.user.id]
  );

  res.json({
    quizPerformance,
    difficultyStats: difficultyStats.map((row) => ({
      quizId: row.quiz_id,
      difficulty: row.difficulty,
      responsesCount: Number(row.responses_count),
      accuracyPercentage: Number(Number(row.accuracy_percentage || 0).toFixed(2))
    })),
    recentAttempts
  });
});

module.exports = {
  getStudentDashboard,
  getTeacherDashboard
};
