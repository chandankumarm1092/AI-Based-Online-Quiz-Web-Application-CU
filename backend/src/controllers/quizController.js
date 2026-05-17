const pool = require("../config/db");
const mammoth = require("mammoth");
const path = require("path");
const asyncHandler = require("../utils/asyncHandler");
const HttpError = require("../utils/httpError");
const { normalizeQuestion } = require("../services/attemptService");
const { findMatchingOption, normalizeOptions } = require("../utils/questionOptions");
const {
  QuestionImportError,
  normalizeDifficulty,
  parseQuestionDocumentText
} = require("../utils/questionImportParser");

async function ensureTeacherOwnsQuiz(quizId, teacherId) {
  const [quizzes] = await pool.execute(
    `SELECT id FROM quizzes WHERE id = ? AND created_by = ?`,
    [quizId, teacherId]
  );

  if (!quizzes.length) {
    throw new HttpError(404, "Quiz not found for this teacher");
  }
}

async function ensureTeacherOwnsQuestion(questionId, teacherId) {
  const [questions] = await pool.execute(
    `SELECT q.id, q.quiz_id
     FROM questions q
     JOIN quizzes quiz ON quiz.id = q.quiz_id
     WHERE q.id = ? AND quiz.created_by = ?`,
    [questionId, teacherId]
  );

  if (!questions.length) {
    throw new HttpError(404, "Question not found for this teacher");
  }

  return questions[0];
}

const listQuizzes = asyncHandler(async (req, res) => {
  if (req.user.role === "teacher") {
    const [quizzes] = await pool.execute(
      `SELECT q.id, q.title, q.subject, q.duration_minutes, q.available_from, q.available_until,
              COUNT(DISTINCT ques.id) AS question_count,
              COUNT(DISTINCT a.id) AS attempt_count
       FROM quizzes q
       LEFT JOIN questions ques ON ques.quiz_id = q.id
       LEFT JOIN attempts a ON a.quiz_id = q.id
       WHERE q.created_by = ?
       GROUP BY q.id
       ORDER BY q.created_at DESC`,
      [req.user.id]
    );

    return res.json({ quizzes });
  }

  const [quizzes] = await pool.execute(
    `SELECT q.id, q.title, q.subject, q.duration_minutes, q.available_from, q.available_until,
            u.name AS created_by_name,
            COUNT(ques.id) AS question_count,
            CASE
              WHEN q.available_until IS NOT NULL AND q.available_until < NOW() THEN 'closed'
              WHEN q.available_from IS NOT NULL AND q.available_from > NOW() THEN 'upcoming'
              ELSE 'available'
            END AS availability_status,
            CASE
              WHEN COUNT(ques.id) = 0 THEN 0
              WHEN q.available_until IS NOT NULL AND q.available_until < NOW() THEN 0
              WHEN q.available_from IS NOT NULL AND q.available_from > NOW() THEN 0
              ELSE 1
            END AS can_start
     FROM quizzes q
     JOIN users u ON u.id = q.created_by
     LEFT JOIN questions ques ON ques.quiz_id = q.id
     GROUP BY q.id, u.name
     HAVING COUNT(ques.id) > 0
     ORDER BY
       CASE
         WHEN q.available_until IS NOT NULL AND q.available_until < NOW() THEN 2
         WHEN q.available_from IS NOT NULL AND q.available_from > NOW() THEN 1
         ELSE 0
       END ASC,
       COALESCE(q.available_from, q.created_at) ASC,
       q.created_at DESC`
  );

  return res.json({ quizzes });
});

