const express = require("express");
const {
  getStudentDashboard,
  getTeacherDashboard
} = require("../controllers/dashboardController");
const { authenticate, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/student", authenticate, authorize("student"), getStudentDashboard);
router.get("/teacher", authenticate, authorize("teacher"), getTeacherDashboard);

module.exports = router;
