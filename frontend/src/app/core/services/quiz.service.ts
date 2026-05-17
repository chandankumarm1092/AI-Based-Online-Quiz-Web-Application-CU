import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, map } from "rxjs";

import {
  AnswerResponse,
  AttemptStartResponse,
  QuestionImportResult,
  QuizDetail,
  QuizQuestion,
  QuizSummary
} from "../models/quiz.model";

const OPTION_SPLIT_PATTERN = /(?:^|\s)([A-Z][.)]\s*.*?)(?=\s+[A-Z][.)]\s+|$)/g;

function cleanOptionText(value: unknown): string {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeOptions(rawOptions: unknown): string[] {
  if (Array.isArray(rawOptions)) {
    return rawOptions.flatMap((option) => normalizeOptions(option));
  }

  const text = String(rawOptions ?? "")
    .replace(/\r\n/g, "\n")
    .trim();

  if (!text) {
    return [];
  }

  if (text.startsWith("[") && text.endsWith("]")) {
    try {
      const parsed = JSON.parse(text) as unknown;
      if (Array.isArray(parsed)) {
        return normalizeOptions(parsed);
      }
    } catch {
      // Fall through and treat the string as raw option text.
    }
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

@Injectable({ providedIn: "root" })
export class QuizService {
  private readonly apiUrl = "http://localhost:5000/api";

  constructor(private readonly http: HttpClient) {}

  getQuizzes(): Observable<QuizSummary[]> {
    return this.http.get<{ quizzes: unknown[] }>(`${this.apiUrl}/quizzes`).pipe(
      map((response) => response.quizzes.map((quiz) => this.mapQuizSummary(quiz)))
    );
  }

  getQuizById(quizId: number): Observable<QuizDetail> {
    return this.http.get<{ quiz: unknown }>(`${this.apiUrl}/quizzes/${quizId}`).pipe(
      map((response) => {
        const quiz = response.quiz as Record<string, unknown>;
        return {
          ...this.mapQuizSummary(quiz),
          questions: ((quiz["questions"] as unknown[]) || []).map((question) => this.mapQuestion(question))
        };
      })
    );
  }

  createQuiz(payload: {
    title: string;
    subject: string;
    durationMinutes: number;
    availableFrom: string | null;
    availableUntil: string | null;
  }): Observable<QuizSummary> {
    return this.http.post<{ quiz: unknown }>(`${this.apiUrl}/quizzes`, payload).pipe(
      map((response) => this.mapQuizSummary(response.quiz))
    );
  }

  addQuestion(
    quizId: number,
    payload: {
      difficulty: string;
      questionText: string;
      options: string[];
      correctAnswer: string;
      orderIndex: number;
    }
  ): Observable<QuizQuestion> {
    return this.http.post<{ question: unknown }>(`${this.apiUrl}/quizzes/${quizId}/questions`, payload).pipe(
      map((response) => this.mapQuestion(response.question))
    );
  }

  importQuestions(
    quizId: number,
    payload: {
      defaultDifficulty: string;
      files: File[];
    }
  ): Observable<QuestionImportResult> {
    const formData = new FormData();
    formData.append("defaultDifficulty", payload.defaultDifficulty);
    payload.files.forEach((file) => formData.append("documents", file, file.name));

    return this.http
      .post<{
        message: string;
        importedCount: number;
        filesProcessed: number;
        questions: unknown[];
      }>(`${this.apiUrl}/quizzes/${quizId}/questions/import`, formData)
      .pipe(
        map((response) => ({
          ...response,
          questions: (response.questions || []).map((question) => this.mapQuestion(question))
        }))
      );
  }

  startAttempt(quizId: number): Observable<AttemptStartResponse> {
    return this.http.post<AttemptStartResponse>(`${this.apiUrl}/attempts/start`, { quizId }).pipe(
      map((response) => ({
        ...response,
        question: this.mapQuestion(response.question)
      }))
    );
  }

  submitAnswer(
    attemptId: number,
    payload: { questionId: number; selectedAnswer: string; responseTimeSeconds: number }
  ): Observable<AnswerResponse> {
    return this.http.post<AnswerResponse>(`${this.apiUrl}/attempts/${attemptId}/answer`, payload).pipe(
      map((response) => ({
        ...response,
        nextQuestion: response.nextQuestion ? this.mapQuestion(response.nextQuestion) : null
      }))
    );
  }

  completeAttempt(attemptId: number): Observable<{ message: string; summary: { score: number } }> {
    return this.http.post<{ message: string; summary: { score: number } }>(
      `${this.apiUrl}/attempts/${attemptId}/complete`,
      {}
    );
  }

  private mapQuizSummary(value: unknown): QuizSummary {
    const quiz = value as Record<string, unknown>;
    const rawCanStart = quiz["canStart"] ?? quiz["can_start"];

    return {
      id: Number(quiz["id"]),
      title: String(quiz["title"] || ""),
      subject: String(quiz["subject"] || ""),
      durationMinutes: Number(quiz["durationMinutes"] ?? quiz["duration_minutes"] ?? 15),
      availableFrom: (quiz["availableFrom"] ?? quiz["available_from"] ?? null) as string | null,
      availableUntil: (quiz["availableUntil"] ?? quiz["available_until"] ?? null) as string | null,
      questionCount: Number(quiz["questionCount"] ?? quiz["question_count"] ?? 0) || undefined,
      attemptCount: Number(quiz["attemptCount"] ?? quiz["attempt_count"] ?? 0) || undefined,
      createdByName: (quiz["createdByName"] ?? quiz["created_by_name"] ?? "") as string | undefined,
      availabilityStatus: (quiz["availabilityStatus"] ?? quiz["availability_status"] ?? undefined) as
        | QuizSummary["availabilityStatus"]
        | undefined,
      canStart: rawCanStart == null ? undefined : Boolean(Number(rawCanStart))
    };
  }

  private mapQuestion(value: unknown): QuizQuestion {
    const question = value as Record<string, unknown>;
    const rawOptions = question["options"];
    const options = typeof rawOptions === "string" ? JSON.parse(rawOptions) : rawOptions;

    return {
      id: Number(question["id"]),
      quizId: Number(question["quizId"] ?? question["quiz_id"] ?? 0),
      difficulty: (question["difficulty"] ?? "medium") as QuizQuestion["difficulty"],
      questionText: String(question["questionText"] ?? question["question_text"] ?? ""),
      options: normalizeOptions(options),
      correctAnswer: (question["correctAnswer"] ?? question["correct_answer"] ?? undefined) as string | undefined,
      orderIndex: Number(question["orderIndex"] ?? question["order_index"] ?? 0) || undefined
    };
  }
}