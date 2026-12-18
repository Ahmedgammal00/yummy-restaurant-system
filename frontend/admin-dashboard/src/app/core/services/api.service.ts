import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_BASE_URL, ApiResponse } from '../models/api.models';

type ParamValue = string | number | boolean | null | undefined;

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  readonly baseUrl = API_BASE_URL;

  get<T>(path: string, params?: Record<string, ParamValue>): Observable<T> {
    return this.http
      .get<ApiResponse<T>>(this.url(path), { params: this.params(params) })
      .pipe(map((res) => res.data));
  }

  post<T>(path: string, body?: unknown, params?: Record<string, ParamValue>): Observable<T> {
    return this.http
      .post<ApiResponse<T>>(this.url(path), body ?? {}, { params: this.params(params) })
      .pipe(map((res) => res.data));
  }

  put<T>(path: string, body?: unknown): Observable<T> {
    return this.http.put<ApiResponse<T>>(this.url(path), body ?? {}).pipe(map((res) => res.data));
  }

  patch<T>(path: string, body?: unknown): Observable<T> {
    return this.http.patch<ApiResponse<T>>(this.url(path), body ?? {}).pipe(map((res) => res.data));
  }

  delete<T>(path: string): Observable<T> {
    return this.http.delete<ApiResponse<T>>(this.url(path)).pipe(map((res) => res.data));
  }

  upload<T>(path: string, formData: FormData, params?: Record<string, ParamValue>): Observable<T> {
    return this.http
      .post<ApiResponse<T>>(this.url(path), formData, { params: this.params(params) })
      .pipe(map((res) => res.data));
  }

  fileUrl(filename: string): string {
    return `${this.baseUrl}/files/${encodeURIComponent(filename)}`;
  }

  private url(path: string): string {
    return `${this.baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
  }

  private params(params?: Record<string, ParamValue>): HttpParams {
    let httpParams = new HttpParams();
    Object.entries(params ?? {}).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        httpParams = httpParams.set(key, String(value));
      }
    });
    return httpParams;
  }
}
