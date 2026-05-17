import { NgIf } from "@angular/common";
import { Component, DestroyRef, inject } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";

import { AuthService } from "../../core/services/auth.service";
import { UserRole } from "../../core/models/user.model";
import { AuthShowcaseComponent } from "../../shared/components/auth-showcase.component";

@Component({
  selector: "app-signup",
  standalone: true,
  imports: [NgIf, ReactiveFormsModule, RouterLink, AuthShowcaseComponent],
  template: `
    <section class="auth-layout panel">
      <app-auth-showcase
        [badge]="'Teacher + Student Roles'"
        [title]="'Create the account that fits your workflow.'"
        [description]="
          'Teachers build adaptive assessments, while students get a focused quiz experience that reacts to confidence, pace, and accuracy.'
        "
        [pills]="showcasePills"
        [cards]="showcaseCards"
      ></app-auth-showcase>

      <div class="auth-form-wrap">
        <section class="auth-mobile-banner" aria-hidden="true">
          <div class="auth-mobile-banner-copy">
            <span class="badge">Classroom ready</span>
            <strong>Create one account and step into adaptive teaching or learning.</strong>
          </div>
          <div class="auth-mobile-banner-stats">
            <span><strong>Bulk</strong> question uploads</span>
            <span><strong>Instant</strong> role-based access</span>
          </div>
        </section>

        <form class="auth-form panel form-grid" [formGroup]="form" (ngSubmit)="submit()">
          <div class="auth-form-intro">
            <span class="auth-kicker">Get started</span>
            <h2>Create account</h2>
            <p class="helper-text">Use a secure password and choose the right role for the dashboard.</p>
          </div>

          <label>
            Full name
            <input formControlName="name" type="text" placeholder="Asha Patel" />
          </label>

          <label>
            Email
            <input formControlName="email" type="email" placeholder="asha@example.com" />
          </label>

          <label>
            Password
            <input formControlName="password" type="password" placeholder="At least 6 characters" />
          </label>

          <label>
            Role
            <select formControlName="role">
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
            </select>
          </label>

          <div class="auth-role-grid">
            <article class="auth-role-card" [class.active]="form.controls.role.value === 'student'">
              <strong>Student</strong>
              <span>Attempt quizzes, get adaptive difficulty, and track progress over time.</span>
            </article>
            <article class="auth-role-card" [class.active]="form.controls.role.value === 'teacher'">
              <strong>Teacher</strong>
              <span>Create quizzes, upload questions in bulk, and review class analytics.</span>
            </article>
          </div>

          <p class="error-text" *ngIf="errorMessage">{{ errorMessage }}</p>

          <button class="secondary-btn" type="submit" [disabled]="form.invalid || loading">
            {{ loading ? 'Creating...' : 'Create Account' }}
          </button>

          <p class="helper-text auth-switch-text">
            Already have an account? <a routerLink="/login">Back to login</a>
          </p>
        </form>

        <section class="auth-mobile-ribbon" aria-hidden="true">
          <span>Adaptive AI</span>
          <span>Role setup</span>
          <span>Quick start</span>
        </section>
      </div>
    </section>
  `
})
export class SignupComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  loading = false;
  errorMessage = "";
  readonly showcasePills = ["Student practice", "Teacher authoring", "Bulk document upload"];
  readonly showcaseCards = [
    {
      title: "Adaptive by design",
      text: "Questions move between easy, medium, and hard bands according to real attempt performance."
    },
    {
      title: "Ready for classrooms",
      text: "Scheduling, dashboards, and role-based access make the platform feel closer to a real learning tool."
    }
  ];

  readonly form = this.fb.nonNullable.group({
    name: ["", [Validators.required]],
    email: ["", [Validators.required, Validators.email]],
    password: ["", [Validators.required, Validators.minLength(6)]],
    role: ["student" as UserRole, [Validators.required]]
  });

  submit(): void {
    if (this.form.invalid) {
      return;
    }

    this.loading = true;
    this.errorMessage = "";

    this.authService
      .signup(this.form.getRawValue())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ user }) => {
          this.loading = false;
          this.router.navigate([this.authService.dashboardRoute(user.role)]);
        },
        error: (error) => {
          this.loading = false;
          this.errorMessage = error?.error?.message || "Unable to create the account right now.";
        }
      });
  }
}
