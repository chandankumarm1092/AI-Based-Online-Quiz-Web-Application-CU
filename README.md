# AI-Based Online Quiz Web Application

An end-to-end starter implementation for an adaptive online quiz platform with Angular, Node.js, MySQL, and Python AI logic.


## What This Project Includes

- JWT authentication for students and teachers
- Teacher quiz and question management
- Student quiz attempts with timer-based support
- Auto grading and adaptive question difficulty
- Student and teacher dashboards
- In-app notifications for reminders and results
- Backend unit tests, UI testing starter, and AI validation tests
- Documentation for architecture, database schema, algorithm, and screenshots

## Architecture

```mermaid
flowchart LR
    A[Angular Frontend] --> B[Express API]
    B --> C[(MySQL)]
    B --> D[FastAPI Adaptive Engine]
    B --> E[Notification Service]
```

Detailed design: [docs/architecture.md](docs/architecture.md)

## Step-by-Step Implementation

1. Scaffolded a monorepo with separate `frontend`, `backend`, `ai-service`, and `docs` directories.
2. Designed a MySQL schema for users, quizzes, questions, attempts, responses, and notifications.
3. Implemented Express authentication with bcrypt password hashing and JWT role-based access control.
4. Added teacher APIs to create, update, and delete quizzes and questions.
5. Added student attempt APIs to start quizzes, submit answers, auto-grade responses, and complete attempts.
6. Integrated a Python adaptive engine that changes difficulty using correctness, accuracy trend, and response time.
7. Added dashboard endpoints for student progress and teacher performance analytics.
8. Added in-app notification endpoints for reminders and result alerts.
9. Scaffolded an Angular standalone application with responsive login, signup, teacher dashboard, student dashboard, and quiz attempt pages.
10. Added backend unit tests, Playwright UI testing starters, and pytest validation for the adaptive logic.
11. Documented the architecture, schema, adaptive algorithm, API contracts, and visual screen references.

## Folder Structure

```text
quiz_ai/
|-- README.md
|-- docs/
|   |-- architecture.md
|   |-- database-schema.md
|   |-- ai-adaptive-algorithm.md
|   |-- api-endpoints.md
|   `-- images/
|       |-- login-screen.svg
|       |-- student-dashboard.svg
|       `-- teacher-dashboard.svg
|-- backend/
|   |-- package.json
|   |-- .env.example
|   |-- jest.config.js
|   |-- sql/
|   |   |-- schema.sql
|   |   `-- seed.sql
|   |-- src/
|   |   |-- app.js
|   |   |-- server.js
|   |   |-- config/
|   |   |   `-- db.js
|   |   |-- controllers/
|   |   |-- middleware/
|   |   |-- routes/
|   |   |-- services/
|   |   `-- utils/
|   `-- tests/
|-- ai-service/
|   |-- requirements.txt
|   |-- app/
|   |   |-- main.py
|   |   |-- models.py
|   |   `-- adaptive.py
|   `-- tests/
|-- frontend/
|   |-- package.json
|   |-- angular.json
|   |-- playwright.config.ts
|   |-- src/
|   |   |-- index.html
|   |   |-- main.ts
|   |   |-- styles.css
|   |   `-- app/
|   |       |-- app.component.ts
|   |       |-- app.config.ts
|   |       |-- app.routes.ts
|   |       |-- core/
|   |       |-- features/
|   |       `-- shared/
|   `-- e2e/
`-- ...
```

## Key Code Snippets

### JWT signup and hashing

```js
const passwordHash = await bcrypt.hash(password, 10);
const [result] = await pool.execute(
  `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
  [name, email, passwordHash, role]
);
```

### Adaptive difficulty fallback

```js
if (wasCorrect && accuracy >= 0.7 && responseTimeSeconds <= speedThreshold) {
  nextIndex += 1;
}

if (!wasCorrect && (accuracy < 0.5 || responseTimeSeconds > slowThreshold)) {
  nextIndex -= 1;
}
```

### FastAPI adaptive endpoint

```python
@app.post("/adaptive/next-difficulty", response_model=AdaptiveDecision)
def next_difficulty(payload: AdaptiveRequest) -> AdaptiveDecision:
    return compute_next_difficulty(payload)
```

## API Endpoints

Complete API contract: [docs/api-endpoints.md](docs/api-endpoints.md)

### Auth

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Teacher

- `GET /api/quizzes`
- `POST /api/quizzes`
- `GET /api/quizzes/:quizId`
- `PUT /api/quizzes/:quizId`
- `DELETE /api/quizzes/:quizId`
- `POST /api/quizzes/:quizId/questions`
- `PUT /api/questions/:questionId`
- `DELETE /api/questions/:questionId`

### Student

- `POST /api/attempts/start`
- `POST /api/attempts/:attemptId/answer`
- `POST /api/attempts/:attemptId/complete`
- `GET /api/dashboard/student`

### Teacher Analytics

- `GET /api/dashboard/teacher`

### Notifications

- `GET /api/notifications`
- `POST /api/notifications/reminders/dispatch`

### AI Service

- `GET /health`
- `POST /adaptive/next-difficulty`

## Database Schema

Full schema: [docs/database-schema.md](docs/database-schema.md)

Core tables:

- `users`
- `quizzes`
- `questions`
- `attempts`
- `responses`
- `notifications`

## Documentation

- Architecture: [docs/architecture.md](docs/architecture.md)
- Database schema: [docs/database-schema.md](docs/database-schema.md)
- AI algorithm: [docs/ai-adaptive-algorithm.md](docs/ai-adaptive-algorithm.md)
- API endpoints: [docs/api-endpoints.md](docs/api-endpoints.md)

## Screenshots

Login screen:

![Login Screen](docs/images/login-screen.svg)

Student dashboard:

![Student Dashboard](docs/images/student-dashboard.svg)

Teacher dashboard:

![Teacher Dashboard](docs/images/teacher-dashboard.svg)

## Local Setup

### 1. MySQL

Create the database and load the schema:

```sql
CREATE DATABASE quiz_ai;
USE quiz_ai;
SOURCE backend/sql/schema.sql;
SOURCE backend/sql/seed.sql;
```

### 2. Backend

```bash
cd backend
npm install
npm run dev
```

### 3. AI Service

```bash
cd ai-service
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

### 4. Frontend

```bash
cd frontend
npm install
npm start
```

## Test Commands

```bash
cd backend && npm test
cd ai-service && pytest
cd frontend && npm run test:e2e
```
