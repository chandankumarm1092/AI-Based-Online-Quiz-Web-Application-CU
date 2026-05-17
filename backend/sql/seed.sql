-- Optional seed helpers.
-- In this starter, users should be created through the signup API because passwords are bcrypt-hashed.
-- After creating a teacher account with id 1, you can uncomment the inserts below.

-- INSERT INTO quizzes (title, subject, created_by, duration_minutes, available_from, available_until)
-- VALUES ('Physics Fundamentals', 'Physics', 1, 20, NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY));

-- INSERT INTO questions (quiz_id, difficulty, question_text, options, correct_answer, order_index)
-- VALUES
-- (1, 'easy', 'What is the unit of electric current?', JSON_ARRAY('Ampere', 'Volt', 'Newton', 'Watt'), 'Ampere', 1),
-- (1, 'medium', 'What force keeps planets in orbit around the Sun?', JSON_ARRAY('Magnetism', 'Friction', 'Gravity', 'Tension'), 'Gravity', 2),
-- (1, 'hard', 'Which law relates force, mass, and acceleration?', JSON_ARRAY('Ohm''s Law', 'Newton''s Second Law', 'Hooke''s Law', 'Boyle''s Law'), 'Newton''s Second Law', 3);
