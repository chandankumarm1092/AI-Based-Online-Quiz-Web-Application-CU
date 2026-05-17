import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";

import { AuthService } from "../services/auth.service";

export const authGuard: CanActivateFn = (route) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const requiredRole = route.data["role"] as "student" | "teacher" | undefined;

  if (!authService.currentUser || !authService.token) {
    return router.createUrlTree(["/login"]);
  }

  if (requiredRole && authService.currentUser.role !== requiredRole) {
    return router.createUrlTree([authService.dashboardRoute(authService.currentUser.role)]);
  }

  return true;
};
