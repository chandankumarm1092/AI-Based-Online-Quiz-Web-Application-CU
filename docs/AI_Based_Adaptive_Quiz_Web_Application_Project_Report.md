# AI-Based Adaptive Quiz Web Application
## Final Year Project Report

Prepared as a comprehensive academic report suitable for MCA/B.Tech final-year submission.

---

## Table of Contents

1. Abstract  
2. Introduction  
3. Literature Review  
4. Objectives of the Project  
5. Scope of the Project  
6. System Analysis  
7. System Design  
8. Technology Stack  
9. Implementation Details  
10. AI Algorithm for Adaptive Difficulty  
11. Testing and Validation  
12. Results and Discussion  
13. Advantages of the System  
14. Limitations  
15. Future Enhancements  
16. Conclusion  
17. References  
18. Appendix  

---

## 1. Abstract

The project titled **AI-Based Adaptive Quiz Web Application** presents the design and development of an intelligent web-based assessment platform capable of adjusting question difficulty dynamically in response to student performance. The core objective of the system is to improve learning efficiency, sustain learner engagement, and generate a more personalized assessment experience than conventional fixed-difficulty online quiz systems. Unlike traditional quiz applications that deliver a pre-defined linear set of questions to all learners, the proposed system monitors correctness, response time, and recent answer history to select the next question at an appropriate difficulty level.

The implemented platform follows a modern multi-tier architecture. The presentation layer is built using Angular as a standalone front-end application, the application layer is implemented with Node.js and Express, the persistence layer is maintained using MySQL, and the adaptive reasoning layer is encapsulated as a Python FastAPI microservice with a robust local fallback algorithm in the backend. The system supports two primary roles: teacher and student. Teachers can create quizzes, organize questions according to difficulty levels, import multiple questions from document files, and analyze performance metrics through dashboards. Students can register, log in, attempt quizzes in a timed environment, receive adaptive question progression, and review results and progress analytics.

The adaptive mechanism used in the present implementation is a transparent performance-based rule engine. Every attempt begins at medium difficulty. If the student answers correctly with sufficiently strong rolling accuracy and acceptable response time, the system increases the next difficulty by one level. If the student answers incorrectly or demonstrates slow and uncertain performance, the system reduces difficulty. If question availability at the recommended level is limited, the backend intelligently chooses the nearest feasible difficulty band. This design ensures both pedagogical continuity and implementation practicality.

The project demonstrates that adaptive assessment can be implemented effectively using lightweight AI techniques without requiring a large pre-trained model. The resulting system improves responsiveness, supports formative assessment, and provides richer learning analytics than conventional quiz software. The final outcome is a scalable academic project that integrates web engineering, database management, role-based security, analytics, and adaptive educational computing into a single cohesive application.

---

## 2. Introduction

### 2.1 Background

Assessment has always occupied a central position in education because it serves two simultaneous purposes: measuring learner achievement and informing future instruction. In physical classrooms, instructors often adapt questions informally based on a student's visible confidence, pace, and accuracy. However, many digital quiz systems do not replicate this adaptive human judgment. They commonly deliver the same sequence of questions to every learner regardless of prior performance, confidence level, or progression pattern. As a result, advanced learners may become disengaged because the content is too easy, while struggling learners may lose motivation because the content is too difficult from the beginning.

The increasing adoption of digital learning environments has created a demand for assessment systems that are not merely automated but intelligent. Modern educational technology is expected to support personalization, immediate feedback, data-driven monitoring, and measurable learning support. Adaptive quiz systems emerge from this need. Instead of treating a quiz as a static examination artifact, adaptive assessment treats a quiz as an interactive diagnostic process in which the platform continuously estimates learner state and responds in real time.

An adaptive quiz application aligns with broader developments in intelligent tutoring systems, educational data mining, learning analytics, and personalized e-learning. The present project uses these principles in a practical web application intended for institutional deployment or academic demonstration. Rather than implementing a research-heavy black-box model, the project adopts an explainable adaptive mechanism that can be audited by teachers and understood by developers, which is especially appropriate for an academic final-year submission.

### 2.2 Problem Statement

Conventional online quiz platforms suffer from a number of pedagogical and technical limitations. First, they typically assume uniform learner readiness and therefore ignore differences in prior knowledge. Second, they frequently provide delayed or limited performance feedback, which reduces the formative value of assessment. Third, teachers often find it difficult to track not only final score but also patterns such as response speed, difficulty-specific accuracy, and progression trends. Fourth, many quiz applications separate testing from analytics, resulting in poor visibility into the learning process.

A more specific problem lies in question sequencing. A fixed question order can overestimate or underestimate learner ability. For example, if an assessment begins with highly difficult questions, a novice learner may become discouraged early. Conversely, if the assessment remains too easy for too long, it fails to differentiate mastery and wastes time. There is therefore a need for a system that can adjust challenge level progressively, based on evidence observed during the quiz itself.

The problem can be framed technically as follows: how can a web application collect user response data in real time, evaluate the response intelligently, predict a suitable next difficulty, retrieve the next best question from a database, and do so securely and efficiently within a role-based multi-user environment? The present project addresses this question by combining quiz management, adaptive logic, response logging, and dashboard analytics in a single integrated system.

### 2.3 Need for Adaptive Learning Systems

Adaptive learning systems are needed because education is inherently heterogeneous. Students vary in pace, confidence, concentration span, prior exposure, and test-taking strategy. A fixed quiz may identify whether a student passed or failed, but it often fails to explain why. Adaptive systems offer a more meaningful approach by observing multiple performance signals rather than relying on one final aggregate score.

From a pedagogical perspective, adaptive assessment can support the zone of proximal development by keeping the learner in an appropriate challenge band. Questions that are too simple create boredom and inflate performance without improving understanding. Questions that are too difficult create frustration and may suppress confidence. Dynamic difficulty balancing attempts to maintain an instructional middle ground in which the learner is stretched but not overwhelmed.

From an institutional perspective, adaptive systems produce better data. Instead of a single percentage score, the system can reveal which difficulty band challenged the student, how long the student needed to respond, and whether performance improved or deteriorated during the attempt. Such information is valuable for teachers, course coordinators, and administrators who want to design intervention strategies.

From a software perspective, adaptive systems also make better use of database content. When questions are tagged with difficulty and systematically reused based on decision logic, the question repository becomes a structured learning resource rather than a static question bank. Therefore, the need for adaptive learning systems is simultaneously educational, analytical, and computational.

### 2.4 Project Motivation

The motivation for developing the AI-Based Adaptive Quiz Web Application comes from the convergence of four observations. First, educational institutions increasingly rely on online assessments, but many existing tools offer limited personalization. Second, students expect immediate, meaningful feedback from digital systems. Third, teachers need dashboards that move beyond raw score reporting and reveal actual learner behavior. Fourth, final-year academic projects benefit significantly from integrating full-stack development with an applied AI component.

This project is motivated not by the desire to label any automation as artificial intelligence, but by the desire to implement a practical adaptive decision system grounded in observable performance metrics. The project demonstrates how AI concepts can be realized in an explainable and modular form. A microservice architecture is used so that the current rule-based intelligence can later be replaced or extended with machine learning models, Bayesian knowledge tracing, item response theory, or reinforcement learning approaches.

Thus, the project is academically relevant, technically rich, and socially useful. It allows the developer to engage with web technologies, relational data modeling, authentication, adaptive reasoning, test design, and educational analytics in one coherent problem domain.

---

## 3. Literature Review

### 3.1 Overview of Existing Digital Quiz Systems

Most early web-based quiz systems were designed for administrative convenience rather than pedagogical adaptation. Their emphasis was on automating question delivery, submission collection, and final scoring. Such systems reduced grading workload and enabled remote access, but they often reproduced the structure of paper-based quizzes instead of transforming the assessment process. The learner experience remained linear, static, and largely non-personalized.

In many learning management systems, quizzes are selected from a fixed pool and delivered through a predetermined order. Even when randomization is supported, the selection is usually probabilistic rather than adaptive. Randomization improves fairness and reduces memorization, but it does not estimate student ability or alter difficulty based on performance. Consequently, a randomized quiz is still pedagogically static.

Another limitation in traditional quiz systems is their narrow understanding of evaluation. The final score is often treated as the primary output, while process-oriented variables such as time spent, streak patterns, error bands, or topic transitions remain underutilized. Without process analytics, the system cannot meaningfully personalize the next step for the learner.

### 3.2 Adaptive Educational Systems

Adaptive educational systems emerged to address the mismatch between uniform content delivery and diverse learner needs. Peter Brusilovsky's work on adaptive hypermedia and adaptive educational systems established a foundational understanding of how digital systems can modify content presentation and navigation based on a user model. In such systems, the learner is not treated as an anonymous endpoint but as a dynamic profile whose knowledge and progress influence system behavior.

