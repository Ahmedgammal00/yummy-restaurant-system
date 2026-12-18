import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Favorite } from '../../core/models/api.models';
import { CartService } from '../../core/services/cart.service';
import { FavoriteService } from '../../core/services/favorite.service';
import { FileService } from '../../core/services/file.service';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="py-5 bg-body-gray">
      <div class="container">
        <div class="section-header">
          <h2>Favorites</h2>
          <p>Your saved <span class="text-danger">meals</span></p>
        </div>
        @if (message()) {
          <div class="alert alert-info text-center">{{ message() }}</div>
        }
        @if (loading()) {
          <div class="text-center py-5 text-muted">Loading favorites...</div>
        } @else {
          <div class="row">
            @if (message()) {
              <div class="col-12 text-center py-5">
                <a routerLink="/menu" class="btn btn-danger rounded-pill px-4 mt-3">Back to Menu</a>
              </div>
            } @else {
              @for (item of favorites(); track item.mealId) {
              <div class="col-lg-4 col-md-6 mb-4">
                <div class="card border-0 shadow-sm h-100 text-center favorite-card">
                  <a [routerLink]="['/menu', item.mealId]">
                    <img [src]="files.imageUrl(item.primaryImage)" class="card-img w-75 mx-auto pt-3" [alt]="item.mealName">
                  </a>
                  <div class="card-body">
                    <h5>{{ item.mealName }}</h5>
                    <h4 class="text-danger">{{ item.price | currency }}</h4>
                    <div class="d-flex justify-content-center gap-2">
                      <button class="btn btn-danger rounded-pill px-3" type="button" (click)="add(item)">Add</button>
                      <button class="btn btn-outline-danger rounded-pill px-3" type="button" (click)="remove(item.mealId)">Remove</button>
                    </div>
                  </div>
                </div>
              </div>
              } @empty {
                <div class="col-12 text-center py-5">
                  <h4>No favorites yet</h4>
                  <a routerLink="/menu" class="btn btn-danger rounded-pill px-4 mt-3">Browse Menu</a>
                </div>
              }
            }
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .favorite-card img {
      aspect-ratio: 1;
      object-fit: contain;
    }
  `]
})
export class FavoritesComponent implements OnInit {
  private readonly service = inject(FavoriteService);
  private readonly cart = inject(CartService);
  readonly files = inject(FileService);
  readonly favorites = signal<Favorite[]>([]);
  readonly loading = signal(false);
  readonly message = signal('');

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.message.set('');
    this.service.getFavorites().pipe(
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: (page) => this.favorites.set(page.content),
      error: (err) => {
        this.favorites.set([]);
        this.message.set(err?.error?.message ?? 'Could not load favorites.');
      }
    });
  }

  add(item: Favorite): void {
    this.message.set('');
    this.cart.addItem({ mealId: item.mealId, quantity: 1 }).subscribe({
      next: () => this.message.set('Added to cart.'),
      error: (err) => this.message.set(err?.error?.message ?? 'Could not add item to cart.')
    });
  }

  remove(mealId: number): void {
    this.message.set('');
    this.service.remove(mealId).subscribe({
      next: () => this.load(),
      error: (err) => this.message.set(err?.error?.message ?? 'Could not remove favorite.')
    });
  }
}
