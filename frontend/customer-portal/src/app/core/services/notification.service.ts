import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { NotificationItem, PageResponse } from '../models/api.models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly api = inject(ApiService);

  mine(page = 0, size = 10): Observable<PageResponse<NotificationItem>> {
    return this.api.get<PageResponse<NotificationItem>>('/notifications/my', { page, size });
  }

  markRead(id: number): Observable<void> {
    return this.api.patch<void>(`/notifications/${id}/read`, {});
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/notifications/${id}`);
  }
}
