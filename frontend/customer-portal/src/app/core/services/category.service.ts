import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Category, CategoryRequest } from '../models/api.models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly api = inject(ApiService);

  getAll(): Observable<Category[]> {
    return this.api.get<Category[]>('/categories');
  }

  getById(id: number): Observable<Category> {
    return this.api.get<Category>(`/categories/${id}`);
  }

  create(req: CategoryRequest): Observable<Category> {
    return this.api.post<Category>('/categories', req);
  }

  update(id: number, req: CategoryRequest): Observable<Category> {
    return this.api.put<Category>(`/categories/${id}`, req);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/categories/${id}`);
  }
}
