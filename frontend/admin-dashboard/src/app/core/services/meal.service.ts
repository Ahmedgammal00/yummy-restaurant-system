import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Meal, MealRequest, MealSearch, PageResponse } from '../models/api.models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class MealService {
  private readonly api = inject(ApiService);

  getAll(page = 0, size = 12): Observable<PageResponse<Meal>> {
    return this.api.get<PageResponse<Meal>>('/meals', { page, size });
  }

  getById(id: number): Observable<Meal> {
    return this.api.get<Meal>(`/meals/${id}`);
  }

  search(filters: MealSearch = {}): Observable<PageResponse<Meal>> {
    return this.api.get<PageResponse<Meal>>('/meals/search', {
      name: filters.name,
      categoryId: filters.categoryId,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
      available: filters.available,
      page: filters.page ?? 0,
      size: filters.size ?? 12
    });
  }

  create(req: MealRequest): Observable<Meal> {
    return this.api.post<Meal>('/meals', req);
  }

  update(id: number, req: MealRequest): Observable<Meal> {
    return this.api.put<Meal>(`/meals/${id}`, req);
  }

  uploadImages(id: number, files: File[], firstIsPrimary = true): Observable<Meal> {
    const form = new FormData();
    files.forEach((file) => form.append('files', file));
    return this.api.upload<Meal>(`/meals/${id}/images`, form, { firstIsPrimary });
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/meals/${id}`);
  }
}
