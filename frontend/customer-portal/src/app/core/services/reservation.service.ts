import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { PageResponse, Reservation, RestaurantTable } from '../models/api.models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly api = inject(ApiService);

  availableTables(reservationTime?: string): Observable<RestaurantTable[]> {
    return this.api.get<RestaurantTable[]>('/tables/available', { reservationTime });
  }

  create(tableId: number, reservationTime: string, guests: number): Observable<Reservation> {
    return this.api.post<Reservation>('/reservations', { tableId, reservationTime, guests });
  }

  myReservations(page = 0, size = 10): Observable<PageResponse<Reservation>> {
    return this.api.get<PageResponse<Reservation>>('/reservations/my-reservations', { page, size });
  }

  getAll(page = 0, size = 20): Observable<PageResponse<Reservation>> {
    return this.api.get<PageResponse<Reservation>>('/reservations', { page, size });
  }

  cancel(id: number): Observable<void> {
    return this.api.patch<void>(`/reservations/${id}/cancel`, {});
  }
}
