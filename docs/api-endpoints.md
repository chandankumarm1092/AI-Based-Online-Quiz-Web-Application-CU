# API Endpoints

Base backend URL: `http://localhost:5000/api`

Base AI URL: `http://localhost:8001`

## Auth

### `POST /api/auth/signup`

Request:

```json
{
  "name": "Asha Patel",
  "email": "asha@example.com",
  "password": "SecurePass123",
  "role": "student"
}
```

Response:

```json
{
  "token": "jwt-token",
  "user": {
    "id": 1,
    "name": "Asha Patel",
    "email": "asha@example.com",
    "role": "student"
  }
}
```

### `POST /api/auth/login`

Request:

```json
{
  "email": "asha@example.com",
  "password": "SecurePass123"
}
```

### `GET /api/auth/me`

Requires JWT.

## Quizzes

### `GET /api/quizzes`

Returns all visible quizzes for students or all teacher-owned quizzes for teachers.

### `POST /api/quizzes`

Teacher only.

```json
{
  "title": "Physics Fundamentals",
  "subject": "Physics",
  "durationMinutes": 20,
  "availableFrom": "2026-03-30T09:00:00Z",
  "availableUntil": "2026-04-03T18:00:00Z"
}
```

### `GET /api/quizzes/:quizId`

Returns quiz metadata and questions.

### `PUT /api/quizzes/:quizId`

Teacher only.

### `DELETE /api/quizzes/:quizId`

Teacher only.

### `POST /api/quizzes/:quizId/questions`

Teacher only.

```json
{
  "difficulty": "medium",
  "questionText": "What is the SI unit of force?",
  "options": ["Newton", "Pascal", "Joule", "Watt"],
  "correctAnswer": "Newton",
  "orderIndex": 1
}
```

### `PUT /api/questions/:questionId`

Teacher only.

### `DELETE /api/questions/:questionId`

Teacher only.

## Attempts

### `POST /api/attempts/start`

Student only.

```json
{
  "quizId": 4
}
```

Response:

```json
{
  "attemptId": 18,
  "currentDifficulty": "medium",
  "remainingSeconds": 1200,
  "question": {
    "id": 35,
    "difficulty": "medium",
    "questionText": "What is 9 x 6?",
    "options": ["42", "54", "63", "49"]
  }
}
```

### `POST /api/attempts/:attemptId/answer`

Student only.

```json
{
  "questionId": 35,
  "selectedAnswer": "54",
  "responseTimeSeconds": 11
}
```

Response:

```json
{
  "isCorrect": true,
  "score": 100,
  "nextDifficulty": "hard",
  "nextQuestion": {
    "id": 36,
    "difficulty": "hard",
    "questionText": "What is the derivative of x^2?",
    "options": ["x", "2x", "x^2", "2"]
  },
  "attemptCompleted": false
}
```

### `POST /api/attempts/:attemptId/complete`

Student only.

Closes the attempt, stores the final score, and generates a result notification.

## Dashboards

### `GET /api/dashboard/student`

Student only. Returns:

- score history
- accuracy summary
- average response time
- improvement trend data

### `GET /api/dashboard/teacher`

Teacher only. Returns:

- quiz performance overview
- average class scores
- question accuracy by difficulty

## Notifications

### `GET /api/notifications`

Returns the current user's notifications.

### `POST /api/notifications/reminders/dispatch`

Teacher only in this starter. Generates reminder notifications for quizzes opening within the next 24 hours.

## AI Service

### `GET /health`

Health check endpoint.

### `POST /adaptive/next-difficulty`

Request:

```json
{
  "currentDifficulty": "medium",
  "wasCorrect": true,
  "responseTimeSeconds": 14,
  "history": [
    {
      "wasCorrect": true,
      "responseTimeSeconds": 18
    },
    {
      "wasCorrect": false,
      "responseTimeSeconds": 34
    }
  ]
}
```

Response:

```json
{
  "nextDifficulty": "hard",
  "accuracy": 0.67,
  "averageResponseTime": 22.0,
  "reason": "Strong accuracy with confident pace"
}
```
