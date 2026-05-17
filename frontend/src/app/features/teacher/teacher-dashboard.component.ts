import { DatePipe, DecimalPipe, NgFor, NgIf, TitleCasePipe } from "@angular/common";
import { Component, DestroyRef, OnInit, inject } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { forkJoin } from "rxjs";

import { TeacherDashboard } from "../../core/models/dashboard.model";
import { QuizSummary } from "../../core/models/quiz.model";
import { DashboardService } from "../../core/services/dashboard.service";
import { QuizService } from "../../core/services/quiz.service";

const OPTION_SPLIT_PATTERN = /(?:^|\s)([A-Z][.)]\s*.*?)(?=\s+[A-Z][.)]\s+|$)/g;

type QuestionControlName = "quizId" | "questionText" | "optionsInput" | "correctAnswer";
type QuestionImportControlName = "quizId";

function cleanOptionText(value: unknown): string {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeOptionInput(rawValue: string): string[] {
  const text = String(rawValue || "")
    .replace(/\r\n/g, "\n")
    .trim();

  if (!text) {
    return [];
  }

  return text
    .split("\n")
    .map((line) => cleanOptionText(line))
    .filter(Boolean)
    .flatMap((line) => {
      const enumeratedOptions = Array.from(line.matchAll(OPTION_SPLIT_PATTERN), (match) => cleanOptionText(match[1]));
      if (enumeratedOptions.length > 1) {
        return enumeratedOptions;
      }

      if (line.includes(",")) {
        return line
          .split(",")
          .map((part) => cleanOptionText(part))
          .filter(Boolean);
      }

      return [line];
    });
}

@Component({
  selector: "app-teacher-dashboard",
  standalone: true,
  imports: [DatePipe, DecimalPipe, NgFor, NgIf, ReactiveFormsModule, TitleCasePipe],
  template: `
    <section class="page-section">
      <div class="panel hero">
        <span class="badge">Teacher Dashboard</span>
        <h1>Author quizzes and monitor class performance.</h1>
        <p class="helper-text">
          Create adaptive assessments, add tagged questions, and review difficulty-level accuracy in one place.
        </p>
      </div>

      <div class="cards">
        <div class="card" style="background: var(--accent-soft)">
          Quizzes
          <strong>{{ quizzes.length }}</strong>
        </div>
        <div class="card" style="background: var(--sky)">
          Total Attempts
          <strong>{{ totalAttempts }}</strong>
        </div>
        <div class="card" style="background: var(--mint)">
          Avg Score
          <strong>{{ averageClassScore | number : '1.0-1' }}%</strong>
        </div>
      </div>

      <div class="grid" style="grid-template-columns: 1fr 1fr">
        <form class="panel hero form-grid" [formGroup]="quizForm" (ngSubmit)="createQuiz()">
          <div>
            <h2>Create Quiz</h2>
            <p class="helper-text">Define timing and availability before you add adaptive questions.</p>
          </div>

          <label>
            Title
            <input formControlName="title" type="text" />
          </label>

          <label>
            Subject
            <input formControlName="subject" type="text" />
          </label>

          <label>
            Duration (minutes)
            <input formControlName="durationMinutes" type="number" min="5" />
          </label>

          <label>
            Available From
            <input formControlName="availableFrom" type="datetime-local" />
          </label>

          <label>
            Available Until
            <input formControlName="availableUntil" type="datetime-local" />
          </label>

          <button class="secondary-btn" type="submit" [disabled]="quizForm.invalid || savingQuiz">
            {{ savingQuiz ? 'Saving...' : 'Create Quiz' }}
          </button>
        </form>

        <form class="panel hero form-grid" [formGroup]="questionForm" (ngSubmit)="addQuestion()">
          <div>
            <h2>Add Question</h2>
            <p class="helper-text">Questions are grouped into easy, medium, and hard bands for adaptation.</p>
          </div>

          <label>
            Quiz
            <select formControlName="quizId" [class.input-invalid]="hasQuestionControlError('quizId')">
              <option [ngValue]="null">Select a quiz</option>
              <option *ngFor="let quiz of quizzes" [ngValue]="quiz.id">{{ quiz.title }}</option>
            </select>
          </label>
          <p class="error-text" *ngIf="hasQuestionControlError('quizId')">Select the quiz that should receive this question.</p>

          <label>
            Difficulty
            <select formControlName="difficulty">
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>

          <label>
            Question Text
            <textarea
              formControlName="questionText"
              [class.input-invalid]="hasQuestionControlError('questionText')"
              placeholder="Type the full question students should answer"
            ></textarea>
          </label>
          <p class="error-text" *ngIf="hasQuestionControlError('questionText')">Question text is required.</p>

          <label>
            Options (one per line or comma separated)
            <textarea
              formControlName="optionsInput"
              [class.input-invalid]="hasQuestionControlError('optionsInput')"
              placeholder="A. Calculator&#10;B. Washing Machine&#10;C. Voice Assistant (like Siri)&#10;D. Keyboard"
            ></textarea>
          </label>
          <p class="helper-text">You can also paste options in one line like A. ... B. ... C. ... D. ....</p>
          <p class="error-text" *ngIf="hasQuestionControlError('optionsInput')">Enter at least two answer options.</p>

          <label>
            Correct Answer
            <input
              formControlName="correctAnswer"
              type="text"
              [class.input-invalid]="hasQuestionControlError('correctAnswer')"
              placeholder="C. Voice Assistant (like Siri)"
            />
          </label>
          <p class="error-text" *ngIf="hasQuestionControlError('correctAnswer')">Correct answer is required.</p>

          <label>
            Order Index
            <input formControlName="orderIndex" type="number" min="0" />
          </label>

          <p class="error-text" *ngIf="questionErrorMessage">{{ questionErrorMessage }}</p>

          <button class="primary-btn" type="submit" [disabled]="savingQuestion">
            {{ savingQuestion ? 'Saving...' : 'Add Question' }}
          </button>
        </form>
      </div>

      <section class="panel hero import-panel">
        <form class="form-grid" [formGroup]="questionImportForm" (ngSubmit)="importQuestions(importFilesInput)">
          <div>
            <span class="badge">Bulk Upload</span>
            <h2>Import Questions From Files</h2>
            <p class="helper-text">
              Upload multiple Word or text files at once. Each file can contain one or many questions, and they will be
              added sequentially to the selected quiz.
            </p>
          </div>

          <div class="import-meta-grid">
            <label>
              Quiz
              <select formControlName="quizId" [class.input-invalid]="hasQuestionImportControlError('quizId')">
                <option [ngValue]="null">Select a quiz</option>
                <option *ngFor="let quiz of quizzes" [ngValue]="quiz.id">{{ quiz.title }}</option>
              </select>
            </label>

            <label>
              Default Difficulty
              <select formControlName="defaultDifficulty">
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </label>
          </div>
          <p class="error-text" *ngIf="hasQuestionImportControlError('quizId')">Choose the quiz that should receive the imported questions.</p>

          <label class="upload-well">
            Upload Documents
            <input
              #importFilesInput
              type="file"
              accept=".docx,.txt"
              multiple
              (change)="onImportFilesSelected($event)"
            />
            <span class="helper-text">
              Supported files: .docx and .txt. If you have an older .doc file, save it as .docx before uploading.
            </span>
          </label>

          <div class="upload-summary" *ngIf="selectedImportFiles.length">
            <strong>{{ selectedImportFiles.length }} file(s) ready to import</strong>
            <div class="upload-file-list">
              <span class="upload-file" *ngFor="let file of selectedImportFiles">{{ file.name }}</span>
            </div>
          </div>

          <section class="notice import-template-card">
            <strong>Recommended document format</strong>
            <pre class="import-template">Question: What is AI?
Difficulty: easy
A. Calculator
B. Washing Machine
C. Voice Assistant (like Siri)
D. Keyboard
Answer: C

Question: What does ML stand for?
Difficulty: medium
A. Manual Logic
B. Machine Learning
C. Memory Link
D. Massive Language
Answer: B</pre>
            <p class="helper-text">
              You can put several questions in one file, or upload several files together. The import keeps their order.
            </p>
          </section>

          <p class="error-text" *ngIf="questionImportErrorMessage">{{ questionImportErrorMessage }}</p>
          <p class="success-text" *ngIf="questionImportSuccessMessage">{{ questionImportSuccessMessage }}</p>

          <button class="secondary-btn" type="submit" [disabled]="uploadingQuestionFiles">
            {{ uploadingQuestionFiles ? 'Importing...' : 'Import Questions From Files' }}
          </button>
        </form>
      </section>

      <div class="grid" style="grid-template-columns: 1.1fr 0.9fr">
        <section class="panel hero">
          <h2>Your Quizzes</h2>
          <div class="quiz-grid">
            <article class="quiz-card" *ngFor="let quiz of quizzes">
              <span class="badge">{{ quiz.subject }}</span>
              <h3>{{ quiz.title }}</h3>
              <p class="helper-text">{{ quiz.questionCount || 0 }} questions, {{ quiz.durationMinutes }} minutes</p>
              <p class="helper-text" *ngIf="quiz.availableFrom">Opens {{ quiz.availableFrom | date : 'medium' }}</p>
            </article>
          </div>
        </section>

        <section class="panel hero" *ngIf="dashboard">
          <h2>Difficulty Stats</h2>
          <div class="list">
            <article class="quiz-card" *ngFor="let stat of dashboard.difficultyStats">
              <div style="display: flex; justify-content: space-between; gap: 1rem">
                <strong>{{ stat.difficulty | titlecase }}</strong>
                <span>{{ stat.responsesCount }} responses</span>
              </div>
              <div class="metric-bar">
                <span [style.width.%]="stat.accuracyPercentage"></span>
              </div>
              <p class="helper-text">Accuracy {{ stat.accuracyPercentage }}%</p>
            </article>
          </div>
        </section>
      </div>

      <div class="grid" style="grid-template-columns: 1fr 1fr" *ngIf="dashboard">
        <section class="panel hero table-card">
          <h2>Class Performance</h2>
          <table class="table">
            <thead>
              <tr>
                <th>Quiz</th>
                <th>Attempts</th>
                <th>Avg Score</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of dashboard.quizPerformance">
                <td>{{ item.title }}</td>
                <td>{{ item.attempts_count }}</td>
                <td>{{ item.average_score || 0 | number : '1.0-1' }}%</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section class="panel hero table-card">
          <h2>Recent Attempts</h2>
          <table class="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Quiz</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of dashboard.recentAttempts">
                <td>{{ item.student_name }}</td>
                <td>{{ item.title }}</td>
                <td>{{ item.score }}%</td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>
    </section>
  `
})
export class TeacherDashboardComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly quizService = inject(QuizService);
  private readonly dashboardService = inject(DashboardService);
  private readonly destroyRef = inject(DestroyRef);

  quizzes: QuizSummary[] = [];
  dashboard: TeacherDashboard | null = null;
  savingQuiz = false;
  savingQuestion = false;
  uploadingQuestionFiles = false;
  questionErrorMessage = "";
  questionImportErrorMessage = "";
  questionImportSuccessMessage = "";
  questionFormSubmitted = false;
  questionImportFormSubmitted = false;
  selectedImportFiles: File[] = [];

  readonly quizForm = this.fb.nonNullable.group({
    title: ["", Validators.required],
    subject: ["", Validators.required],
    durationMinutes: [15, Validators.required],
    availableFrom: [""],
    availableUntil: [""]
  });

  readonly questionForm = this.fb.group({
    quizId: [null as number | null, Validators.required],
    difficulty: ["medium", Validators.required],
    questionText: ["", Validators.required],
    optionsInput: ["", Validators.required],
    correctAnswer: ["", Validators.required],
    orderIndex: [0, Validators.required]
  });

  readonly questionImportForm = this.fb.group({
    quizId: [null as number | null, Validators.required],
    defaultDifficulty: ["medium", Validators.required]
  });

  get totalAttempts(): number {
    return this.dashboard?.quizPerformance.reduce((sum, item) => sum + Number(item.attempts_count || 0), 0) || 0;
  }

  get averageClassScore(): number {
    const scores = this.dashboard?.quizPerformance
      .map((item) => Number(item.average_score || 0))
      .filter((score) => score > 0) || [];

    if (!scores.length) {
      return 0;
    }

    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }

  ngOnInit(): void {
    this.loadData();
  }

  hasQuestionControlError(controlName: QuestionControlName): boolean {
    const control = this.questionForm.controls[controlName];
    return control.invalid && (control.touched || this.questionFormSubmitted);
  }

  hasQuestionImportControlError(controlName: QuestionImportControlName): boolean {
    const control = this.questionImportForm.controls[controlName];
    return control.invalid && (control.touched || this.questionImportFormSubmitted);
  }

  onImportFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.selectedImportFiles = Array.from(input?.files || []);
    this.questionImportErrorMessage = "";
    this.questionImportSuccessMessage = "";
  }

  createQuiz(): void {
    if (this.quizForm.invalid) {
      return;
    }

    this.savingQuiz = true;
    const payload = this.quizForm.getRawValue();

    this.quizService
      .createQuiz({
        ...payload,
        availableFrom: payload.availableFrom || null,
        availableUntil: payload.availableUntil || null
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.savingQuiz = false;
        this.quizForm.reset({
          title: "",
          subject: "",
          durationMinutes: 15,
          availableFrom: "",
          availableUntil: ""
        });
        this.loadData();
      });
  }

  addQuestion(): void {
    this.questionFormSubmitted = true;
    this.questionErrorMessage = "";

    if (this.questionForm.invalid) {
      this.questionForm.markAllAsTouched();
      this.questionErrorMessage = "Fill in all required fields before adding the question.";
      return;
    }

    const payload = this.questionForm.getRawValue();
    const options = normalizeOptionInput(String(payload.optionsInput || ""));

    if (options.length < 2) {
      this.questionErrorMessage = "Add at least two separate answer options.";
      return;
    }

    this.savingQuestion = true;

    this.quizService
      .addQuestion(Number(payload.quizId), {
        difficulty: String(payload.difficulty),
        questionText: String(payload.questionText),
        options,
        correctAnswer: String(payload.correctAnswer),
        orderIndex: Number(payload.orderIndex || 0)
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.savingQuestion = false;
          this.questionErrorMessage = "";
          this.questionFormSubmitted = false;
          this.questionForm.patchValue({
            difficulty: "medium",
            questionText: "",
            optionsInput: "",
            correctAnswer: "",
            orderIndex: 0
          });
          this.questionForm.markAsPristine();
          this.questionForm.markAsUntouched();
          this.loadData();
        },
        error: (error) => {
          this.savingQuestion = false;
          this.questionErrorMessage = error?.error?.message || "Unable to add question right now.";
        }
      });
  }

  importQuestions(fileInput: HTMLInputElement): void {
    this.questionImportFormSubmitted = true;
    this.questionImportErrorMessage = "";
    this.questionImportSuccessMessage = "";

    if (this.questionImportForm.invalid) {
      this.questionImportForm.markAllAsTouched();
      this.questionImportErrorMessage = "Choose the quiz and default difficulty before importing.";
      return;
    }

    if (!this.selectedImportFiles.length) {
      this.questionImportErrorMessage = "Select at least one .docx or .txt file to import.";
      return;
    }

    const payload = this.questionImportForm.getRawValue();
    this.uploadingQuestionFiles = true;

    this.quizService
      .importQuestions(Number(payload.quizId), {
        defaultDifficulty: String(payload.defaultDifficulty || "medium"),
        files: this.selectedImportFiles
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.uploadingQuestionFiles = false;
          this.questionImportFormSubmitted = false;
          this.questionImportErrorMessage = "";
          this.questionImportSuccessMessage =
            result.message || `Imported ${result.importedCount} question(s) from ${result.filesProcessed} file(s).`;
          this.selectedImportFiles = [];
          fileInput.value = "";
          this.questionImportForm.patchValue({ defaultDifficulty: "medium" });
          this.questionImportForm.markAsPristine();
          this.questionImportForm.markAsUntouched();
          this.loadData();
        },
        error: (error) => {
          this.uploadingQuestionFiles = false;
          this.questionImportErrorMessage = error?.error?.message || "Unable to import questions right now.";
        }
      });
  }

  private loadData(): void {
    forkJoin({
      quizzes: this.quizService.getQuizzes(),
      dashboard: this.dashboardService.getTeacherDashboard()
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ quizzes, dashboard }) => {
        this.quizzes = quizzes;
        this.dashboard = dashboard;

        if (!this.questionForm.value.quizId && quizzes.length) {
          this.questionForm.patchValue({ quizId: quizzes[0].id });
        }

        if (!this.questionImportForm.value.quizId && quizzes.length) {
          this.questionImportForm.patchValue({ quizId: quizzes[0].id });
        }
      });
  }
}