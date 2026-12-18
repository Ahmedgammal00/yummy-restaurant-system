import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { API_BASE_URL, ApiResponse, AuthResponse, LoginRequest, RegisterRequest, Role } from '../models/api.models';
import { ApiService } from './api.service';

const SESSION_KEY = 'restaurant.session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly http = inject(HttpClient);
  private readonly session = signal<AuthResponse | null>(this.readSession());

  readonly currentUser = computed(() => this.session());
  readonly isLoggedIn = computed(() => !!this.session()?.accessToken);
  readonly role = computed<Role | null>(() => this.session()?.role ?? null);

  login(req: LoginRequest): Observable<AuthResponse> {
    this.clearSession();
    return this.api.post<AuthResponse>('/auth/login', {
      ...req,
      email: req.email.trim()
    }).pipe(tap((res) => this.saveSession(res)));
  }

  register(req: RegisterRequest): Observable<AuthResponse> {
    return this.api.post<AuthResponse>('/auth/register', req).pipe(tap((res) => this.saveSession(res)));
  }

  logout(): Observable<void> {
    if (!this.accessToken()) {
      this.clearSession();
      return of(void 0);
    }
    return this.api.post<void>('/auth/logout', {}).pipe(
      catchError(() => of(void 0)),
      tap(() => this.clearSession())
    );
  }

  refreshAccessToken(): Observable<string> {
    const refreshToken = this.refreshToken();
    if (!refreshToken) {
      this.clearSession();
      return of('');
    }
    return this.http
      .post<ApiResponse<AuthResponse>>(`${API_BASE_URL}/auth/refresh-token`, { refreshToken })
      .pipe(
        map((res) => res.data),
        tap((res) => this.saveSession(res)),
        map((res) => res.accessToken)
      );
  }

  changePassword(oldPassword: string, newPassword: string): Observable<void> {
    return this.api.put<void>('/auth/change-password', { oldPassword, newPassword });
  }

  accessToken(): string | null {
    return this.session()?.accessToken ?? null;
  }

  refreshToken(): string | null {
    return this.session()?.refreshToken ?? null;
  }

  hasAnyRole(roles: Role[]): boolean {
    const role = this.role();
    return !!role && roles.includes(role);
  }

  clearSession(): void {
    this.session.set(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Storage can be unavailable in restricted browser contexts.
    }
  }

  private saveSession(value: AuthResponse): void {
    this.session.set(value);
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(value));
    } catch {
      // Non-persistent auth is still better than breaking login.
    }
  }

  private readSession(): AuthResponse | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) as AuthResponse : null;
    } catch {
      return null;
    }
  }
}
