const express = require("express");
const authRoutes = require("./authRoutes");
const quizRoutes = require("./quizRoutes");
const questionRoutes = require("./questionRoutes");
const attemptRoutes = require("./attemptRoutes");
const dashboardRoutes = require("./dashboardRoutes");
const notificationRoutes = require("./notificationRoutes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/quizzes", quizRoutes);
router.use("/questions", questionRoutes);
router.use("/attempts", attemptRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/notifications", notificationRoutes);

module.exports = router;
