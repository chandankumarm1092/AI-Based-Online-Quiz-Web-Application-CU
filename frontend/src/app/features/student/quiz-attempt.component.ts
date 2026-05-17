import { NgFor, NgIf, TitleCasePipe } from "@angular/common";
import { HttpErrorResponse } from "@angular/common/http";
import { Component, DestroyRef, OnInit, inject } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { interval } from "rxjs";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

import { QuizQuestion } from "../../core/models/quiz.model";
import { QuizService } from "../../core/services/quiz.service";

@Component({
  selector: "app-quiz-attempt",
  standalone: true,
  imports: [NgFor, NgIf, ReactiveFormsModule, RouterLink, TitleCasePipe],
  template: `
    <section class="page-section quiz-attempt">
      <section class="panel hero" *ngIf="startingAttempt">
        <span class="badge">Starting quiz</span>
        <h1>Preparing your first question...</h1>
        <p class="helper-text">Checking availability and loading the first adaptive prompt.</p>
      </section>

      <section class="panel hero" *ngIf="startError">
        <span class="badge">Unable to start</span>
        <h2>We couldn't open this quiz.</h2>
        <p class="error-text">{{ startError }}</p>
        <a class="primary-btn" routerLink="/student">Back to dashboard</a>
      </section>

      <div class="panel hero" *ngIf="!startingAttempt && !startError && !attemptCompleted && currentQuestion">
        <div style="display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap">
          <div>
            <span class="badge">{{ currentDifficulty | titlecase }} difficulty</span>
            <h1>{{ currentQuestion.questionText }}</h1>
          </div>
          <div class="card" style="min-width: 180px; text-align: center">
            Time Left
            <strong>{{ remainingSeconds }}s</strong>
          </div>
        </div>
      </div>

      <form
        class="panel hero form-grid"
        *ngIf="!startingAttempt && !startError && !attemptCompleted && currentQuestion"
        [formGroup]="form"
        (ngSubmit)="submitAnswer()"
      >
        <div class="option-list">
          <label class="option" *ngFor="let option of currentQuestion.options">
            <input formControlName="selectedAnswer" type="radio" [value]="option" />
            <span>{{ option }}</span>
          </label>
        </div>

        <p class="helper-text" *ngIf="feedback">{{ feedback }}</p>

        <div class="inline-actions">
          <button class="secondary-btn" type="submit" [disabled]="form.invalid || loading">
            {{ loading ? 'Submitting...' : 'Submit Answer' }}
          </button>
          <button class="ghost-btn" type="button" (click)="finishAttempt()">Finish Quiz</button>
        </div>
      </form>

      <section class="panel hero" *ngIf="attemptCompleted">
        <span class="badge">Attempt complete</span>
        <h2>Final Score: {{ finalScore }}%</h2>
        <p class="helper-text">Your responses have been graded automatically and the dashboard has been updated.</p>
        <a class="primary-btn" routerLink="/student">Back to dashboard</a>
      </section>
    </section>
  `
})
export class QuizAttemptComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly quizService = inject(QuizService);
  private readonly destroyRef = inject(DestroyRef);

  attemptId = 0;
  currentDifficulty = "medium";
  currentQuestion: QuizQuestion | null = null;
  remainingSeconds = 0;
  attemptCompleted = false;
  finalScore = 0;
  feedback = "";
  loading = false;
  startingAttempt = true;
  startError = "";
  private questionStartedAt = Date.now();
  private finishing = false;

  readonly form = this.fb.nonNullable.group({
    selectedAnswer: ["", Validators.required]
  });

  ngOnInit(): void {
    const quizId = Number(this.route.snapshot.paramMap.get("quizId"));
    this.startAttempt(quizId);

    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        if (this.attemptCompleted || this.remainingSeconds <= 0) {
          return;
        }

        this.remainingSeconds -= 1;
        if (this.remainingSeconds === 0) {
          this.finishAttempt();
        }
      });
  }

  submitAnswer(): void {
    if (!this.currentQuestion || this.form.invalid || this.loading) {
      return;
    }

    this.loading = true;
    const responseTimeSeconds = Math.max(1, Math.round((Date.now() - this.questionStartedAt) / 1000));

    this.quizService
      .submitAnswer(this.attemptId, {
        questionId: this.currentQuestion.id,
        selectedAnswer: this.form.getRawValue().selectedAnswer,
        responseTimeSeconds
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.loading = false;
          this.feedback = response.isCorrect
            ? "Previous answer: Correct. Difficulty updated for the next question."
            : "Previous answer: Incorrect. Adjusting the next question.";
          this.finalScore = response.score;
          this.currentDifficulty = response.nextDifficulty;

          if (response.attemptCompleted || !response.nextQuestion) {
            this.attemptCompleted = true;
            this.currentQuestion = null;
            return;
          }

          this.currentQuestion = response.nextQuestion;
          this.form.reset({ selectedAnswer: "" });
          this.questionStartedAt = Date.now();
        },
        error: () => {
          this.loading = false;
          this.feedback = "Unable to submit this answer right now.";
        }
      });
  }

  finishAttempt(): void {
    if (!this.attemptId || this.finishing || this.attemptCompleted) {
      return;
    }

    this.finishing = true;
    this.quizService
      .completeAttempt(this.attemptId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ summary }) => {
          this.finalScore = summary.score;
          this.attemptCompleted = true;
          this.currentQuestion = null;
        },
        error: () => {
          this.feedback = "Unable to finish the quiz right now.";
          this.finishing = false;
        }
      });
  }

  private startAttempt(quizId: number): void {
    if (!Number.isFinite(quizId) || quizId <= 0) {
      this.startingAttempt = false;
      this.startError = "This quiz link is invalid.";
      return;
    }

    this.startingAttempt = true;
    this.startError = "";
    this.feedback = "";
    this.currentQuestion = null;

    this.quizService
      .startAttempt(quizId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          if (!response.question) {
            this.startingAttempt = false;
            this.startError = "This quiz does not have a first question yet.";
            return;
          }

          this.attemptId = response.attemptId;
          this.currentDifficulty = response.currentDifficulty;
          this.currentQuestion = response.question;
          this.remainingSeconds = response.remainingSeconds;
          this.questionStartedAt = Date.now();
          this.startingAttempt = false;
        },
        error: (error) => {
          this.startingAttempt = false;
          this.startError = this.getErrorMessage(error, "Unable to start this quiz right now.");
        }
      });
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      const serverError = error.error as Record<string, unknown> | null;
      const serverMessage = serverError?.["message"];

      if (typeof serverMessage === "string" && serverMessage.trim()) {
        return serverMessage;
      }
    }

    if (error instanceof Error && error.message.trim()) {
      return error.message;
    }

    return fallback;
  }
}