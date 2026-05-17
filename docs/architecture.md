# Architecture Overview

## Service Responsibilities

- Angular frontend handles authentication flows, teacher authoring, student quiz attempts, dashboards, and notification views.
- Express backend handles business logic, persistence, JWT authorization, grading, analytics aggregation, and AI service orchestration.
- MySQL stores users, quizzes, questions, attempts, responses, and notifications.
- FastAPI handles adaptive difficulty decisions using correctness, rolling accuracy, and response-time signals.

## Component Diagram

```mermaid
flowchart TD
    subgraph Client
        A[Angular Standalone App]
    end

    subgraph API
        B[Express Routes]
        C[Auth Middleware]
        D[Quiz Controller]
        E[Attempt Controller]
        F[Dashboard Controller]
        G[Notification Controller]
        H[Adaptive Service Client]
    end

    subgraph Data
        I[(MySQL)]
    end

    subgraph AI
        J[FastAPI Adaptive Engine]
    end

    A --> B
    B --> C
    B --> D
    B --> E
    B --> F
    B --> G
    D --> I
    E --> I
    F --> I
    G --> I
    E --> H
    H --> J
```

## Request Flow

### Authentication

1. User signs up or logs in from Angular.
2. Express hashes passwords with bcrypt and issues a JWT.
3. Angular stores the JWT and includes it on future requests.
4. Auth middleware validates the token and exposes the current user on `req.user`.

### Quiz Attempt

1. Student starts a quiz.
2. Backend creates an `attempts` row and selects the first medium question.
3. Student submits an answer with response time.
4. Backend grades it, stores a `responses` row, and calls the adaptive engine.
5. Adaptive engine returns the next difficulty.
6. Backend selects the next unanswered question from the recommended difficulty or nearest available tier.
7. When the attempt finishes or time expires, backend calculates the score and generates a result notification.

## Security Notes

- Passwords are hashed with bcrypt before storage.
- JWT tokens include `sub`, `email`, and `role`.
- Teacher-only routes enforce role checks.
- Sensitive configuration is loaded through environment variables.
- CORS and centralized error handling are enabled in the API layer.

## Scaling Notes

- The adaptive engine is stateless and can scale independently.
- Notification delivery can be moved to a queue worker later.
- Dashboard queries can be optimized further with materialized analytics tables if traffic grows.