Adaptive educational platforms generally rely on one or more of the following mechanisms: learner modeling, content tagging, performance tracking, recommendation rules, and dynamic sequencing. In some systems, adaptation occurs at the level of content explanation or hint generation. In others, it occurs at the level of task difficulty or question selection. The present project belongs primarily to the second category, because its main adaptive intervention lies in selecting the next question difficulty.

The literature shows that adaptive systems are especially effective when they combine diagnostic precision with immediate feedback. This observation strongly influenced the present project. The application does not merely raise or lower difficulty; it also stores response history and generates dashboards that allow both students and teachers to observe progress trends.

### 3.3 Knowledge Tracing and Learner Modeling

A major research direction in intelligent tutoring is knowledge tracing, introduced prominently by Corbett and Anderson. Knowledge tracing seeks to estimate how much a learner has mastered a concept over time based on observed responses. While the current project does not implement a full probabilistic knowledge tracing model, it is conceptually aligned with the learner-modeling tradition because it uses recent answer history and current performance to infer how the next interaction should be structured.

Knowledge tracing models are powerful because they move from snapshot evaluation to evolving estimation. However, they typically require concept mapping, parameter estimation, and richer training data. For many classroom or prototype systems, especially those intended for a final-year project context, a fully probabilistic approach may introduce complexity that exceeds immediate implementation needs. The present project therefore adopts a lighter performance-based model while preserving the architectural possibility of later integrating more advanced tracing techniques.

### 3.4 Item Response Theory and Adaptive Testing

Item Response Theory (IRT) is central to the theory of adaptive testing because it models the relationship between learner ability and question difficulty. In standardized computer adaptive testing, IRT is often used to choose items that maximize information around the learner's estimated ability level. The major strength of IRT is statistical rigor. Its major challenge in small-scale educational systems is the requirement for calibrated item parameters and substantial response data.

The current application does not implement formal IRT parameter estimation, yet the literature remains directly relevant. The project's use of difficulty-tagged questions, dynamic selection, and progression boundaries can be understood as a practical approximation to adaptive testing principles under limited data conditions. This makes the platform suitable for classroom deployment, pilot testing, and academic demonstration without needing the large-scale calibration infrastructure required by industrial adaptive testing systems.

### 3.5 Educational Data Mining and Learning Analytics

Educational Data Mining (EDM) and learning analytics provide important justification for recording not only final quiz outcomes but also detailed interaction traces. Baker and Yacef, along with Romero and Ventura, emphasized the value of mining educational interaction data for prediction, diagnosis, intervention, and discovery. In the context of this project, each response contributes to a growing trace of learner behavior that can support analytics and future model improvement.

The present system uses this principle in a pragmatic manner. Response records store selected answer, correctness, response time, and timestamp. Attempts store total score, total correct responses, average response time, and completion status. Dashboards aggregate these records into accuracy, history, and difficulty-specific performance summaries. While the current version uses descriptive and rule-based analytics rather than predictive machine learning over a large dataset, the data architecture is already aligned with EDM principles.

### 3.6 Feedback and Formative Assessment

Feedback research by Hattie and Timperley, as well as Shute, shows that timely and meaningful feedback has a strong influence on learning outcomes. A key insight from this literature is that not all feedback is equally beneficial. Effective feedback should be timely, relevant, actionable, and aligned with learner state.

The present project incorporates this insight in several ways. First, the student receives immediate outcome feedback after submitting each answer. Second, the platform adapts the difficulty of the next question instead of merely reporting correctness. Third, final notifications and dashboard summaries communicate overall performance. Thus, the system moves beyond terminal scoring and supports formative assessment behavior.

### 3.7 Gamification and Engagement

While the current project is not a full gamified learning platform, the literature on engagement and game-inspired design remains relevant. Systems that provide visible progress, challenge calibration, and immediate response loops generally improve learner involvement. The dashboard views, adaptive progression, and live timing features in this project can be interpreted as light engagement mechanisms that support persistence without turning assessment into entertainment at the cost of rigor.

### 3.8 Research Gap and Project Positioning

The literature reveals a clear gap between highly advanced adaptive learning research and the simplified functionality of many real-world classroom quiz tools. Research systems may use knowledge tracing, Bayesian student models, or IRT-driven item selection but are often difficult to deploy in lightweight institutional settings. On the other hand, many practical quiz systems lack dynamic adaptation entirely.

The present project positions itself in this gap. It implements an operational full-stack adaptive quiz platform with explainable AI logic, role-based management, dashboards, notifications, and document-based bulk question import. It is more sophisticated than a fixed quiz system, yet more practical and auditable than a heavily parameterized research-grade adaptive testing engine. This balance makes the project educationally meaningful, technically feasible, and suitable for final-year submission.

---

## 4. Objectives of the Project

The overall objective of the project is to design and implement a web-based quiz platform that adapts question difficulty in real time according to learner performance, thereby improving personalization, engagement, and learning efficiency.

### 4.1 Functional Objectives

The first functional objective is to provide secure registration and login for both teachers and students. The second is to allow teachers to create quizzes, define availability windows, organize questions by difficulty, and import multiple questions from document files. The third is to allow students to attempt quizzes in a timed environment with clear navigation and immediate feedback. The fourth is to record every response with its correctness and response time. The fifth is to present dashboards for both students and teachers so that assessment becomes analytically meaningful rather than merely transactional.

### 4.2 Technical Objectives

The primary technical objective is to develop a modular full-stack system using a clear separation of concerns across presentation, business logic, data persistence, and adaptive intelligence layers. A related objective is to implement token-based authentication and role-based authorization to secure routes. Another technical objective is to create a robust MySQL schema capable of storing quiz content, user accounts, attempts, responses, and notifications in normalized relational form.

An important objective is to integrate an adaptive decision engine through a service boundary, enabling both an independent Python AI service and a fallback local Node.js implementation. This dual-path design improves reliability while preserving extensibility.

### 4.3 Educational Objectives

From an educational viewpoint, the objective is to keep learners within an appropriate challenge band. The system should support weaker learners by reducing difficulty when repeated struggle is detected, and it should support stronger learners by increasing difficulty when performance is consistently accurate and confident. Another educational objective is to provide feedback and analytics that are useful to both students and instructors.

### 4.4 Research and Demonstration Objectives

The project also aims to demonstrate that adaptive learning behavior can be incorporated into a production-style web application using explainable algorithms. It serves as a proof of concept for future enhancement toward machine learning, recommender systems, or advanced psychometric models.

---

## 5. Scope of the Project

The project scope includes the design and implementation of a browser-based adaptive quiz platform accessible to two user categories: teachers and students. The scope covers account creation, role management, JWT-secured access, quiz authoring, difficulty-based question organization, timed attempts, response evaluation, adaptive sequencing, result generation, dashboards, reminders, and notification generation.

The system supports quiz availability windows through start and end timestamps. It supports question creation both manually and through document-based import. It supports three fixed difficulty levels: easy, medium, and hard. It supports one-at-a-time question presentation during the quiz attempt, which allows the application to evaluate the current answer before deciding the next difficulty level.

The scope also includes analytics generation. Student dashboards provide score history, improvement traces, response speed summary, and quiz visibility information. Teacher dashboards provide class-level quiz performance, recent attempts, and difficulty-wise response accuracy. This means the project addresses not only assessment delivery but also post-assessment interpretation.

However, the scope does not include subjective or descriptive answer grading, plagiarism detection, live proctoring, multimedia-rich authoring, large-scale psychometric calibration, multilingual interface localization, or offline mobile synchronization. These are valuable extensions but lie beyond the current implementation boundary.

In summary, the system is scoped as a functional adaptive objective-quiz platform suitable for educational demonstration, institutional prototype deployment, and final-year project evaluation.

---

## 6. System Analysis

### 6.1 Existing System

The existing system, in the broad sense, refers to typical static online quiz applications or manual classroom quiz processes. In these systems, a teacher prepares a fixed set of questions and all students receive the same sequence regardless of individual performance. Questions may be randomized, but they are not usually selected adaptively according to learner behavior. The student's final score is produced after submission, and deeper analytics are either minimal or entirely absent.

Such systems exhibit several weaknesses. They assume uniform learner preparedness, which is unrealistic in heterogeneous classrooms. They provide limited responsiveness during the attempt itself. They often rely heavily on final percentage score without giving much insight into why the learner performed at a certain level. In many cases, instructors also face an operational challenge when preparing large question banks manually, especially if repeated data entry is required.

Manual paper-based or spreadsheet-based quiz management is even more limited. Scoring takes longer, adaptive sequencing is practically impossible in real time, and performance records are rarely transformed into analytics. Therefore, the existing system is administratively serviceable but pedagogically constrained.

### 6.2 Proposed System

The proposed system replaces static delivery with adaptive sequencing. It introduces a structured question bank in which each question is labeled by difficulty. During a quiz attempt, the platform starts at medium level, evaluates the student's answer, combines correctness and response-time evidence, and decides whether the next question should be easier, harder, or remain the same. This transforms the quiz into a responsive learning interaction rather than a passive questionnaire.

