const express = require("express");
const {
  listQuizzes,
  createQuiz,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  addQuestion,
  importQuestions,
  updateQuestion,
  deleteQuestion
} = require("../controllers/quizController");
const { authenticate, authorize } = require("../middleware/authMiddleware");
const questionImportUpload = require("../middleware/questionImportUpload");

const router = express.Router();

router.use(authenticate);
router.get("/", listQuizzes);
router.post("/", authorize("teacher"), createQuiz);
router.get("/:quizId", getQuizById);
router.put("/:quizId", authorize("teacher"), updateQuiz);
router.delete("/:quizId", authorize("teacher"), deleteQuiz);
router.post("/:quizId/questions", authorize("teacher"), addQuestion);
router.post(
  "/:quizId/questions/import",
  authorize("teacher"),
  questionImportUpload.array("documents", 10),
  importQuestions
);
router.put("/questions/:questionId", authorize("teacher"), updateQuestion);
router.delete("/questions/:questionId", authorize("teacher"), deleteQuestion);

module.exports = router;