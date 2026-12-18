import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Order, OrderItemRequest, OrderStatus, PageResponse, PaymentMethod } from '../models/api.models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly api = inject(ApiService);

  create(items: OrderItemRequest[], paymentMethod: PaymentMethod): Observable<Order> {
    return this.api.post<Order>('/orders', { items, paymentMethod });
  }

  myOrders(page = 0, size = 10): Observable<PageResponse<Order>> {
    return this.api.get<PageResponse<Order>>('/orders/my-orders', { page, size });
  }

  getAll(page = 0, size = 20): Observable<PageResponse<Order>> {
    return this.api.get<PageResponse<Order>>('/orders', { page, size });
  }

  getById(id: number): Observable<Order> {
    return this.api.get<Order>(`/orders/${id}`);
  }

  updateStatus(id: number, status: OrderStatus): Observable<Order> {
    return this.api.patch<Order>(`/orders/${id}/status`, { status });
  }

  cancel(id: number): Observable<void> {
    return this.api.patch<void>(`/orders/${id}/cancel`, {});
  }
}
