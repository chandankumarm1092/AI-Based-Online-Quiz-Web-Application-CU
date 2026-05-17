const express = require("express");
const {
  startAttempt,
  submitAnswer,
  completeAttempt
} = require("../controllers/attemptController");
const { authenticate, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate, authorize("student"));
router.post("/start", startAttempt);
router.post("/:attemptId/answer", submitAnswer);
router.post("/:attemptId/complete", completeAttempt);

module.exports = router;