const createQuiz = asyncHandler(async (req, res) => {
  const { title, subject, durationMinutes, availableFrom, availableUntil } = req.body;

  if (!title || !subject) {
    throw new HttpError(400, "Title and subject are required");
  }

  const [result] = await pool.execute(
    `INSERT INTO quizzes (title, subject, created_by, duration_minutes, available_from, available_until)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      title,
      subject,
      req.user.id,
      Number(durationMinutes || 15),
      availableFrom || null,
      availableUntil || null
    ]
  );

  res.status(201).json({
    quiz: {
      id: result.insertId,
      title,
      subject,
      createdBy: req.user.id,
      durationMinutes: Number(durationMinutes || 15),
      availableFrom: availableFrom || null,
      availableUntil: availableUntil || null
    }
  });
});

const getQuizById = asyncHandler(async (req, res) => {
  const quizId = Number(req.params.quizId);

  const [quizzes] = await pool.execute(
    `SELECT id, title, subject, created_by, duration_minutes, available_from, available_until
     FROM quizzes WHERE id = ?`,
    [quizId]
  );

  if (!quizzes.length) {
    throw new HttpError(404, "Quiz not found");
  }

  if (req.user.role === "teacher" && quizzes[0].created_by !== req.user.id) {
    throw new HttpError(403, "Forbidden");
  }

  const [questionRows] = await pool.execute(
    `SELECT id, quiz_id, difficulty, question_text, options, correct_answer, order_index
     FROM questions
     WHERE quiz_id = ?
     ORDER BY order_index ASC, id ASC`,
    [quizId]
  );

  const questions = questionRows.map((question) => {
    const baseQuestion = normalizeQuestion(question);
    const matchedCorrectAnswer = findMatchingOption(baseQuestion.options, question.correct_answer);

    return req.user.role === "teacher"
      ? {
          ...baseQuestion,
          correctAnswer: matchedCorrectAnswer || question.correct_answer,
          orderIndex: question.order_index
        }
      : baseQuestion;
  });

  res.json({
    quiz: {
      id: quizzes[0].id,
      title: quizzes[0].title,
      subject: quizzes[0].subject,
      createdBy: quizzes[0].created_by,
      durationMinutes: quizzes[0].duration_minutes,
      availableFrom: quizzes[0].available_from,
      availableUntil: quizzes[0].available_until,
      questions
    }
  });
});

const updateQuiz = asyncHandler(async (req, res) => {
  const quizId = Number(req.params.quizId);
  const { title, subject, durationMinutes, availableFrom, availableUntil } = req.body;

  await ensureTeacherOwnsQuiz(quizId, req.user.id);

  await pool.execute(
    `UPDATE quizzes
     SET title = ?,
         subject = ?,
         duration_minutes = ?,
         available_from = ?,
         available_until = ?
     WHERE id = ?`,
    [
      title,
      subject,
      Number(durationMinutes || 15),
      availableFrom || null,
      availableUntil || null,
      quizId
    ]
  );

  res.json({ message: "Quiz updated" });
});

const deleteQuiz = asyncHandler(async (req, res) => {
  const quizId = Number(req.params.quizId);
  await ensureTeacherOwnsQuiz(quizId, req.user.id);

  await pool.execute("DELETE FROM quizzes WHERE id = ?", [quizId]);
  res.json({ message: "Quiz deleted" });
});

const addQuestion = asyncHandler(async (req, res) => {
  const quizId = Number(req.params.quizId);
  const { difficulty, questionText, options, correctAnswer, orderIndex } = req.body;
  const normalizedOptions = normalizeOptions(options);
  const rawCorrectAnswer = String(correctAnswer || "").trim();
  const matchedCorrectAnswer = findMatchingOption(normalizedOptions, rawCorrectAnswer);

  await ensureTeacherOwnsQuiz(quizId, req.user.id);

  if (!difficulty || !questionText || !rawCorrectAnswer) {
    throw new HttpError(400, "Question payload is incomplete");
  }

  if (normalizedOptions.length < 2) {
    throw new HttpError(400, "Provide at least two answer options");
  }

  if (!matchedCorrectAnswer) {
    throw new HttpError(400, "Correct answer must match one of the options");
  }

  const [result] = await pool.execute(
    `INSERT INTO questions (quiz_id, difficulty, question_text, options, correct_answer, order_index)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      quizId,
      difficulty,
      questionText,
      JSON.stringify(normalizedOptions),
      matchedCorrectAnswer,
      Number(orderIndex || 0)
    ]
  );

  res.status(201).json({
    question: {
      id: result.insertId,
      quizId,
      difficulty,
      questionText,
      options: normalizedOptions,
      correctAnswer: matchedCorrectAnswer,
      orderIndex: Number(orderIndex || 0)
    }
  });
});

