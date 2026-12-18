import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Cart } from '../../core/models/api.models';
import { CartService } from '../../core/services/cart.service';
import { FileService } from '../../core/services/file.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="py-5 bg-body-gray">
      <div class="container">
        <div class="section-header">
          <h2>Cart</h2>
          <p>Your <span class="text-danger">order basket</span></p>
        </div>
        @if (message()) {
          <div class="alert alert-danger text-center">{{ message() }}</div>
        }

        @if (loading()) {
          <div class="text-center py-5 text-muted">Loading cart...</div>
        } @else {
          @if (cart(); as current) {
            @if (message()) {
              <div class="text-center py-5">
                <a routerLink="/menu" class="btn btn-danger rounded-pill px-4 mt-3">Back to Menu</a>
              </div>
            } @else if (current.items.length) {
              <div class="row g-4">
                <div class="col-lg-8">
                  @for (item of current.items; track item.mealId) {
                    <div class="cart-row shadow-sm bg-white p-3 mb-3 d-flex align-items-center gap-3">
                      <img [src]="files.imageUrl(item.primaryImage)" [alt]="item.mealName">
                      <div class="flex-grow-1">
                        <h5 class="mb-1">{{ item.mealName }}</h5>
                        <div class="text-muted">{{ item.unitPrice | currency }} each</div>
                      </div>
                      <div class="input-group quantity">
                        <button class="btn btn-outline-secondary" type="button" (click)="update(item.mealId, item.quantity - 1)" [disabled]="item.quantity <= 1">-</button>
                        <input class="form-control text-center" [value]="item.quantity" readonly>
                        <button class="btn btn-outline-secondary" type="button" (click)="update(item.mealId, item.quantity + 1)">+</button>
                      </div>
                      <strong class="text-danger">{{ item.subtotal | currency }}</strong>
                      <button class="btn btn-outline-danger rounded-circle" type="button" (click)="remove(item.mealId)" aria-label="Remove">
                        <i class="bi bi-trash"></i>
                      </button>
                    </div>
                  }
                </div>
                <div class="col-lg-4">
                  <div class="shadow bg-white p-4">
                    <h4>Summary</h4>
                    <div class="d-flex justify-content-between border-bottom py-3">
                      <span>Total</span>
                      <strong>{{ current.grandTotal | currency }}</strong>
                    </div>
                    <a routerLink="/checkout" class="btn btn-danger rounded-pill w-100 mt-4">Checkout</a>
                    <button class="btn btn-outline-secondary rounded-pill w-100 mt-2" type="button" (click)="clear()">Clear cart</button>
                  </div>
                </div>
              </div>
            } @else {
              <div class="text-center py-5">
                <h4>Your cart is empty</h4>
                <a routerLink="/menu" class="btn btn-danger rounded-pill px-4 mt-3">Browse Menu</a>
              </div>
            }
          }
        }
      </div>
    </section>
  `,
  styles: [`
    .cart-row {
      border-radius: 8px;
    }
    .cart-row img {
      width: 82px;
      height: 82px;
      object-fit: contain;
    }
    .quantity {
      width: 130px;
    }
  `]
})
export class CartComponent implements OnInit {
  readonly cart = signal<Cart | null>(null);
  readonly loading = signal(false);
  readonly message = signal('');
  readonly service = inject(CartService);
  readonly files = inject(FileService);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.message.set('');
    this.service.load().pipe(
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: (cart) => this.cart.set(cart),
      error: (err) => {
        this.cart.set(null);
        this.message.set(err?.error?.message ?? 'Could not load your cart. Please try again.');
      }
    });
  }

  update(mealId: number, quantity: number): void {
    this.message.set('');
    this.service.updateItem(mealId, quantity).subscribe({
      next: (cart) => this.cart.set(cart),
      error: (err) => this.message.set(err?.error?.message ?? 'Could not update cart item.')
    });
  }

  remove(mealId: number): void {
    this.message.set('');
    this.service.removeItem(mealId).subscribe({
      next: () => this.load(),
      error: (err) => this.message.set(err?.error?.message ?? 'Could not remove cart item.')
    });
  }

  clear(): void {
    this.message.set('');
    this.service.clear().subscribe({
      next: () => this.cart.set({ cartId: 0, items: [], grandTotal: 0 }),
      error: (err) => this.message.set(err?.error?.message ?? 'Could not clear cart.')
    });
  }
}