The proposed system also strengthens teacher workflow. Teachers can create quizzes, specify scheduling windows, add questions manually, or import them in bulk from document files. This reduces authoring friction and makes the system practical for repeated use. The student workflow is similarly improved through immediate feedback, visible timing, performance history, and result notifications.

The proposed system is also analytically richer. Instead of only final scores, it records attempts, responses, average response time, and difficulty-wise performance. Dashboards turn operational data into educational insight. As a result, the system is not merely an online test portal but an adaptive assessment and analytics platform.

### 6.3 Feasibility Study

#### 6.3.1 Technical Feasibility

The project is technically feasible because it is built entirely on mature and widely supported technologies. Angular provides a modern component-based front-end framework suited to responsive educational interfaces. Node.js and Express provide lightweight yet scalable server-side APIs. MySQL is appropriate for structured relational data with clear entity relationships. FastAPI supports an independent adaptive microservice with minimal overhead. JWT-based authentication, bcrypt-based password hashing, and RESTful routing are standard, dependable approaches for secure web applications.

The adaptive logic itself is feasible because the first version uses explainable performance-based rules rather than resource-intensive machine learning. This eliminates the need for large training datasets while still delivering dynamic behavior. The availability of a Node.js fallback implementation further improves technical robustness because quiz attempts remain functional even when the Python AI service is unavailable.

#### 6.3.2 Economic Feasibility

The project is economically feasible because it relies predominantly on open-source technologies. Angular, Node.js, Express, FastAPI, MySQL, Jest, Pytest, and Playwright do not impose direct licensing costs in the typical educational deployment scenario. Development can be performed on standard personal computing hardware without requiring specialized servers or GPUs.

The principal costs are limited to developer effort, basic hosting or laboratory infrastructure, and optional maintenance. Compared with commercial adaptive testing solutions, the proposed platform offers significant cost efficiency, especially for academic institutions seeking an in-house or pilot-scale adaptive assessment solution.

#### 6.3.3 Operational Feasibility

Operational feasibility is high because the system aligns well with common educational workflows. Teachers are already familiar with creating quizzes and question banks; the proposed system simply enhances this process with difficulty tagging, schedule controls, and import automation. Students are already accustomed to web-based interfaces for assessment, making the transition to the adaptive platform straightforward.

The dashboards and notifications also support operational adoption. Teachers gain actionable insights without needing advanced data expertise, and students receive understandable results and reminders. Since the system is web-based, it can be accessed from ordinary browsers without requiring installation on client machines.

The main operational risks involve training, content quality, and sustained maintenance. Teachers must understand how to classify questions by difficulty meaningfully, and the institution must maintain question repositories responsibly. Nonetheless, these risks are manageable and do not undermine operational feasibility.

---

## 7. System Design

System design translates the conceptual goals of adaptive learning into a concrete software blueprint. In this project, the design had to satisfy several simultaneous requirements: role-based access for teachers and students, reliable question storage and retrieval, real-time answer evaluation, adaptive difficulty selection, analytics generation, and maintainable extensibility for future AI enhancements. The resulting design adopts a layered architecture and a normalized relational database, supported by clearly separated service modules.

### 7.1 Architectural Design

The application follows a client-server architecture enriched by an optional microservice for adaptive intelligence. The front-end is a single-page Angular application that communicates with the Express backend through RESTful APIs. The backend acts as the central orchestrator. It authenticates users, validates permissions, processes teacher and student actions, interacts with the MySQL database, invokes the adaptive engine, calculates results, and generates notification records. The adaptive engine is exposed through a FastAPI service, but because educational systems should remain operational even if an auxiliary service becomes temporarily unavailable, the Node.js backend also contains a local fallback implementation of the same adaptive logic.

The architecture may be represented textually as follows:

```mermaid
flowchart LR
    A[Student Browser] --> C[Angular Frontend]
    B[Teacher Browser] --> C[Angular Frontend]
    C --> D[Express REST API]
    D --> E[Authentication and Authorization Module]
    D --> F[Quiz Management Module]
    D --> G[Attempt and Scoring Module]
    D --> H[Dashboard and Notification Module]
    F --> I[(MySQL Database)]
    G --> I
    H --> I
    G --> J[FastAPI Adaptive Service]
    G --> K[Local Adaptive Fallback]
```

This design offers important practical advantages. The Angular front-end isolates presentation logic and supports a responsive browser-based user experience. The Express backend centralizes domain rules and security enforcement. The MySQL layer provides structured persistence with referential integrity. The optional AI microservice keeps the adaptive logic replaceable. If a later version adopts Bayesian knowledge tracing, an ELO-like rating system, or a machine learning model, that change can be made in the AI layer without redesigning the entire application.

From a request-flow perspective, the system behaves as follows. A user first authenticates and receives a signed JSON Web Token. The Angular client stores this token and sends it in subsequent API requests. When a student starts a quiz, the backend validates quiz availability, creates an attempt record, retrieves the first question, and returns the remaining time. After each answer submission, the backend evaluates correctness, consults the adaptive engine, identifies the next suitable question, and responds with updated state. When the attempt finishes, the backend calculates the final score, updates dashboard-ready aggregates, and creates a notification entry. Teacher activities follow a parallel but distinct workflow centered on quiz and question management.

### 7.2 ER Diagram and Entity Relationships

The Entity-Relationship design of the system is intentionally compact but expressive. The database models both authoring-side and learning-side activity. The major entities are Users, Quizzes, Questions, Attempts, Responses, and Notifications.

A textual ER representation is shown below:

```mermaid
erDiagram
    USERS ||--o{ QUIZZES : creates
    USERS ||--o{ ATTEMPTS : attempts
    USERS ||--o{ NOTIFICATIONS : receives
    QUIZZES ||--o{ QUESTIONS : contains
    QUIZZES ||--o{ ATTEMPTS : is_taken_in
    ATTEMPTS ||--o{ RESPONSES : records
    QUESTIONS ||--o{ RESPONSES : is_answered_in

    USERS {
        int id PK
        string name
        string email
        string password
        string role
        datetime created_at
    }

    QUIZZES {
        int id PK
        string title
        string subject
        int created_by FK
        int duration_minutes
        datetime available_from
        datetime available_until
        datetime created_at
    }

    QUESTIONS {
        int id PK
        int quiz_id FK
        string difficulty
        text question_text
        json options
        string correct_answer
        int order_index
        datetime created_at
    }

    ATTEMPTS {
        int id PK
        int user_id FK
        int quiz_id FK
        decimal score
        string status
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
        string selected_answer
        boolean is_correct
        decimal response_time_seconds
        datetime answered_at
    }

    NOTIFICATIONS {
        int id PK
        int user_id FK
        string type
        string title
        text message
        boolean is_read
        datetime created_at
    }
```

The relationship structure is pedagogically meaningful. A teacher is a user who can create many quizzes. Each quiz can contain many questions, and each question belongs to exactly one quiz. A student is also a user, but in a different role, and can produce multiple attempts. Each attempt belongs to one quiz and one student. Each attempt generates many responses, and each response corresponds to one question answered during that attempt. Notifications are modeled independently because reminders and result alerts are part of the platform's communication layer.

The schema supports the system's adaptive nature in a subtle but important way. The question entity stores difficulty as an explicit attribute, which makes difficulty-aware retrieval computationally simple. The response entity stores response time and correctness, which are the two most important live signals for adaptation in the current implementation. The attempt entity stores aggregate values, enabling dashboards without requiring expensive recalculation for every view request.

### 7.3 Database Design

The database uses normalized relational design to reduce redundancy while keeping queries practical for dashboards and quiz execution. The schema is intentionally concise, which is appropriate for an academic project because it remains understandable, testable, and extensible.

#### 7.3.1 Users Table

The `users` table stores account information for both students and teachers. The `id` field is the primary key. `name` stores the display name of the user, while `email` is unique and acts as a login identifier. `password` stores the hashed password rather than a plaintext credential. `role` distinguishes student from teacher and is enforced using an enumerated value. `created_at` records the account creation time for audit and analytics purposes.

The design choice to place both teacher and student accounts in a single table simplifies authentication and session management. Role-specific behavior is not encoded in separate tables but enforced in the application layer through authorization middleware.

#### 7.3.2 Quizzes Table

The `quizzes` table stores the high-level assessment definition. The `title` and `subject` fields identify the quiz semantically. `created_by` is a foreign key referencing the user who authored the quiz. `duration_minutes` determines how long students are allowed to attempt the quiz. `available_from` and `available_until` define the scheduling window, making it possible to support open, upcoming, and closed states. `created_at` supports sorting and audit visibility.

This table is central to both teacher and student workflows. Teachers create and manage quiz metadata here, while students consume quiz visibility derived from this table. The availability fields directly influence whether a quiz can be started.

#### 7.3.3 Questions Table

