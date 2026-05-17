import { DatePipe, NgFor, NgIf } from "@angular/common";
import { Component, DestroyRef, OnInit, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { forkJoin } from "rxjs";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

import { NotificationItem, StudentDashboard } from "../../core/models/dashboard.model";
import { QuizSummary } from "../../core/models/quiz.model";
import { DashboardService } from "../../core/services/dashboard.service";
import { NotificationService } from "../../core/services/notification.service";
import { QuizService } from "../../core/services/quiz.service";

@Component({
  selector: "app-student-dashboard",
  standalone: true,
  imports: [DatePipe, NgFor, NgIf, RouterLink],
  template: `
    <section class="page-section">
      <div class="panel hero">
        <span class="badge">Student Dashboard</span>
        <h1>Adaptive practice with fast feedback.</h1>
        <p class="helper-text">
          Review your score history, pace, and upcoming quizzes from one mobile-friendly workspace.
        </p>
      </div>

      <div class="cards" *ngIf="dashboard">
        <div class="card" style="background: var(--accent-soft)">
          Accuracy
          <strong>{{ dashboard.accuracy }}%</strong>
        </div>
        <div class="card" style="background: var(--sky)">
          Avg Response Time
          <strong>{{ dashboard.averageResponseTimeSeconds }}s</strong>
        </div>
        <div class="card" style="background: var(--mint)">
          Completed Attempts
          <strong>{{ dashboard.scoreHistory.length }}</strong>
        </div>
      </div>

      <div class="grid" style="grid-template-columns: 1.3fr 0.7fr">
        <div class="panel hero">
          <h2>All Quizzes</h2>
          <p class="helper-text">Open quizzes can be started now. Upcoming and closed quizzes stay visible with their status.</p>

          <div class="quiz-grid" *ngIf="quizzes.length; else emptyQuizzes">
            <article class="quiz-card" *ngFor="let quiz of quizzes">
              <div style="display: flex; justify-content: space-between; gap: 1rem; align-items: flex-start; flex-wrap: wrap">
                <span class="badge">{{ quiz.subject }}</span>
                <span class="helper-text"><strong>Status:</strong> {{ getQuizStatusLabel(quiz) }}</span>
              </div>

              <h3>{{ quiz.title }}</h3>
              <p class="helper-text">
                {{ quiz.durationMinutes }} minute adaptive session
                <span *ngIf="quiz.questionCount"> with {{ quiz.questionCount }} questions</span>
              </p>
              <p class="helper-text" *ngIf="getQuizScheduleMessage(quiz) as scheduleMessage">
                {{ scheduleMessage }}
              </p>

              <a *ngIf="isQuizStartable(quiz); else unavailableAction" class="secondary-btn" [routerLink]="['/student/quiz', quiz.id]">
                Start Quiz
              </a>

              <ng-template #unavailableAction>
                <button class="ghost-btn" type="button" disabled>
                  {{ getQuizActionLabel(quiz) }}
                </button>
              </ng-template>
            </article>
          </div>

          <ng-template #emptyQuizzes>
            <p class="helper-text">
              No quizzes are ready to start yet. Ask your teacher to add questions and open the quiz availability window.
            </p>
          </ng-template>
        </div>

        <div class="panel hero">
          <h2>Notifications</h2>
          <div class="list">
            <article class="notice" *ngFor="let notification of notifications">
              <strong>{{ notification.title }}</strong>
              <p>{{ notification.message }}</p>
              <small class="helper-text">{{ notification.created_at | date : 'medium' }}</small>
            </article>
          </div>
        </div>
      </div>

      <div class="grid" style="grid-template-columns: 1fr 1fr" *ngIf="dashboard">
        <section class="panel hero">
          <h2>Improvement Graph</h2>
          <div class="list">
            <div *ngFor="let item of dashboard.improvementGraph">
              <div style="display: flex; justify-content: space-between; gap: 1rem">
                <span>{{ item.label }}</span>
                <strong>{{ item.score }}%</strong>
              </div>
              <div class="metric-bar">
                <span [style.width.%]="item.score"></span>
              </div>
            </div>
          </div>
        </section>

        <section class="panel hero">
          <h2>Score History</h2>
          <div class="list">
            <article class="quiz-card" *ngFor="let attempt of dashboard.scoreHistory">
              <strong>{{ attempt.title }}</strong>
              <p class="helper-text">
                {{ attempt.totalCorrect }}/{{ attempt.totalQuestions }} correct in
                {{ attempt.avgResponseTimeSeconds }}s average response time
              </p>
              <span class="badge">{{ attempt.score }}%</span>
            </article>
          </div>
        </section>
      </div>
    </section>
  `
})
export class StudentDashboardComponent implements OnInit {
  private readonly quizService = inject(QuizService);
  private readonly dashboardService = inject(DashboardService);
  private readonly notificationService = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  quizzes: QuizSummary[] = [];
  notifications: NotificationItem[] = [];
  dashboard: StudentDashboard | null = null;

  ngOnInit(): void {
    forkJoin({
      quizzes: this.quizService.getQuizzes(),
      dashboard: this.dashboardService.getStudentDashboard(),
      notifications: this.notificationService.getNotifications()
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ quizzes, dashboard, notifications }) => {
        this.quizzes = quizzes;
        this.dashboard = dashboard;
        this.notifications = notifications;
      });
  }

  isQuizStartable(quiz: QuizSummary): boolean {
    if (quiz.canStart != null) {
      return quiz.canStart;
    }

    return quiz.availabilityStatus !== "closed" && quiz.availabilityStatus !== "upcoming";
  }

  getQuizStatusLabel(quiz: QuizSummary): string {
    switch (quiz.availabilityStatus) {
      case "upcoming":
        return "Upcoming";
      case "closed":
        return "Closed";
      default:
        return "Available now";
    }
  }

  getQuizActionLabel(quiz: QuizSummary): string {
    switch (quiz.availabilityStatus) {
      case "upcoming":
        return "Opens Soon";
      case "closed":
        return "Closed";
      default:
        return "Unavailable";
    }
  }

  getQuizScheduleMessage(quiz: QuizSummary): string {
    if (quiz.availabilityStatus === "upcoming" && quiz.availableFrom) {
      return `Opens ${new Date(quiz.availableFrom).toLocaleString()}`;
    }

    if (quiz.availabilityStatus === "closed" && quiz.availableUntil) {
      return `Closed ${new Date(quiz.availableUntil).toLocaleString()}`;
    }

    if (quiz.availableUntil) {
      return `Closes ${new Date(quiz.availableUntil).toLocaleString()}`;
    }

    return "Available without a closing time";
  }
}