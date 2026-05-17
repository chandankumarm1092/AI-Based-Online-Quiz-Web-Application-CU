import { Routes } from "@angular/router";

import { authGuard } from "./core/guards/auth.guard";
import { LoginComponent } from "./features/auth/login.component";
import { SignupComponent } from "./features/auth/signup.component";
import { StudentDashboardComponent } from "./features/student/student-dashboard.component";
import { QuizAttemptComponent } from "./features/student/quiz-attempt.component";
import { TeacherDashboardComponent } from "./features/teacher/teacher-dashboard.component";

export const routes: Routes = [
  { path: "", pathMatch: "full", redirectTo: "login" },
  { path: "login", component: LoginComponent },
  { path: "signup", component: SignupComponent },
  {
    path: "student",
    component: StudentDashboardComponent,
    canActivate: [authGuard],
    data: { role: "student" }
  },
  {
    path: "student/quiz/:quizId",
    component: QuizAttemptComponent,
    canActivate: [authGuard],
    data: { role: "student" }
  },
  {
    path: "teacher",
    component: TeacherDashboardComponent,
    canActivate: [authGuard],
    data: { role: "teacher" }
  },
  { path: "**", redirectTo: "login" }
];