The `questions` table stores the adaptive assessment content. Each row belongs to one quiz through the `quiz_id` foreign key. `difficulty` is stored as an enum with the values `easy`, `medium`, and `hard`. `question_text` stores the prompt shown to the student. `options` is stored as JSON to preserve multiple-choice options in an ordered list. `correct_answer` stores the canonical answer value. `order_index` allows deterministic sequencing among questions of the same difficulty.

The use of JSON for options offers a balanced trade-off between normalization and simplicity. A fully normalized option table would be more granular but would increase query complexity. Since the number of options per question is small and fixed-format in this project, JSON storage is practical and easy to handle in both backend and frontend.

#### 7.3.4 Attempts Table

The `attempts` table records each student's participation in a quiz. `user_id` identifies the student, and `quiz_id` identifies the quiz being attempted. `score`, `status`, `total_questions`, `total_correct`, and `avg_response_time_seconds` store the aggregated outcome of the attempt. `started_at` and `completed_at` provide time boundaries for duration tracking, dashboard reporting, and expiration logic.

This table is essential for separating a quiz definition from individual learner interactions. Multiple students can attempt the same quiz, and the same student can potentially produce multiple attempts over time depending on institutional policy.

#### 7.3.5 Responses Table

The `responses` table stores question-level evidence for each attempt. `attempt_id` links the response to a single quiz session, and `question_id` identifies the specific question answered. `selected_answer` stores what the student chose. `is_correct` stores the evaluated correctness, reducing the need to recompute correctness repeatedly. `response_time_seconds` stores how long the student needed to respond, and `answered_at` records the timestamp.

A unique constraint on `(attempt_id, question_id)` prevents the same question from being answered twice in a single attempt. This is an important integrity rule because adaptive flows may revisit difficulties, but they should not permit duplicate responses to the same question inside one attempt.

#### 7.3.6 Notifications Table

The `notifications` table stores communication items such as result alerts and upcoming quiz reminders. `user_id` indicates the recipient. `type` distinguishes reminder from result notifications. `title` and `message` store the user-facing text. `is_read` supports a future read/unread workflow, while `created_at` helps order notifications chronologically.

This entity improves the educational experience by supporting continuity outside the active attempt. It turns the system into a learning workspace rather than a one-time quiz runner.

#### 7.3.7 Schema Characteristics

The schema uses foreign keys with cascading delete behavior where appropriate. This ensures that when a quiz is removed, its associated questions, attempts, and responses do not become orphaned. The design also favors storing aggregate attempt metrics in the `attempts` table rather than calculating them repeatedly from `responses`, which improves dashboard performance.

### 7.4 Data Flow Diagrams

A Data Flow Diagram explains how data moves among users, processes, and storage layers. Although DFDs are traditionally visual, the present report describes both Level 0 and Level 1 flows textually so that the system behavior is fully understandable in narrative form.

#### 7.4.1 Level 0 DFD Description

At Level 0, the entire application is treated as a single process called the Adaptive Quiz System. The two external entities are Teacher and Student. The teacher sends registration details, login requests, quiz definitions, question content, and document files for bulk import. The system returns authentication confirmation, quiz creation results, question import status, dashboard analytics, and recent attempt summaries.

The student sends registration details, login requests, quiz start requests, answer submissions, and quiz completion requests. The system returns authentication confirmation, visible quiz listings, the current quiz question, adaptive next-question progression, final result summaries, dashboard metrics, and notifications.

Internally, the Adaptive Quiz System exchanges data with the database store and, during attempt processing, with the adaptive AI component. Thus, the highest-level DFD can be summarized as a two-actor, one-system, two-store interaction model.

#### 7.4.2 Level 1 DFD Description

At Level 1, the system is decomposed into major functional processes:

1. Authentication and Session Control.
2. Quiz and Question Management.
3. Quiz Attempt and Response Processing.
4. Adaptive Difficulty Decision Service.
5. Dashboard and Notification Generation.

In the Authentication process, a user submits sign-up or login credentials. The system validates input, hashes or compares passwords, issues JWT tokens, and retrieves user profile data. The Users table acts as the data store.

In the Quiz and Question Management process, the teacher creates quizzes, adds questions manually, edits metadata, or imports question documents. This process interacts with the Quizzes and Questions tables. Validation occurs before insertion, ensuring that the correct answer matches one of the defined options and that the difficulty label is valid.

In the Quiz Attempt and Response Processing process, the student starts a quiz. The system validates availability, creates an attempt, retrieves the first question, records response data, calculates correctness, and updates score progression. This process reads and writes the Quizzes, Questions, Attempts, and Responses tables.

The Adaptive Difficulty Decision Service receives the current difficulty, response correctness, response time, and answer history from the attempt process. It computes rolling metrics and returns the next recommended difficulty. The attempt process then retrieves the next available question closest to that recommendation.

The Dashboard and Notification Generation process aggregates completed attempt data and response-level evidence into user-facing metrics. It also creates reminder and result notifications, reading from and writing to the Attempts, Responses, Quizzes, and Notifications tables.

Taken together, the DFD description shows that the proposed system is not a monolithic quiz script but a set of interacting processes centered around a real-time assessment loop.

---

## 8. Technology Stack

Technology selection was guided by educational suitability, development practicality, modularity, and future extensibility. The chosen stack reflects the needs of a modern full-stack academic application while remaining cost-effective and understandable for student developers and examiners.

### 8.1 Frontend: Angular

The front-end of the application is implemented using Angular. Angular was selected because it supports component-oriented architecture, strong TypeScript integration, reactive forms, dependency injection, scalable routing, and predictable UI state management. These features are particularly useful in a system containing multiple forms, authenticated route flows, dashboard views, and dynamic quiz state updates.

The application uses standalone Angular components rather than a large monolithic module structure. This simplifies organization and aligns with modern Angular practices. Reactive forms are used extensively in login, signup, quiz creation, question entry, and bulk import flows because they provide validation, error-state handling, and structured form state management.

Angular is also a reasonable choice for this project because the student quiz attempt screen requires frequent UI state changes such as remaining time, current question, feedback state, and attempt completion state. A framework with strong binding and route control therefore improves maintainability and user experience.

### 8.2 Backend: Node.js and Express

The backend uses Node.js with Express. Node.js is well suited for web APIs that involve a large number of lightweight I/O operations, such as authentication, quiz retrieval, answer submission, dashboard queries, and notification listing. Express provides a minimal but flexible server framework, allowing the project to organize routes, controllers, middleware, and services cleanly.

Express also supports the layered structure adopted in this project. Routes define the HTTP interface, controllers coordinate request handling, services encapsulate reusable domain logic, middleware enforces authentication and authorization, and utilities centralize scoring and parsing logic. This separation improves readability, extensibility, and testability.

Node.js was further justified by ecosystem support. Packages such as `jsonwebtoken`, `bcrypt`, `mysql2`, `multer`, `mammoth`, and `morgan` integrate naturally with Express and reduce development friction.

### 8.3 Database: MySQL

MySQL serves as the persistent storage layer. A relational database is appropriate because the system contains well-defined entities with structured relationships: users create quizzes, quizzes contain questions, students create attempts, attempts contain responses, and users receive notifications. These relationships are naturally represented through primary and foreign keys.

MySQL offers adequate performance, maturity, portability, and broad educational familiarity. SQL is also valuable in an academic setting because it makes data retrieval and aggregation transparent. Queries used for dashboards, attempt summaries, and difficulty statistics can be inspected and reasoned about clearly.

### 8.4 AI Layer: Python FastAPI Microservice

The AI layer is implemented as a lightweight FastAPI service. FastAPI was chosen because it is concise, high-performance, and well suited for JSON-based model inference APIs. Even though the current adaptive model is rule-based, exposing it through an independent service is a strategic design decision. It introduces clear boundaries between assessment orchestration and adaptive reasoning.

This separation means that the current implementation can be enhanced later without forcing major changes to the Node.js business layer. For example, the FastAPI service could later host a machine learning classifier, an ELO-style estimator, Bayesian knowledge tracing, or a recommendation engine.

### 8.5 Authentication and Security Tools

The application uses bcrypt for password hashing and JSON Web Tokens for stateless authentication. Bcrypt is appropriate because it securely stores passwords using a one-way hash with computational cost resistance against brute-force attacks. JWT is appropriate because it supports role-bearing tokens that the frontend can attach to API requests. Middleware checks token validity and enforces role restrictions.

This combination is educationally relevant because it demonstrates secure API design while remaining simpler than session store clustering or enterprise identity integrations.

### 8.6 File Processing Utilities

Bulk question import uses `multer` and `mammoth`. Multer handles multipart form-data uploads in the Express layer, while Mammoth extracts raw text from `.docx` files. This choice directly supports the teacher use case of preparing questions offline in a document and uploading them in batch form. Since the project aims to reduce authoring friction, these tools significantly improve usability.

### 8.7 Testing and Quality Tools

Backend testing uses Jest, while the AI service contains Pytest-based tests. Front-end smoke and UI verification use Playwright. This multi-layered tool choice reflects a good engineering habit: different layers require different validation styles. Unit-level logic, API contracts, and user-facing page behavior should not all be tested in the same way.

