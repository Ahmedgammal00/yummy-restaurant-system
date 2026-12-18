import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ContactMessage, DashboardStats, PageResponse, Role, TopCustomer, TopMeal, UserResponse } from '../models/api.models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly api = inject(ApiService);

  stats(): Observable<DashboardStats> {
    return this.api.get<DashboardStats>('/admin/stats');
  }

  topMeals(limit = 5): Observable<TopMeal[]> {
    return this.api.get<TopMeal[]>('/admin/stats/top-meals', { limit });
  }

  topCustomers(limit = 5): Observable<TopCustomer[]> {
    return this.api.get<TopCustomer[]>('/admin/stats/top-customers', { limit });
  }

  users(page = 0, size = 20): Observable<PageResponse<UserResponse>> {
    return this.api.get<PageResponse<UserResponse>>('/admin/users', { page, size });
  }

  contactMessages(page = 0, size = 50): Observable<PageResponse<ContactMessage>> {
    return this.api.get<PageResponse<ContactMessage>>('/contact/messages', { page, size });
  }

  updateUserRole(id: number, role: Role): Observable<void> {
    return this.api.patch<void>(`/admin/users/${id}/role`, { role });
  }

  restoreUser(id: number): Observable<void> {
    return this.api.patch<void>(`/admin/users/${id}/restore`, {});
  }
}
