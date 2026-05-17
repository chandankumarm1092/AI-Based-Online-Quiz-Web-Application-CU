const pool = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const { dispatchUpcomingQuizReminders } = require("../services/notificationService");

const listNotifications = asyncHandler(async (req, res) => {
  const [notifications] = await pool.execute(
    `SELECT id, type, title, message, is_read, created_at
     FROM notifications
     WHERE user_id = ?
     ORDER BY created_at DESC`,
    [req.user.id]
  );

  res.json({ notifications });
});

const dispatchReminders = asyncHandler(async (req, res) => {
  const result = await dispatchUpcomingQuizReminders();
  res.json(result);
});

module.exports = {
  listNotifications,
  dispatchReminders
};