### 8.8 Development and Build Tooling

NPM is used for package management and script execution. The Angular CLI supports development serving and production builds. Git is assumed for version control. These tools are standard in modern web development and support reproducibility, deployment preparation, and collaborative workflow.

In summary, the selected stack is appropriate because it balances modern engineering practice, open-source availability, educational relevance, and future expansion potential.

---

## 9. Implementation Details

Implementation is the stage at which the conceptual model becomes a working product. The project is implemented as a set of coordinated modules, each responsible for a distinct capability. This section explains the most important modules and the way they collaborate during actual use.

### 9.1 User Authentication Module

The authentication module handles user registration, login, and protected profile access. During sign-up, a new user provides name, email, password, and role. The backend validates required fields, hashes the password using bcrypt, and stores the user in the database. During login, the entered password is compared against the stored hash. If the credentials are valid, the server generates a JWT containing the user identity and role.

Subsequent requests from the Angular client include the token in the authorization header. Backend middleware verifies the signature and extracts the user context. Role-based middleware then determines whether the user is allowed to access a particular route. For example, teacher-only routes are protected so that students cannot create or edit quizzes, while student-only attempt routes are protected so that teachers cannot initiate quiz attempts.

This design is effective because it keeps access control centralized. Controllers do not have to reimplement authentication logic repeatedly. The module therefore contributes both to security and to code maintainability.

### 9.2 Quiz Creation and Management Module

The quiz creation module allows teachers to define a quiz title, subject, duration, and optional availability window. Once a quiz exists, the teacher can add questions manually or import them in bulk. Each question contains difficulty, question text, multiple options, correct answer, and order index.

Manual question entry uses frontend validation and backend validation together. The frontend ensures that required fields are present and that at least two options are defined. The backend performs authoritative validation, normalizes option formats, verifies that the correct answer matches one of the provided options, and then stores the question as structured data.

Bulk import extends this workflow. Teachers can upload `.docx` or `.txt` files. The backend extracts text, parses the file content, detects question boundaries, identifies options and answers, normalizes difficulty tags, and inserts the resulting questions transactionally. Transactional insertion is important because if a badly formatted file fails midway, partial and inconsistent question creation should be avoided.

The module therefore improves teacher productivity while maintaining database integrity.

### 9.3 Quiz Attempt Module

The quiz attempt module is the most dynamic part of the application. When a student clicks Start Quiz, the frontend calls the start-attempt API with the selected quiz identifier. The backend verifies that the quiz exists, that it is currently available, and that it contains at least one question. It then inserts a new attempt record and retrieves the first question, which by design begins from the medium difficulty band.

The student answers one question at a time. For each submission, the frontend sends the question identifier, selected answer, and response time. The backend checks that the attempt belongs to the requesting student, confirms that the attempt has not already expired or closed, verifies that the question belongs to the quiz, prevents duplicate answers for the same question, and stores the response.

This one-question-at-a-time flow is essential for adaptation. If the entire quiz were displayed at once, the system could not intelligently change the next question difficulty in response to the current answer. Therefore, the interaction model itself is a core part of the adaptive design.

### 9.4 Adaptive Difficulty Engine

After a student submits an answer, the backend calls the adaptive decision service. The service receives the current difficulty, current correctness, current response time, and the student's prior response history in the same attempt. It then computes rolling accuracy and average response time, applies rule-based thresholds, and returns the recommended next difficulty.

The attempt module then tries to fetch the next unanswered question at the recommended difficulty. If no question is available at that exact level, the system searches the nearest difficulty band. For example, if the adaptive service recommends `hard` but no hard question remains, the retrieval service can select the nearest remaining level rather than ending the attempt prematurely. This improves continuity and makes the system resilient even when the question bank is small.

A noteworthy implementation detail is the fallback mechanism. If the external AI service URL is absent or the service fails to respond, the backend executes the same logic locally. This ensures that adaptive functionality remains available even if the microservice is offline.

### 9.5 Result and Evaluation System

The evaluation system converts question-level evidence into meaningful outcomes. Each response stores correctness as a Boolean value. When an attempt is finalized, the backend aggregates all responses to determine total questions answered, total correct answers, average response time, and percentage score. The score is calculated as:

```text
Score (%) = (Total Correct / Total Questions Answered) x 100
```

The finalization step updates the attempt record with the computed aggregates and sets the status to `completed` or `expired` as appropriate. If time runs out before the student explicitly finishes the quiz, the attempt module can finalize the attempt automatically.

The result system also interacts with the notification service. On completion, the student receives a result notification indicating that the latest score is available. This design turns results into a continuing feedback loop rather than a hidden backend calculation.

### 9.6 Dashboard and Analytics Module

The dashboard module provides different analytics views for students and teachers. For students, the dashboard aggregates response accuracy, average response time, score history, improvement trend, and visible quizzes. It also shows notifications such as reminders and recent result alerts. These features help learners interpret not only whether they scored well, but how they have been progressing over time.

For teachers, the dashboard aggregates quiz-level performance, difficulty-specific response accuracy, and recent attempts by students. This is particularly useful in an adaptive system because the instructor may want to know whether `hard` questions are consistently too difficult, whether `easy` questions are under-challenging, or whether a particular quiz needs rebalancing.

The use of SQL aggregation queries for dashboards is a practical design choice. Rather than exporting data to an external analytics engine, the project derives useful metrics directly from the relational store. This keeps the architecture lightweight while still supporting pedagogically relevant insights.

### 9.7 Notification Module

The notification module supports reminders and results. Upcoming quiz reminders can be generated for quizzes whose availability window begins within a defined time horizon. Result alerts are created when an attempt is completed or auto-finalized. Notifications are stored in the database and then listed on the student side through a dedicated endpoint.

Although simple, this module makes the platform feel more complete as an educational product. It encourages continuity, helps students remain aware of assessment events, and provides a basis for later enhancement through email, push, or SMS delivery mechanisms.

### 9.8 Frontend Interaction Design

The Angular application implements distinct route flows for login, signup, student dashboard, student quiz attempt, and teacher dashboard. The student attempt view emphasizes clarity and low cognitive load. It shows only the current question, answer options, time remaining, and immediate feedback. The teacher dashboard emphasizes workflow efficiency by keeping quiz creation, question addition, bulk import, and analytics on the same screen.

Reactive forms, client-side validation, conditional rendering, and typed services make the front-end practical to maintain. Importantly, the interface does not merely display backend data; it also performs normalization for option formatting so that malformed legacy option strings do not degrade the student experience.

### 9.9 Error Handling and Robustness

The project includes structured backend error handling through middleware. Invalid requests generate consistent error responses rather than unhandled server crashes. On the front-end, start-attempt failures and validation errors are presented visibly to the user. This is especially important in educational systems, where silent failure can frustrate both teacher and learner.

Examples of handled failure conditions include missing quiz identifiers, attempts to start closed quizzes, attempts to answer the same question twice, missing question files during import, incorrect answer definitions, and unavailable first questions. These safeguards improve both correctness and user trust.

---

## 10. AI Algorithm for Adaptive Difficulty

The adaptive intelligence used in this project is intentionally explainable. Instead of relying on a black-box model, the current implementation uses a performance-based rule engine informed by correctness, response time, and rolling answer history. This makes the behavior understandable to teachers, developers, and evaluators, which is particularly valuable in an academic demonstration context.

### 10.1 Design Philosophy

The adaptive engine was designed around three principles. First, the next question should reflect the learner's most recent evidence rather than a fixed script. Second, adaptation should be transparent and justifiable. Third, the system should remain useful even when only a modest amount of historical data is available. These principles led to a rule-based performance model rather than a data-hungry predictive model.

### 10.2 Difficulty Representation

The system uses three ordered difficulty bands: `easy`, `medium`, and `hard`. These form a discrete ladder rather than a continuous scale. The initial question begins at `medium`, which serves as a neutral baseline. The next difficulty can move upward, downward, or remain stable depending on observed performance.

This three-band structure is appropriate for an institutional prototype because it is simple for teachers to understand when authoring questions and simple for students to experience during a short quiz. It also reduces the labeling burden compared with fine-grained item calibration.

### 10.3 Input Features Used by the Algorithm

The adaptive engine receives the following inputs after every answer submission:

1. the current difficulty level of the question just answered,
2. whether the answer was correct,
3. the response time in seconds for the current answer,
4. the response history accumulated so far in the current attempt.

From these inputs, the engine derives two rolling metrics: accuracy and average response time. These are calculated over the prior history plus the current answer.

The formulas are:

```text
Accuracy = Total Correct Answers / Total Answers Considered

Average Response Time = Sum of Response Times / Total Answers Considered
```

These metrics act as lightweight indicators of mastery and confidence. Accuracy captures correctness behavior, while response time acts as a proxy for fluency or hesitation. A student who answers correctly but takes unusually long may not yet be ready for aggressive difficulty escalation.

