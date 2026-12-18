import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Cart } from '../../core/models/api.models';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="py-5 bg-body-gray">
      <div class="container">
        <div class="section-header">
          <h2>Checkout</h2>
          <p>Confirm <span class="text-danger">your order</span></p>
        </div>
        @if (cart(); as current) {
          @if (current.items.length) {
            <div class="row g-4">
              <div class="col-lg-7">
                <div class="shadow bg-white p-4">
                  <h4 class="mb-3">Items</h4>
                  @for (item of current.items; track item.mealId) {
                    <div class="d-flex justify-content-between border-bottom py-3">
                      <span>{{ item.mealName }} x {{ item.quantity }}</span>
                      <strong>{{ item.subtotal | currency }}</strong>
                    </div>
                  }
                  <div class="d-flex justify-content-between pt-3 fs-5">
                    <span>Total</span>
                    <strong class="text-danger">{{ current.grandTotal | currency }}</strong>
                  </div>
                </div>
              </div>
              <div class="col-lg-5">
                <form class="shadow bg-white p-4" [formGroup]="form" (ngSubmit)="placeOrder(current)">
                  <h4 class="mb-3">Payment</h4>
                  <div class="form-check mb-2">
                    <input class="form-check-input" type="radio" value="CASH" formControlName="paymentMethod" id="cash">
                    <label class="form-check-label" for="cash">Cash</label>
                  </div>
                  <div class="form-check mb-4">
                    <input class="form-check-input" type="radio" value="VISA" formControlName="paymentMethod" id="visa">
                    <label class="form-check-label" for="visa">Visa</label>
                  </div>
                  @if (message()) {
                    <div class="alert alert-danger">{{ message() }}</div>
                  }
                  <button class="btn btn-danger rounded-pill w-100" [disabled]="form.invalid || loading()" type="submit">
                    @if (loading()) { Placing... } @else { Place Order }
                  </button>
                </form>
              </div>
            </div>
          } @else {
            <div class="text-center py-5">
              <h4>Your cart is empty</h4>
              <a routerLink="/menu" class="btn btn-danger rounded-pill px-4 mt-3">Browse Menu</a>
            </div>
          }
        }
      </div>
    </section>
  `
})
export class CheckoutComponent implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly orders = inject(OrderService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  readonly cart = signal<Cart | null>(null);
  readonly loading = signal(false);
  readonly message = signal('');
  readonly form = this.fb.group({
    paymentMethod: ['CASH', Validators.required]
  });

  ngOnInit(): void {
    this.cartService.load().subscribe((cart) => this.cart.set(cart));
  }

  placeOrder(cart: Cart): void {
    const items = cart.items.map((item) => ({ mealId: item.mealId, quantity: item.quantity }));
    this.loading.set(true);
    this.orders.create(items, this.form.value.paymentMethod as 'CASH' | 'VISA').subscribe({
      next: () => this.cartService.clear().subscribe(() =>
        this.router.navigateByUrl('/orders', { state: { orderPlaced: true } })
      ),
      error: (err) => {
        this.message.set(err?.error?.message ?? 'Could not place order.');
        this.loading.set(false);
      }
    });
  }
}
