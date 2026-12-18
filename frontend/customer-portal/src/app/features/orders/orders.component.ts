import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Order } from '../../core/models/api.models';
import { OrderService } from '../../core/services/order.service';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="py-5 bg-body-gray">
      <div class="container">
        <div class="section-header">
          <h2>Orders</h2>
          <p>Your <span class="text-danger">history</span></p>
        </div>
        @if (message()) {
          <div class="alert alert-info">{{ message() }}</div>
        }
        <div class="row g-4">
          @for (order of orders(); track order.id) {
            <div class="col-lg-6">
              <div class="shadow bg-white p-4 h-100">
                <div class="d-flex justify-content-between align-items-start gap-3">
                  <div>
                    <h4 class="mb-1">{{ displayOrderCode(order) }}</h4>
                    <div class="text-muted">
                      {{ order.createdAt | date:'MMM d, y' }}
                      <span class="mx-2">|</span>
                      {{ order.createdAt | date:'h:mm a' }}
                    </div>
                  </div>
                  <span class="badge rounded-pill {{ badge(order.status) }}">{{ statusLabel(order.status) }}</span>
                </div>
                <div class="border-top mt-3 pt-3">
                  @for (item of order.items; track item.mealId) {
                    <div class="d-flex justify-content-between small py-1">
                      <span>{{ item.mealName }} x {{ item.quantity }}</span>
                      <strong>{{ item.subtotal | currency }}</strong>
                    </div>
                  }
                </div>
                <div class="d-flex justify-content-between fs-5 pt-3">
                  <span>{{ order.paymentMethod }}</span>
                  <strong class="text-danger">{{ order.totalPrice | currency }}</strong>
                </div>
                @if (order.status === 'PENDING') {
                  <button class="btn btn-outline-danger rounded-pill mt-3" type="button" (click)="cancel(order.id)">Cancel Order</button>
                }
              </div>
            </div>
          } @empty {
            <div class="col-12 text-center text-muted py-5">No orders yet.</div>
          }
        </div>
      </div>
    </section>
  `
})
export class OrdersComponent implements OnInit {
  private readonly service = inject(OrderService);
  readonly orders = signal<Order[]>([]);
  readonly message = signal('');

  ngOnInit(): void {
    if (history.state?.orderPlaced) {
      this.message.set('Your order has been received successfully.');
    }
    this.load();
  }

  load(): void {
    this.service.myOrders().subscribe({
      next: (page) => this.orders.set(page.content),
      error: (err) => this.message.set(err?.error?.message ?? 'Could not load orders.')
    });
  }

  cancel(id: number): void {
    this.service.cancel(id).subscribe(() => this.load());
  }

  displayOrderCode(order: Order): string {
    return `Y-${order.id}`;
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'Order Received',
      PREPARING: 'Preparing',
      READY: 'Ready',
      DELIVERED: 'Delivered',
      CANCELLED: 'Cancelled'
    };
    return map[status] ?? status;
  }

  badge(status: string): string {
    const map: Record<string, string> = {
      PENDING: 'text-bg-success',
      PREPARING: 'text-bg-info',
      READY: 'text-bg-primary',
      DELIVERED: 'text-bg-success',
      CANCELLED: 'text-bg-secondary'
    };
    return map[status] ?? 'text-bg-light';
  }
}