### 10.4 Rule-Based Adaptation Logic

The implemented rule base follows a simple but pedagogically sensible pattern:

1. If the student answers correctly, maintains rolling accuracy of at least 0.70, and responds within the speed threshold, the system raises the difficulty by one level.
2. If the student answers incorrectly and either rolling accuracy falls below 0.50 or the response time exceeds the slow threshold, the system lowers the difficulty by one level.
3. In all other cases, the system keeps the difficulty unchanged.

The implemented thresholds are deliberately conservative:

1. speed threshold for `easy` and `medium` questions: 20 seconds,
2. speed threshold for `hard` questions: 30 seconds,
3. slow threshold for demotion: 45 seconds.

This means that progression is based not only on whether the student is right, but whether the student is right with sufficient confidence and pace. Similarly, demotion is not triggered by a single error alone; it reflects sustained weakness, slow response, or both.

The returned decision includes four values: recommended next difficulty, rolling accuracy, average response time, and a human-readable reason. The reason text improves explainability for debugging, analytics, and future teacher-facing transparency.

### 10.5 Difficulty Boundary Control

Because the difficulty ladder has only three levels, the algorithm uses boundary clamping. A student already at `hard` cannot be promoted beyond `hard`, and a student already at `easy` cannot be demoted below `easy`. This is a necessary safety rule because otherwise the decision layer would create invalid states.

### 10.6 Question Selection After the Decision

Adaptive logic does not end with the decision itself. Once the next difficulty is chosen, the application must still retrieve a real question from the database. The project solves this through a nearest-priority search strategy. If the preferred difficulty contains no unanswered question, the retrieval service searches adjacent difficulties in order of closeness.

For example, assume the engine recommends `hard`, but the quiz has no unanswered hard question remaining. The system may then look for a medium question before dropping to easy. This behavior preserves assessment continuity and prevents premature quiz termination due only to content scarcity.

### 10.7 Role of Response Time and Learning Curve

Response time is used as an important secondary signal. Accuracy alone can be misleading because a student may guess correctly or may answer correctly only after excessive delay. By combining correctness with response time, the system attempts to distinguish confident performance from hesitant performance.

The learning curve is approximated through rolling history. Because the engine recomputes metrics after every answer, it inherently responds to trajectories rather than isolated events. A student who begins poorly but improves consistently will gradually accumulate a stronger accuracy profile and may then move upward in difficulty. Conversely, a student who starts well but begins to slow down or make mistakes will stop progressing or may move downward. This gives the algorithm a simple but practical notion of short-term learning trend.

### 10.8 Performance-Based Model Versus ELO-Based Model

The current implementation is best described as a performance-based adaptive model, not a full ELO or Item Response Theory model. This distinction matters academically.

In an ELO-style educational adaptation model, both learner ability and question difficulty are represented as ratings. The probability that a learner answers a question correctly may be estimated as:

```text
P(correct) = 1 / (1 + 10^((Rq - Rs) / 400))
```

where `Rs` is the student rating and `Rq` is the question rating. After each response, the student rating can be updated using:

```text
Rs(new) = Rs(old) + K x (Actual - Expected)
```

Such a model is statistically elegant because it updates learner ability continuously. However, it requires calibrated question ratings and a stable volume of response data. For many classroom systems and final-year academic projects, this creates data and maintenance overhead.

By contrast, the present project adopts a performance-based model because it is easier to explain, easier to implement, and immediately usable with a modest question bank. It still captures the essential adaptive principle: performance should influence the next challenge level. Therefore, the current approach is pedagogically meaningful even though it is simpler than ELO or IRT-based adaptive testing.

### 10.9 Worked Example of Adaptation

Consider a student who begins at medium difficulty and answers three consecutive questions with the following outcomes:

1. Question 1: correct in 16 seconds.
2. Question 2: correct in 18 seconds.
3. Question 3: correct in 14 seconds.

The rolling accuracy after the third answer is 1.00, and the average response time is under the 20-second threshold for medium difficulty. The algorithm therefore recommends the next question at hard difficulty.

Now consider another case:

1. Question 1: incorrect in 47 seconds.
2. Question 2: correct in 39 seconds.
3. Question 3: incorrect in 52 seconds.

The rolling accuracy is below 0.50 and the response pace is slow. The engine recommends moving downward to easy difficulty. This reduces frustration and attempts to restore the learner to a manageable challenge level.

### 10.10 Pedagogical Interpretation

The algorithm attempts to operationalize a familiar classroom intuition: learners should be challenged when they are doing well and supported when they are struggling. The project does not claim that this simple rule base fully models human learning. Rather, it provides a transparent first-generation adaptive mechanism that is educationally interpretable and technically sound.

---

## 11. Testing and Validation

Testing and validation are essential in an adaptive system because correctness must be ensured at multiple levels simultaneously. A conventional CRUD application may primarily require form, API, and database testing. An adaptive educational system must additionally validate decision logic, question progression, timing behavior, and analytics accuracy. The present project therefore adopts a multi-layered testing strategy.

### 11.1 Testing Strategy

The testing approach combines automated unit testing, scenario-based integration testing, UI smoke testing, and algorithm validation. The objective is not only to confirm that the application runs, but also to ensure that adaptive behavior remains stable, understandable, and resistant to common failure conditions.

The strategy is organized around four layers:

1. unit testing of backend utilities and adaptive logic,
2. validation of the Python adaptive service logic,
3. front-end smoke testing and build verification,
4. manual end-to-end scenario testing across teacher and student workflows.

This layered strategy is appropriate because each type of defect appears at a different level. A parser defect is not the same as a routing defect, and neither is the same as a flawed adaptive threshold rule.

### 11.2 Unit Testing

Unit testing focuses on isolated logic that should behave predictably given defined inputs. In the backend, Jest-based test suites validate the adaptive decision service, scoring utilities, option normalization logic, and question import parsing. These tests are especially important because the correctness of quiz progression depends on them directly.

For the adaptive service, unit tests verify that strong performance promotes the learner to a harder difficulty, weak performance demotes the learner, and boundary conditions prevent invalid progression beyond the defined difficulty range. For scoring utilities, tests verify that total score, total correct answers, and average response time are calculated accurately. For question parsing, tests verify that manually typed and document-imported question formats are interpreted correctly.

Unit tests serve two important purposes in this project. First, they prevent regression when features such as bulk import or option normalization are improved. Second, they provide academic evidence that the adaptive behavior has been formally reasoned about rather than implemented as unverified intuition.

### 11.3 Integration Testing

Integration testing verifies that multiple modules cooperate correctly. In this project, key integration concerns include the coordination between authentication and protected routes, the interaction between attempt processing and adaptive decision logic, and the consistency between dashboard queries and stored attempt data.

Important integration scenarios include:

1. a teacher creating a quiz and then adding questions to it,
2. a student starting an available quiz and receiving the first question,
3. answer submission producing correctness evaluation and next-difficulty selection,
4. attempt completion updating aggregate results and notifications,
5. imported questions being stored sequentially and then rendered properly in the student interface.

These scenarios are critical because a defect in cross-module behavior can make the system appear functionally incomplete even when each individual module works in isolation.

### 11.4 Frontend Verification

The front-end includes Playwright-based smoke tests for key entry pages such as login and signup. In addition, the Angular production build acts as a structural validation step. A successful build confirms that routes, templates, service types, and component declarations are consistent enough to compile into a deployable bundle.

During the present verification pass on the development workstation, the Angular production build completed successfully. This indicates that the current front-end source is internally consistent and deployable in production mode.

### 11.5 Adaptive Algorithm Validation

The adaptive algorithm requires a distinct validation lens because the question is not merely whether a function returns a value, but whether the returned value is pedagogically sensible given the student's observed behavior. The current validation therefore uses scenario-based cases representing strong, average, weak, and boundary-condition learners.

The Python AI service contains parallel tests that validate promotion, demotion, and lower-bound stability. This is good design practice because the adaptive logic exists both as a microservice implementation and as a backend fallback implementation. Consistency between these two paths is essential.

### 11.6 Sample Test Cases

Representative test cases for the system are shown below.

| Test Case ID | Test Objective | Input/Action | Expected Result |
|---|---|---|---|
| TC-01 | Validate signup | New user submits valid name, email, password, and role | User account is created and can log in |
| TC-02 | Validate login | Registered user submits valid credentials | JWT token is issued and protected routes become accessible |
| TC-03 | Validate quiz creation | Teacher submits quiz title, subject, duration, and availability | Quiz record is stored successfully |
| TC-04 | Validate manual question add | Teacher submits question with 4 options and valid answer | Question is inserted into the selected quiz |
| TC-05 | Validate bulk import | Teacher uploads `.docx` file containing several formatted questions | All valid questions are parsed and stored in sequence |
| TC-06 | Validate adaptive promotion | Student answers medium question correctly in a short time with strong recent history | Next question is selected from hard difficulty where available |
| TC-07 | Validate adaptive demotion | Student answers incorrectly with slow response and weak history | Next question is selected from easy difficulty where available |
| TC-08 | Validate duplicate response prevention | Student submits answer for the same question twice | System rejects the second submission |
| TC-09 | Validate time expiry | Student exceeds quiz duration | Attempt is finalized as expired and score is computed from submitted responses |
| TC-10 | Validate dashboard accuracy | Completed attempts exist for a student and teacher | Student and teacher dashboards show correct aggregates |

