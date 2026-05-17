const pool = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const HttpError = require("../utils/httpError");
const { getAdaptiveDecision } = require("../services/adaptiveService");
const { createResultAlert } = require("../services/notificationService");
const { answersMatch, findMatchingOption, normalizeOptions } = require("../utils/questionOptions");
const {
  normalizeQuestion,
  findNextQuestion,
  getAttemptResponses,
  finalizeAttempt
} = require("../services/attemptService");

const startAttempt = asyncHandler(async (req, res) => {
  const { quizId } = req.body;

  if (!quizId) {
    throw new HttpError(400, "quizId is required");
  }

  const [quizzes] = await pool.execute(
    `SELECT id, title, duration_minutes, available_from, available_until
     FROM quizzes
     WHERE id = ?`,
    [quizId]
  );

  const quiz = quizzes[0];

  if (!quiz) {
    throw new HttpError(404, "Quiz not found");
  }

  const now = new Date();
  if (quiz.available_from && new Date(quiz.available_from) > now) {
    throw new HttpError(400, "Quiz is not yet available");
  }

  if (quiz.available_until && new Date(quiz.available_until) < now) {
    throw new HttpError(400, "Quiz availability has ended");
  }

  const [totals] = await pool.execute(
    `SELECT COUNT(*) AS total FROM questions WHERE quiz_id = ?`,
    [quizId]
  );

  if (!Number(totals[0].total)) {
    throw new HttpError(400, "Quiz has no questions yet");
  }

  const [attemptResult] = await pool.execute(
    `INSERT INTO attempts (user_id, quiz_id) VALUES (?, ?)`,
    [req.user.id, quizId]
  );

  const question = await findNextQuestion({
    quizId,
    excludedQuestionIds: [],
    preferredDifficulty: "medium"
  });

  if (!question) {
    throw new HttpError(400, "Quiz could not load its first question");
  }

  res.status(201).json({
    attemptId: attemptResult.insertId,
    currentDifficulty: question.difficulty,
    remainingSeconds: Number(quiz.duration_minutes) * 60,
    question
  });
});

const submitAnswer = asyncHandler(async (req, res) => {
  const attemptId = Number(req.params.attemptId);
  const { questionId, selectedAnswer, responseTimeSeconds } = req.body;

  if (!questionId || !selectedAnswer || responseTimeSeconds == null) {
    throw new HttpError(400, "questionId, selectedAnswer, and responseTimeSeconds are required");
  }

  const [attemptRows] = await pool.execute(
    `SELECT a.id, a.user_id, a.quiz_id, a.status, a.started_at, q.duration_minutes, q.title
     FROM attempts a
     JOIN quizzes q ON q.id = a.quiz_id
     WHERE a.id = ?`,
    [attemptId]
  );

  const attempt = attemptRows[0];

  if (!attempt || attempt.user_id !== req.user.id) {
    throw new HttpError(404, "Attempt not found");
  }

  if (attempt.status !== "in_progress") {
    throw new HttpError(400, "Attempt is already closed");
  }

  const startedAt = new Date(attempt.started_at);
  const elapsedSeconds = Math.floor((Date.now() - startedAt.getTime()) / 1000);
  const maxSeconds = Number(attempt.duration_minutes) * 60;

  if (elapsedSeconds > maxSeconds) {
    const summary = await finalizeAttempt(attemptId, "expired");
    await createResultAlert(req.user.id, attempt.title, summary.score);
    throw new HttpError(400, "Time is up for this attempt");
  }

  const [existingResponses] = await pool.execute(
    `SELECT id FROM responses WHERE attempt_id = ? AND question_id = ?`,
    [attemptId, questionId]
  );

  if (existingResponses.length) {
    throw new HttpError(409, "This question has already been answered");
  }

  const [questionRows] = await pool.execute(
    `SELECT id, quiz_id, difficulty, question_text, options, correct_answer
     FROM questions
     WHERE id = ? AND quiz_id = ?`,
    [questionId, attempt.quiz_id]
  );

  if (!questionRows.length) {
    throw new HttpError(404, "Question not found for this attempt");
  }

  const question = questionRows[0];
  const normalizedOptions = normalizeOptions(question.options);
  const correctAnswer = findMatchingOption(normalizedOptions, question.correct_answer) || String(question.correct_answer || "");
  const wasCorrect = answersMatch(selectedAnswer, correctAnswer);
  const priorResponses = await getAttemptResponses(attemptId);

  await pool.execute(
    `INSERT INTO responses (attempt_id, question_id, selected_answer, is_correct, response_time_seconds)
     VALUES (?, ?, ?, ?, ?)`,
    [attemptId, questionId, selectedAnswer, wasCorrect, Number(responseTimeSeconds)]
  );

  const answeredQuestionIds = [...priorResponses.map((response) => response.question_id), questionId];
  const adaptiveDecision = await getAdaptiveDecision({
    currentDifficulty: question.difficulty,
    wasCorrect,
    responseTimeSeconds: Number(responseTimeSeconds),
    history: priorResponses.map((response) => ({
      wasCorrect: Boolean(response.is_correct),
      responseTimeSeconds: Number(response.response_time_seconds)
    }))
  });

  const nextQuestion = await findNextQuestion({
    quizId: attempt.quiz_id,
    excludedQuestionIds: answeredQuestionIds,
    preferredDifficulty: adaptiveDecision.nextDifficulty
  });

  const updatedResponses = await getAttemptResponses(attemptId);
  const totalCorrect = updatedResponses.filter((response) => Boolean(response.is_correct)).length;
  const score = updatedResponses.length ? Number(((totalCorrect / updatedResponses.length) * 100).toFixed(2)) : 0;

  if (!nextQuestion) {
    const summary = await finalizeAttempt(attemptId, "completed");
    await createResultAlert(req.user.id, attempt.title, summary.score);

    return res.json({
      isCorrect: wasCorrect,
      score: summary.score,
      nextDifficulty: adaptiveDecision.nextDifficulty,
      nextQuestion: null,
      attemptCompleted: true
    });
  }

  return res.json({
    isCorrect: wasCorrect,
    score,
    nextDifficulty: adaptiveDecision.nextDifficulty,
    nextQuestion,
    attemptCompleted: false
  });
});

const completeAttempt = asyncHandler(async (req, res) => {
  const attemptId = Number(req.params.attemptId);

  const [attemptRows] = await pool.execute(
    `SELECT a.id, a.user_id, q.title
     FROM attempts a
     JOIN quizzes q ON q.id = a.quiz_id
     WHERE a.id = ?`,
    [attemptId]
  );

  const attempt = attemptRows[0];

  if (!attempt || attempt.user_id !== req.user.id) {
    throw new HttpError(404, "Attempt not found");
  }

  const summary = await finalizeAttempt(attemptId, "completed");
  await createResultAlert(req.user.id, attempt.title, summary.score);

  res.json({
    message: "Attempt completed",
    summary
  });
});

module.exports = {
  startAttempt,
  submitAnswer,
  completeAttempt
};