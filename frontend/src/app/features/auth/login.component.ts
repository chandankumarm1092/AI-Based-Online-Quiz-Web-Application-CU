import { NgIf } from "@angular/common";
import { Component, DestroyRef, inject } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

import { AuthService } from "../../core/services/auth.service";
import { AuthShowcaseComponent } from "../../shared/components/auth-showcase.component";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [NgIf, ReactiveFormsModule, RouterLink, AuthShowcaseComponent],
  template: `
    <section class="auth-layout panel">
      <app-auth-showcase
        [badge]="'Adaptive Difficulty'"
        [title]="'Keep every learner in the productive zone.'"
        [description]="
          'Students get quizzes that respond to speed and accuracy in real time, while teachers get clear performance signals without extra grading effort.'
        "
        [pills]="showcasePills"
        [cards]="showcaseCards"
      ></app-auth-showcase>

      <div class="auth-form-wrap">
        <section class="auth-mobile-banner" aria-hidden="true">
          <div class="auth-mobile-banner-copy">
            <span class="badge">Smart practice</span>
            <strong>Adaptive sessions that feel guided, not rigid.</strong>
          </div>
          <div class="auth-mobile-banner-stats">
            <span><strong>3</strong> challenge levels</span>
            <span><strong>Live</strong> feedback flow</span>
          </div>
        </section>

        <form class="auth-form panel form-grid" [formGroup]="form" (ngSubmit)="submit()">
          <div class="auth-form-intro">
            <span class="auth-kicker">Secure sign-in</span>
            <h2>Welcome back</h2>
            <p class="helper-text">Sign in to continue your quiz session.</p>
          </div>

          <label>
            Email
            <input formControlName="email" type="email" placeholder="student@example.com" />
          </label>

          <label>
            Password
            <input formControlName="password" type="password" placeholder="Enter your password" />
          </label>

          <p class="error-text" *ngIf="errorMessage">{{ errorMessage }}</p>

          <button class="primary-btn" type="submit" [disabled]="form.invalid || loading">
            {{ loading ? 'Signing in...' : 'Log In' }}
          </button>

          <div class="auth-meta-row">
            <span>Student and teacher dashboards</span>
            <span>JWT protected access</span>
          </div>

          <p class="helper-text auth-switch-text">
            New here? <a routerLink="/signup">Create an account</a>
          </p>
        </form>

        <section class="auth-mobile-ribbon" aria-hidden="true">
          <span>Students</span>
          <span>Teachers</span>
          <span>Analytics</span>
        </section>
      </div>
    </section>
  `
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  loading = false;
  errorMessage = "";
  readonly showcasePills = ["Live pacing", "One-at-a-time questions", "Teacher analytics"];
  readonly showcaseCards = [
    {
      title: "For students",
      text: "Every answer can influence the next question, helping learners stay challenged without feeling lost."
    },
    {
      title: "For teachers",
      text: "Quiz performance, speed, and difficulty-level trends stay visible from a single dashboard."
    }
  ];

  readonly form = this.fb.nonNullable.group({
    email: ["", [Validators.required, Validators.email]],
    password: ["", [Validators.required, Validators.minLength(6)]]
  });

  submit(): void {
    if (this.form.invalid) {
      return;
    }

    this.loading = true;
    this.errorMessage = "";

    this.authService
      .login(this.form.getRawValue())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ user }) => {
          this.loading = false;
          this.router.navigate([this.authService.dashboardRoute(user.role)]);
        },
        error: (error) => {
          this.loading = false;
          this.errorMessage = error?.error?.message || "Unable to log in right now.";
        }
      });
  }
}