async function extractUploadedQuestionText(file) {
  const extension = path.extname(file.originalname || "").toLowerCase();

  if (extension === ".docx") {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    return result.value;
  }

  return file.buffer.toString("utf8");
}

const importQuestions = asyncHandler(async (req, res) => {
  const quizId = Number(req.params.quizId);
  const files = Array.isArray(req.files) ? req.files : [];
  const defaultDifficulty = normalizeDifficulty(req.body?.defaultDifficulty, "medium");

  await ensureTeacherOwnsQuiz(quizId, req.user.id);

  if (!files.length) {
    throw new HttpError(400, "Upload at least one Word or text file to import questions");
  }

  const parsedQuestions = [];

  for (const file of files) {
    let fileText = "";

    try {
      fileText = await extractUploadedQuestionText(file);
    } catch (error) {
      throw new HttpError(400, `Unable to read ${file.originalname}. Save the file as .docx or .txt and try again.`);
    }

    try {
      parsedQuestions.push(
        ...parseQuestionDocumentText(fileText, {
          sourceName: file.originalname,
          defaultDifficulty
        })
      );
    } catch (error) {
      if (error instanceof QuestionImportError) {
        throw new HttpError(400, error.message);
      }

      throw error;
    }
  }

  if (!parsedQuestions.length) {
    throw new HttpError(400, "No valid questions were found in the uploaded files");
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [orderRows] = await connection.execute(
      `SELECT COALESCE(MAX(order_index), -1) AS max_order_index
       FROM questions
       WHERE quiz_id = ?`,
      [quizId]
    );

    let nextOrderIndex = Number(orderRows[0]?.max_order_index ?? -1) + 1;
    const createdQuestions = [];

    for (const question of parsedQuestions) {
      const orderIndex = nextOrderIndex++;
      const [result] = await connection.execute(
        `INSERT INTO questions (quiz_id, difficulty, question_text, options, correct_answer, order_index)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          quizId,
          question.difficulty,
          question.questionText,
          JSON.stringify(question.options),
          question.correctAnswer,
          orderIndex
        ]
      );

      createdQuestions.push({
        id: result.insertId,
        quizId,
        difficulty: question.difficulty,
        questionText: question.questionText,
        options: question.options,
        correctAnswer: question.correctAnswer,
        orderIndex
      });
    }

    await connection.commit();

    res.status(201).json({
      message: `Imported ${createdQuestions.length} questions from ${files.length} file(s).`,
      importedCount: createdQuestions.length,
      filesProcessed: files.length,
      questions: createdQuestions
    });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});

const updateQuestion = asyncHandler(async (req, res) => {
  const questionId = Number(req.params.questionId);
  const { difficulty, questionText, options, correctAnswer, orderIndex } = req.body;
  const normalizedOptions = normalizeOptions(options);
  const rawCorrectAnswer = String(correctAnswer || "").trim();
  const matchedCorrectAnswer = findMatchingOption(normalizedOptions, rawCorrectAnswer);

  await ensureTeacherOwnsQuestion(questionId, req.user.id);

  if (!difficulty || !questionText || !rawCorrectAnswer) {
    throw new HttpError(400, "Question payload is incomplete");
  }

  if (normalizedOptions.length < 2) {
    throw new HttpError(400, "Provide at least two answer options");
  }

  if (!matchedCorrectAnswer) {
    throw new HttpError(400, "Correct answer must match one of the options");
  }

  await pool.execute(
    `UPDATE questions
     SET difficulty = ?,
         question_text = ?,
         options = ?,
         correct_answer = ?,
         order_index = ?
     WHERE id = ?`,
    [
      difficulty,
      questionText,
      JSON.stringify(normalizedOptions),
      matchedCorrectAnswer,
      Number(orderIndex || 0),
      questionId
    ]
  );

  res.json({ message: "Question updated" });
});

const deleteQuestion = asyncHandler(async (req, res) => {
  const questionId = Number(req.params.questionId);
  await ensureTeacherOwnsQuestion(questionId, req.user.id);
  await pool.execute("DELETE FROM questions WHERE id = ?", [questionId]);
  res.json({ message: "Question deleted" });
});

module.exports = {
  listQuizzes,
  createQuiz,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  addQuestion,
  importQuestions,
  updateQuestion,
  deleteQuestion
};