### 11.7 Observed Verification Results

The project includes automated backend Jest suites covering adaptive logic, scoring logic, option processing, and question import parsing. In the current verification pass, all backend test suites completed successfully, with four test suites and thirteen individual tests passing. The Angular production build also completed successfully. These outcomes provide practical confidence in code stability, especially around the logic most central to adaptive behavior and teacher workflow reliability.

The AI service also contains dedicated tests for promotion, demotion, and difficulty-bound behavior. Their presence reflects deliberate quality design, even though execution depends on the local Python environment being properly configured.

### 11.8 Validation Interpretation

The testing evidence suggests that the project is stable enough for academic demonstration and controlled educational use. The adaptive logic is deterministic and therefore easier to test than opaque machine learning models. However, algorithm correctness should not be confused with large-scale pedagogical validation. Formal educational effectiveness would require broader classroom experimentation, comparative control groups, and longitudinal learning analysis. The present testing therefore validates software behavior and prototype suitability rather than claiming statistically proven instructional superiority.

---

## 12. Results and Discussion

The implemented system demonstrates that adaptive quiz delivery can be integrated successfully into a full-stack web application without depending on a large machine learning model. The most important result is that the platform does not treat assessment as a single submit-once event. Instead, it treats assessment as a sequence of monitored interactions in which each response can influence the next question and the final interpretation of learner performance.

### 12.1 Functional Outcomes

The project achieves its primary functional goals. Teachers can create quizzes, define time windows, add questions manually, and import question sets from document files. Students can register, log in, view available quizzes, start timed attempts, answer one question at a time, receive immediate correctness feedback, and observe dashboard summaries after completion. Notifications for reminders and result availability further increase the sense of continuity.

These outcomes are significant because they show that the project is not limited to a proof-of-concept adaptive function. It is a complete application with role-based workflow support, user interface design, persistence, analytics, and operational convenience features.

### 12.2 Adaptive Behavior Observed in the Prototype

The adaptive mechanism behaves as intended under controlled scenarios. Strong and fast performance produces upward movement toward harder questions. Weak or slow performance produces downward movement toward easier questions. Stable or mixed performance tends to preserve the current difficulty. This is pedagogically valuable because it avoids both overreaction and complete rigidity.

A particularly useful property of the implementation is graceful degradation. If the exact recommended difficulty has no unanswered question remaining, the system selects the nearest available difficulty. This prevents the quiz from failing prematurely when the question bank is small or unevenly distributed across difficulty levels. For educational institutions that may not initially have a large calibrated item pool, this is an important practical advantage.

### 12.3 Dashboard and Analytics Value

The analytics layer provides results that are richer than those of conventional fixed quizzes. Accuracy percentage, average response time, score history, quiz-wise performance, and difficulty-specific accuracy allow both students and teachers to interpret the process of assessment rather than only its final score. This makes the application more suitable for formative learning contexts where the aim is improvement rather than only ranking.

For teachers, difficulty statistics are especially valuable. If a teacher observes that hard questions have extremely low accuracy while medium questions are answered comfortably, this may indicate a question-quality issue rather than merely weak learner performance. Thus, the dashboard also supports question-bank refinement.

### 12.4 Learning Efficiency Discussion

The project is designed to improve learning efficiency by reducing time spent on content that is persistently misaligned with learner ability. When a student is clearly ready for a greater challenge, the system advances more quickly. When a student is struggling, the system reduces the challenge level rather than continuing to accumulate discouraging failures. This can potentially reduce frustration, sustain attention, and preserve instructional usefulness within a short quiz duration.

However, it is academically important to state this carefully. The current project demonstrates plausible improvement in learning efficiency through design logic and controlled behavior, but it does not yet include a statistically rigorous classroom experiment with experimental and control groups. Therefore, the discussion supports a strong prototype claim rather than a finalized empirical learning-effectiveness claim.

### 12.5 Usability Discussion

From a usability perspective, the platform improves both teacher and student convenience. Teachers benefit from bulk question upload, which reduces repetitive manual data entry. Students benefit from a focused attempt screen, visible timers, clear startability status, and understandable dashboard summaries. These usability features matter because educational software frequently fails not due to weak algorithms but due to workflow friction.

### 12.6 Robustness Discussion

The project also demonstrates sound robustness choices. The backend includes validation for availability windows, duplicate responses, invalid file imports, unmatched correct answers, and missing questions. The front-end displays loading and error states rather than failing silently. The adaptive fallback logic ensures that the quiz system remains functional even if the standalone AI service is not reachable.

This robustness is important because real educational environments are messy. Students click unexpectedly, teachers upload imperfect documents, and external services can fail. A system that handles such conditions gracefully is far more valuable than one that performs well only in ideal conditions.

### 12.7 Overall Discussion

Overall, the prototype achieves a strong balance between pedagogical ambition and technical practicality. It is more advanced than a standard static quiz platform because it adapts challenge level and surfaces process analytics. At the same time, it remains understandable enough to be implemented, tested, and evaluated within the scope of a final-year academic project.

---

## 13. Advantages of the System

The proposed system offers several clear advantages over traditional quiz platforms and manual assessment methods.

First, it provides personalization. The same quiz does not feel identical to every student because question difficulty changes in response to live performance. This makes assessment more learner-aware and reduces the pedagogical rigidity of static question order.

Second, it supports formative learning. Immediate feedback and adaptive progression transform the quiz from a purely evaluative event into a guided learning interaction. Students receive signals not only about whether they are correct, but also about how their performance is influencing progression.

Third, it improves teacher productivity. Quiz authoring is simplified through structured metadata, manual question entry, and bulk import from document files. This reduces repetitive work and encourages question-bank growth.

Fourth, it provides richer analytics. The system records correctness, response time, difficulty progression, and attempt-level summaries. These data support meaningful dashboards for both teachers and students.

Fifth, it is modular and extensible. Because the adaptive logic is separated through service boundaries and supported by a backend fallback, future AI enhancements can be incorporated without rewriting the whole application.

Sixth, it is cost-effective. The system is built entirely on open-source technologies and can be deployed on standard educational infrastructure.

Seventh, it offers better resilience than a tightly coupled design. Even if the Python AI microservice is unavailable, the backend can continue operating using the local adaptive logic.

Finally, it is academically valuable. The project integrates front-end engineering, backend API design, relational database modeling, authentication, file handling, analytics, testing, and applied AI concepts in one coherent application.

---

## 14. Limitations

No academic project is complete without acknowledging its limitations. Doing so is not a weakness; it is a mark of sound engineering judgment and research honesty.

The first limitation is that the adaptive model is rule-based rather than data-driven. Although this makes it transparent and easy to test, it also means that the system does not estimate latent learner ability with the sophistication of IRT, Bayesian knowledge tracing, or trained predictive models.

The second limitation is that difficulty labels are teacher-defined. If teachers classify questions inconsistently, the quality of adaptation will be affected. The system assumes that the easy, medium, and hard tags are pedagogically meaningful.

The third limitation is that the system currently supports objective multiple-choice questions only. It does not evaluate descriptive answers, code answers, essays, or multimedia responses.

The fourth limitation is that large-scale empirical learning validation has not yet been performed. While the software behavior is testable and stable, claims about improved learning outcomes still require longitudinal classroom studies and comparative evaluation against fixed quizzes.

The fifth limitation is that the current analytics are primarily descriptive. They summarize what happened, but they do not yet predict dropout risk, recommend remedial content, or estimate concept mastery at a fine-grained level.

The sixth limitation is that quiz timing is implemented through practical web timing and backend timestamps, which are suitable for prototype and classroom use but not for high-stakes remote examination scenarios requiring advanced anti-cheating or synchronized proctoring controls.

The seventh limitation is that the file-import workflow is format-sensitive. Although the parser is robust to several realistic document patterns, highly inconsistent or visually complex source files may still require cleanup before import.

These limitations do not reduce the value of the project. Rather, they define a realistic and academically responsible boundary around what the current system achieves.

---

## 15. Future Enhancements

The current system establishes a strong base for future academic and practical enhancement. Several extensions can significantly increase both instructional value and technical sophistication.

The first major enhancement would be the integration of a true learner-modeling approach. This could take the form of Bayesian Knowledge Tracing, Deep Knowledge Tracing, ELO-style skill rating, or Item Response Theory based item selection. Such models would allow the system to estimate learner ability or concept mastery more precisely than simple threshold rules.

The second enhancement would be concept-level tagging. At present, adaptation is based primarily on general quiz difficulty. If each question were tagged by topic or learning outcome, the system could adapt not only the difficulty level but also the conceptual focus. This would make the platform much closer to a full intelligent tutoring environment.

