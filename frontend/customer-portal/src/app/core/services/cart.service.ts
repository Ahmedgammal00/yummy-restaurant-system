import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Cart, CartItemRequest } from '../models/api.models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly api = inject(ApiService);
  private readonly cartState = signal<Cart | null>(null);

  readonly cart = computed(() => this.cartState());
  readonly itemCount = computed(() => this.cartState()?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0);
  readonly total = computed(() => this.cartState()?.grandTotal ?? 0);

  load(): Observable<Cart> {
    return this.api.get<Cart>('/cart').pipe(tap((cart) => this.cartState.set(cart)));
  }

  addItem(req: CartItemRequest): Observable<Cart> {
    return this.api.post<Cart>('/cart/items', req).pipe(tap((cart) => this.cartState.set(cart)));
  }

  updateItem(mealId: number, quantity: number): Observable<Cart> {
    return this.api.put<Cart>(`/cart/items/${mealId}`, { mealId, quantity }).pipe(tap((cart) => this.cartState.set(cart)));
  }

  removeItem(mealId: number): Observable<void> {
    return this.api.delete<void>(`/cart/items/${mealId}`);
  }

  clear(): Observable<void> {
    return this.api.delete<void>('/cart').pipe(tap(() => this.cartState.set({ cartId: 0, items: [], grandTotal: 0 })));
  }
}
