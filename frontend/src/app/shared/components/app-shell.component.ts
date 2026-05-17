import { AsyncPipe, NgFor, NgIf } from "@angular/common";
import { Component, ElementRef, HostListener, inject } from "@angular/core";
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";

import { AuthService } from "../../core/services/auth.service";

type HeaderMenuKey = "features" | "resources";
type HeaderMenuItem = {
  label: string;
  title: string;
  description: string;
};

@Component({
  selector: "app-shell",
  standalone: true,
  imports: [AsyncPipe, NgFor, NgIf, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="app-shell">
      <header class="container panel topbar">
        <a class="brand-lockup" routerLink="/login">
          <span class="brand-mark">AQ</span>
          <div>
            <strong>Adaptive Quiz AI</strong>
            <div class="helper-text">AI-powered quizzes with responsive analytics</div>
          </div>
        </a>

        <nav class="topbar-actions" [class.topbar-actions--guest]="!(authService.user$ | async)">
          <div
            class="nav-menu-group"
            (mouseenter)="openMenu('features')"
            (mouseleave)="closeMenu()"
          >
            <button
              class="nav-link nav-menu-trigger"
              type="button"
              [class.active]="activeMenu === 'features'"
              [attr.aria-expanded]="activeMenu === 'features'"
              (click)="toggleMenu('features')"
            >
              Features
              <span class="nav-caret">&#9662;</span>
            </button>

            <section class="nav-dropdown" *ngIf="activeMenu === 'features'">
              <article class="nav-dropdown-item" *ngFor="let item of featureItems">
                <span class="nav-dropdown-icon">{{ item.label }}</span>
                <div>
                  <strong>{{ item.title }}</strong>
                  <p>{{ item.description }}</p>
                </div>
              </article>
            </section>
          </div>

          <div
            class="nav-menu-group"
            (mouseenter)="openMenu('resources')"
            (mouseleave)="closeMenu()"
          >
            <button
              class="nav-link nav-menu-trigger"
              type="button"
              [class.active]="activeMenu === 'resources'"
              [attr.aria-expanded]="activeMenu === 'resources'"
              (click)="toggleMenu('resources')"
            >
              Resources
              <span class="nav-caret">&#9662;</span>
            </button>

            <section class="nav-dropdown" *ngIf="activeMenu === 'resources'">
              <article class="nav-dropdown-item" *ngFor="let item of resourceItems">
                <span class="nav-dropdown-icon">{{ item.label }}</span>
                <div>
                  <strong>{{ item.title }}</strong>
                  <p>{{ item.description }}</p>
                </div>
              </article>
            </section>
          </div>

          <ng-container *ngIf="authService.user$ | async as user; else guestLinks">
            <a
              *ngIf="user.role === 'student'"
              class="nav-link"
              routerLink="/student"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: true }"
            >
              Student Dashboard
            </a>
            <a
              *ngIf="user.role === 'teacher'"
              class="nav-link"
              routerLink="/teacher"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: true }"
            >
              Teacher Dashboard
            </a>
            <button class="ghost-btn topbar-logout" type="button" (click)="logout()">Log Out</button>
          </ng-container>

          <ng-template #guestLinks>
            <a class="nav-link" routerLink="/login" routerLinkActive="active">Login</a>
            <a class="nav-link" routerLink="/signup" routerLinkActive="active">Signup</a>
          </ng-template>
        </nav>
      </header>

      <main class="container">
        <router-outlet></router-outlet>
      </main>

      <footer class="container panel app-footer">
        <div class="app-footer-grid">
          <section class="app-footer-brand">
            <div class="brand-lockup">
              <span class="brand-mark">AQ</span>
              <div>
                <strong>Adaptive Quiz AI</strong>
                <div class="helper-text">Smarter assessment for students and teachers</div>
              </div>
            </div>
            <p>
              Designed to keep learners in the right challenge zone while giving teachers cleaner performance
              visibility, faster quiz setup, and more useful classroom analytics.
            </p>
            <div class="app-footer-tags">
              <span>Adaptive difficulty</span>
              <span>Teacher dashboards</span>
              <span>Student progress</span>
            </div>
          </section>

          <section class="app-footer-column">
            <h3>Quick Links</h3>
            <a routerLink="/login">Login</a>
            <a routerLink="/signup">Create account</a>
            <a routerLink="/student">Student area</a>
            <a routerLink="/teacher">Teacher area</a>
          </section>

          <section class="app-footer-column">
            <h3>Platform Highlights</h3>
            <p>Difficulty adjusts according to correctness, pace, and recent attempt history.</p>
            <p>Teachers can add questions manually or import them in bulk from documents.</p>
            <p>Students receive a focused, timer-aware quiz experience with immediate feedback.</p>
          </section>
        </div>

        <div class="app-footer-bottom">
          <span>&copy; {{ currentYear }} Adaptive Quiz AI</span>
          <span>Built for adaptive learning, cleaner evaluation, and stronger classroom insight.</span>
        </div>
      </footer>
    </div>
  `
})
export class AppShellComponent {
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly currentYear = new Date().getFullYear();
  activeMenu: HeaderMenuKey | null = null;
  readonly featureItems: HeaderMenuItem[] = [
    {
      label: "AD",
      title: "Adaptive Difficulty",
      description: "Questions move between easy, medium, and hard bands using accuracy and response speed."
    },
    {
      label: "TD",
      title: "Teacher Dashboards",
      description: "Teachers can track attempts, score patterns, and difficulty-wise performance in one place."
    },
    {
      label: "BI",
      title: "Bulk Imports",
      description: "Question sets can be uploaded from Word or text files for faster quiz preparation."
    }
  ];
  readonly resourceItems: HeaderMenuItem[] = [
    {
      label: "QF",
      title: "Quiz Flow",
      description: "Students get a timer-aware, one-question-at-a-time experience with live progression."
    },
    {
      label: "AN",
      title: "Analytics",
      description: "Accuracy, response-time trends, and score history make the results easier to interpret."
    },
    {
      label: "PR",
      title: "Project Report",
      description: "The platform is backed by full documentation, architecture notes, and submission-ready reporting."
    }
  ];

  constructor(public readonly authService: AuthService, private readonly router: Router) {}

  openMenu(menu: HeaderMenuKey): void {
    this.activeMenu = menu;
  }

  closeMenu(): void {
    this.activeMenu = null;
  }

  toggleMenu(menu: HeaderMenuKey): void {
    this.activeMenu = this.activeMenu === menu ? null : menu;
  }

  @HostListener("document:click", ["$event"])
  handleDocumentClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.closeMenu();
    }
  }

  logout(): void {
    this.closeMenu();
    this.authService.logout();
    this.router.navigate(["/login"]);
  }
}
