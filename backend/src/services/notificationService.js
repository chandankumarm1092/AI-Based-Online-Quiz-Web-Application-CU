const pool = require("../config/db");

async function createNotification({ userId, type, title, message }) {
  await pool.execute(
    `INSERT INTO notifications (user_id, type, title, message)
     VALUES (?, ?, ?, ?)`,
    [userId, type, title, message]
  );
}

async function createResultAlert(userId, quizTitle, score) {
  await createNotification({
    userId,
    type: "result",
    title: `Results available for ${quizTitle}`,
    message: `Your latest score for ${quizTitle} is ${score}%.`
  });
}

async function dispatchUpcomingQuizReminders() {
  const [quizzes] = await pool.execute(
    `SELECT id, title, subject, available_from
     FROM quizzes
     WHERE available_from IS NOT NULL
       AND available_from BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 1 DAY)`
  );

  const [students] = await pool.execute(
    `SELECT id, name FROM users WHERE role = 'student'`
  );

  for (const quiz of quizzes) {
    for (const student of students) {
      await createNotification({
        userId: student.id,
        type: "reminder",
        title: `Upcoming quiz: ${quiz.title}`,
        message: `${quiz.subject} starts at ${quiz.available_from}. Be ready to begin on time.`
      });
    }
  }

  return {
    remindersCreated: quizzes.length * students.length,
    upcomingQuizCount: quizzes.length
  };
}

module.exports = {
  createNotification,
  createResultAlert,
  dispatchUpcomingQuizReminders
};
