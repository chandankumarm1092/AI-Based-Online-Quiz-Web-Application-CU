const pool = require("../config/db");
const { DIFFICULTIES } = require("./adaptiveService");
const { summarizeResponses } = require("../utils/scoring");
const { normalizeOptions } = require("../utils/questionOptions");

function normalizeQuestion(row) {
  return {
    id: row.id,
    quizId: row.quiz_id,
    difficulty: row.difficulty,
    questionText: row.question_text,
    options: normalizeOptions(row.options)
  };
}

function difficultyPriority(preferredDifficulty) {
  const preferredIndex = DIFFICULTIES.includes(preferredDifficulty)
    ? DIFFICULTIES.indexOf(preferredDifficulty)
    : 1;

  return [...DIFFICULTIES].sort((left, right) => {
    return (
      Math.abs(DIFFICULTIES.indexOf(left) - preferredIndex) -
      Math.abs(DIFFICULTIES.indexOf(right) - preferredIndex)
    );
  });
}

async function findNextQuestion({ quizId, excludedQuestionIds, preferredDifficulty }) {
  const difficulties = difficultyPriority(preferredDifficulty);

  for (const difficulty of difficulties) {
    const params = [quizId, difficulty];
    let query = `
      SELECT id, quiz_id, difficulty, question_text, options
      FROM questions
      WHERE quiz_id = ?
        AND difficulty = ?
    `;

    if (excludedQuestionIds.length) {
      query += ` AND id NOT IN (${excludedQuestionIds.map(() => "?").join(", ")})`;
      params.push(...excludedQuestionIds);
    }

    query += " ORDER BY order_index ASC, id ASC LIMIT 1";

    const [questions] = await pool.execute(query, params);
    if (questions.length) {
      return normalizeQuestion(questions[0]);
    }
  }

  return null;
}

async function getAttemptResponses(attemptId) {
  const [responses] = await pool.execute(
    `SELECT id, question_id, selected_answer, is_correct, response_time_seconds
     FROM responses
     WHERE attempt_id = ?
     ORDER BY answered_at ASC, id ASC`,
    [attemptId]
  );

  return responses;
}

async function finalizeAttempt(attemptId, status = "completed") {
  const [attemptRows] = await pool.execute(
    `SELECT a.id, q.title
     FROM attempts a
     JOIN quizzes q ON q.id = a.quiz_id
     WHERE a.id = ?`,
    [attemptId]
  );

  const responses = await getAttemptResponses(attemptId);
  const summary = summarizeResponses(responses);

  await pool.execute(
    `UPDATE attempts
     SET score = ?,
         status = ?,
         total_questions = ?,
         total_correct = ?,
         avg_response_time_seconds = ?,
         completed_at = NOW()
     WHERE id = ?`,
    [
      summary.score,
      status,
      summary.totalQuestions,
      summary.totalCorrect,
      summary.avgResponseTimeSeconds,
      attemptId
    ]
  );

  return {
    ...summary,
    quizTitle: attemptRows[0] ? attemptRows[0].title : "Quiz"
  };
}

module.exports = {
  normalizeQuestion,
  findNextQuestion,
  getAttemptResponses,
  finalizeAttempt
};