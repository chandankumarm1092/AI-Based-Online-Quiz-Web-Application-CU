import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

import { StudentDashboard, TeacherDashboard } from "../models/dashboard.model";

@Injectable({ providedIn: "root" })
export class DashboardService {
  private readonly apiUrl = "http://localhost:5000/api/dashboard";

  constructor(private readonly http: HttpClient) {}

  getStudentDashboard(): Observable<StudentDashboard> {
    return this.http.get<StudentDashboard>(`${this.apiUrl}/student`);
  }

  getTeacherDashboard(): Observable<TeacherDashboard> {
    return this.http.get<TeacherDashboard>(`${this.apiUrl}/teacher`);
  }
}
