# Database Schema

## Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ QUIZZES : creates
    USERS ||--o{ ATTEMPTS : makes
    QUIZZES ||--o{ QUESTIONS : contains
    QUIZZES ||--o{ ATTEMPTS : is_attempted_in
    ATTEMPTS ||--o{ RESPONSES : records
    QUESTIONS ||--o{ RESPONSES : answers
    USERS ||--o{ NOTIFICATIONS : receives

    USERS {
        int id PK
        varchar name
        varchar email
        varchar password
        enum role
        datetime created_at
    }

    QUIZZES {
        int id PK
        varchar title
        varchar subject
        int created_by FK
        int duration_minutes
        datetime available_from
        datetime available_until
        datetime created_at
    }

    QUESTIONS {
        int id PK
        int quiz_id FK
        enum difficulty
        text question_text
        json options
        varchar correct_answer
        int order_index
        datetime created_at
    }

    ATTEMPTS {
        int id PK
        int user_id FK
        int quiz_id FK
        decimal score
        varchar status
        int total_questions
        int total_correct
        decimal avg_response_time_seconds
        datetime started_at
        datetime completed_at
    }

    RESPONSES {
        int id PK
        int attempt_id FK
        int question_id FK
        varchar selected_answer
        boolean is_correct
        decimal response_time_seconds
        datetime answered_at
    }

    NOTIFICATIONS {
        int id PK
        int user_id FK
        varchar type
        varchar title
        text message
        boolean is_read
        datetime created_at
    }
```

## Table Summary

### `users`

- Stores student and teacher accounts.
- `email` is unique.
- `role` is restricted to `student` or `teacher`.

### `quizzes`

- Stores teacher-created quizzes.
- Includes `duration_minutes` for timer-based attempts.
- Includes availability window fields for reminder use cases.

### `questions`

- Stores questions per quiz.
- `difficulty` uses `easy`, `medium`, or `hard`.
- `options` is a JSON array for flexible answer rendering.

### `attempts`

- Tracks each quiz attempt per student.
- Stores final score and summary metrics for dashboards.

### `responses`

- Stores each submitted answer within an attempt.
- Captures correctness and response time for adaptive logic.

### `notifications`

- Stores quiz reminders and result alerts for users.
- Can support email or push delivery later while still preserving in-app history.
