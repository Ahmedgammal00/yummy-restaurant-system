import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Favorite, PageResponse } from '../models/api.models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class FavoriteService {
  private readonly api = inject(ApiService);

  getFavorites(page = 0, size = 24): Observable<PageResponse<Favorite>> {
    return this.api.get<PageResponse<Favorite>>('/favorites', { page, size });
  }

  add(mealId: number): Observable<void> {
    return this.api.post<void>(`/favorites/${mealId}`, {});
  }

  remove(mealId: number): Observable<void> {
    return this.api.delete<void>(`/favorites/${mealId}`);
  }

  check(mealId: number): Observable<{ favorited: boolean }> {
    return this.api.get<{ favorited: boolean }>(`/favorites/${mealId}/check`);
  }
}
