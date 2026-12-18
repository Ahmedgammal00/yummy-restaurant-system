import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RestaurantTable } from '../models/api.models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class TableService {
  private readonly api = inject(ApiService);

  available(): Observable<RestaurantTable[]> {
    return this.api.get<RestaurantTable[]>('/tables/available');
  }

  getAll(): Observable<RestaurantTable[]> {
    return this.api.get<RestaurantTable[]>('/tables');
  }

  create(req: Partial<RestaurantTable>): Observable<RestaurantTable> {
    return this.api.post<RestaurantTable>('/tables', req);
  }

  update(id: number, req: Partial<RestaurantTable>): Observable<RestaurantTable> {
    return this.api.put<RestaurantTable>(`/tables/${id}`, req);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/tables/${id}`);
  }
}
