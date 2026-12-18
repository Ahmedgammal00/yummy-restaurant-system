import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { PageResponse, Review } from '../models/api.models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly api = inject(ApiService);

  byMeal(mealId: number, page = 0, size = 10): Observable<PageResponse<Review>> {
    return this.api.get<PageResponse<Review>>(`/reviews/meal/${mealId}`, { page, size });
  }

  create(mealId: number, rating: number, comment?: string): Observable<Review> {
    return this.api.post<Review>('/reviews', { mealId, rating, comment });
  }

  update(id: number, mealId: number, rating: number, comment?: string): Observable<Review> {
    return this.api.put<Review>(`/reviews/${id}`, { mealId, rating, comment });
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/reviews/${id}`);
  }
}
