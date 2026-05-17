const express = require("express");
const { updateQuestion, deleteQuestion } = require("../controllers/quizController");
const { authenticate, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate, authorize("teacher"));
router.put("/:questionId", updateQuestion);
router.delete("/:questionId", deleteQuestion);

module.exports = router;
