const express = require("express");
const {
  listNotifications,
  dispatchReminders
} = require("../controllers/notificationController");
const { authenticate, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authenticate, listNotifications);
router.post("/reminders/dispatch", authenticate, authorize("teacher"), dispatchReminders);

module.exports = router;
