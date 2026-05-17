import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, map } from "rxjs";

import { NotificationItem } from "../models/dashboard.model";

@Injectable({ providedIn: "root" })
export class NotificationService {
  private readonly apiUrl = "http://localhost:5000/api/notifications";

  constructor(private readonly http: HttpClient) {}

  getNotifications(): Observable<NotificationItem[]> {
    return this.http.get<{ notifications: NotificationItem[] }>(this.apiUrl).pipe(
      map((response) => response.notifications)
    );
  }
}