The third enhancement would be a recommendation engine. After a quiz, the platform could recommend remedial resources, practice sets, or revision topics based on observed weaknesses. This would transform the system from an adaptive assessment platform into an adaptive learning support platform.

The fourth enhancement would be mobile application support. Although the current application is browser-based and responsive, a dedicated Android or cross-platform mobile application could improve accessibility, offline caching, and push-notification support.

The fifth enhancement would be richer analytics and visualization. Future dashboards could include cohort comparisons, question discrimination indicators, attempt heatmaps, concept-wise mastery charts, and intervention suggestions for instructors.

The sixth enhancement would be support for additional content formats. Teachers may benefit from importing PDF documents, spreadsheets, or structured LMS exports. Likewise, students may benefit from image-based or multimedia questions.

The seventh enhancement would be stronger notification and communication channels. Email alerts, push notifications, calendar integration, and reminder scheduling could make the system more operationally effective in real educational institutions.

The eighth enhancement would be proctoring and integrity support for formal examinations. Features such as browser-lock mode, session monitoring, suspicious behavior detection, or plagiarism checks would make the system more suitable for high-stakes use cases.

The ninth enhancement would be multilingual and accessibility support. Localized interfaces, screen-reader enhancements, better keyboard navigation, and low-bandwidth modes would broaden adoption.

The tenth enhancement would be deployment and scalability optimization. Containerization, cloud deployment, caching, and background job queues for reminders or analytics would strengthen production readiness.

In essence, the current project can be viewed as a strong first-generation adaptive assessment core that is ready to evolve into a broader personalized learning ecosystem.

---

## 16. Conclusion

The project titled **AI-Based Adaptive Quiz Web Application** successfully demonstrates how adaptive assessment principles can be incorporated into a modern web application using a balanced combination of full-stack development and explainable AI logic. The system addresses an important limitation of traditional online quiz platforms by replacing fixed question sequencing with performance-aware difficulty progression. This makes the assessment process more responsive, more learner-centered, and more analytically meaningful.

From a software engineering perspective, the project achieves a robust integration of Angular for the user interface, Node.js and Express for application logic, MySQL for persistent relational storage, and FastAPI for a modular adaptive intelligence service. It also includes practical features such as JWT-based authentication, role-based authorization, timed attempts, teacher dashboards, student dashboards, notifications, question import from documents, and fallback adaptive logic for service resilience.

From an educational perspective, the system supports the idea that assessment should guide learning rather than merely record outcomes. By using correctness, response time, and recent performance history to determine subsequent question difficulty, the application attempts to keep learners within an appropriate challenge band. This can improve engagement and make quiz sessions more informative for both students and teachers.

The project also illustrates an important academic lesson: meaningful AI in education does not always require a large opaque model. A transparent rule-based adaptive engine, when integrated thoughtfully into a sound system architecture, can already deliver significant pedagogical value. At the same time, the modular design leaves room for future adoption of more advanced learner-modeling techniques.

In conclusion, the system meets the stated objective of developing a web-based quiz platform that dynamically adjusts difficulty in real time based on learner performance. It stands as a practical, well-structured, and academically relevant final-year project with clear scope for future research and institutional enhancement.

---

## 17. References

[1] B. S. Bloom, "The 2 sigma problem: The search for methods of group instruction as effective as one-to-one tutoring," *Educational Researcher*, vol. 13, no. 6, pp. 4-16, 1984.

[2] P. Brusilovsky, "Adaptive hypermedia," *User Modeling and User-Adapted Interaction*, vol. 11, nos. 1-2, pp. 87-110, 2001.

[3] A. T. Corbett and J. R. Anderson, "Knowledge tracing: Modeling the acquisition of procedural knowledge," *User Modeling and User-Adapted Interaction*, vol. 4, no. 4, pp. 253-278, 1994.

[4] R. S. J. d. Baker and K. Yacef, "The state of educational data mining in 2009: A review and future visions," *Journal of Educational Data Mining*, vol. 1, no. 1, pp. 3-17, 2009.

[5] C. Romero and S. Ventura, "Educational data mining: A review of the state of the art," *IEEE Transactions on Systems, Man, and Cybernetics, Part C (Applications and Reviews)*, vol. 40, no. 6, pp. 601-618, 2010.

[6] J. Hattie and H. Timperley, "The power of feedback," *Review of Educational Research*, vol. 77, no. 1, pp. 81-112, 2007.

[7] V. J. Shute, "Focus on formative feedback," *Review of Educational Research*, vol. 78, no. 1, pp. 153-189, 2008.

[8] K. VanLehn, "The relative effectiveness of human tutoring, intelligent tutoring systems, and other tutoring systems," *Educational Psychologist*, vol. 46, no. 4, pp. 197-221, 2011.

[9] F. M. Lord, *Applications of Item Response Theory to Practical Testing Problems*. Hillsdale, NJ, USA: Lawrence Erlbaum Associates, 1980.

[10] S. Deterding, D. Dixon, R. Khaled, and L. Nacke, "From game design elements to gamefulness: Defining gamification," in *Proceedings of the 15th International Academic MindTrek Conference: Envisioning Future Media Environments*, Tampere, Finland, 2011, pp. 9-15.

---

## 18. Appendix

The appendix provides implementation-oriented supporting material that may assist examiners, developers, or future project maintainers in understanding the operational details of the application.

### 18.1 Major API Endpoints

The backend exposes a RESTful API organized by function. Representative endpoints are summarized below.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/signup` | Register a new student or teacher |
| POST | `/api/auth/login` | Authenticate a user and issue JWT |
| GET | `/api/auth/me` | Return current authenticated user profile |
| GET | `/api/quizzes` | List quizzes according to user role |
| POST | `/api/quizzes` | Create a quiz as a teacher |
| GET | `/api/quizzes/:quizId` | Retrieve quiz details and questions |
| PUT | `/api/quizzes/:quizId` | Update quiz metadata |
| DELETE | `/api/quizzes/:quizId` | Delete a quiz |
| POST | `/api/quizzes/:quizId/questions` | Add a manual question |
| POST | `/api/quizzes/:quizId/questions/import` | Import questions from `.docx` or `.txt` files |
| PUT | `/api/quizzes/questions/:questionId` | Update an existing question |
| DELETE | `/api/quizzes/questions/:questionId` | Delete a question |
| POST | `/api/attempts/start` | Start a student quiz attempt |
| POST | `/api/attempts/:attemptId/answer` | Submit one answer and get next adaptive question |
| POST | `/api/attempts/:attemptId/complete` | Finalize an attempt |
| GET | `/api/dashboard/student` | Student dashboard analytics |
| GET | `/api/dashboard/teacher` | Teacher dashboard analytics |
| GET | `/api/notifications` | List notifications for current user |
| POST | `/api/notifications/reminders/dispatch` | Dispatch upcoming quiz reminders |
| GET | `/api/health` | Health-check endpoint |

### 18.2 Sample Database Schema Summary

The operational schema contains six core tables:

1. `users` for authentication and role identity.
2. `quizzes` for quiz metadata and scheduling.
3. `questions` for difficulty-tagged multiple-choice items.
4. `attempts` for quiz session summaries.
5. `responses` for question-level answer logs.
6. `notifications` for reminders and result alerts.

This schema is sufficient for adaptive sequencing, analytics generation, and institutional prototype deployment.

### 18.3 Sample Question Import Format

The following format is accepted by the bulk-import workflow and is suitable for teacher-prepared documents:

```text
Question: What is AI?
Difficulty: easy
A. Calculator
B. Washing Machine
C. Voice Assistant
D. Keyboard
Answer: C

Question: What does ML stand for?
Difficulty: medium
A. Manual Logic
B. Machine Learning
C. Memory Link
D. Massive Language
Answer: B
```

The parser is also capable of handling several realistic line and numbering variations, which improves teacher convenience when importing Word documents.

### 18.4 Representative User Interface Screens

The application includes distinct screens for login, signup, teacher dashboard, student dashboard, and student quiz attempt. The teacher dashboard combines quiz creation, manual question entry, bulk import, and analytics in one workspace. The student dashboard shows available quizzes, notifications, score history, response-speed summary, and an improvement graph. The quiz attempt screen focuses on one question at a time with a visible timer and adaptive progression after each submission. These screens support clarity, workflow efficiency, and mobile-friendly use.

### 18.5 Deployment Notes

The application can be run locally with Angular as the front-end server, Express as the backend server, MySQL as the database, and FastAPI as the optional adaptive AI service. Because the backend contains a local fallback adaptive engine, quiz attempts remain functional even when the AI microservice is not active. This is a useful property for classroom demonstrations and academic evaluations in constrained lab environments.

### 18.6 Final Appendix Note

Taken together, the appendix materials demonstrate that the project is not merely theoretical. It is a concrete, testable, and extensible software system with real implementation detail, educational purpose, and practical workflow support.
