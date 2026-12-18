import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { Category, Meal } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { CategoryService } from '../../core/services/category.service';
import { FavoriteService } from '../../core/services/favorite.service';
import { FileService } from '../../core/services/file.service';
import { MealService } from '../../core/services/meal.service';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="py-5 bg-body-gray page-hero">
      <div class="container text-center" data-aos="fade-up">
        <div class="section-header pb-0">
          <h2>Menu</h2>
          <p>Choose your <span class="text-danger">favorite meal</span></p>
        </div>
      </div>
    </section>

    <section class="py-5" id="menu">
      <div class="container">
        <form class="row g-3 align-items-end mb-4" [formGroup]="filters" (ngSubmit)="loadMeals()">
          <div class="col-md-5">
            <label class="form-label">Search</label>
            <input class="form-control rounded-0" formControlName="name" placeholder="Meal name">
          </div>
          <div class="col-md-2">
            <label class="form-label">Min price</label>
            <input class="form-control rounded-0" type="number" formControlName="minPrice">
          </div>
          <div class="col-md-2">
            <label class="form-label">Max price</label>
            <input class="form-control rounded-0" type="number" formControlName="maxPrice">
          </div>
          <div class="col-md-3 d-flex gap-2">
            <button class="btn btn-danger rounded-pill px-4 flex-grow-1" type="submit">Search</button>
            <button class="btn btn-outline-secondary rounded-pill px-4" type="button" (click)="reset()">Reset</button>
          </div>
        </form>

        <ul class="nav nav-underline d-flex justify-content-center gap-3 gap-md-4 mb-4">
          <li class="nav-item"><button class="nav-link" [class.active]="selectedCategory() === null" type="button" (click)="selectCategory(null)">All</button></li>
          @for (category of categories(); track category.id) {
            <li class="nav-item">
              <button class="nav-link" [class.active]="selectedCategory() === category.id" type="button" (click)="selectCategory(category.id)">
                {{ category.name }}
              </button>
            </li>
          }
        </ul>

        @if (message()) {
          <div class="alert alert-info">{{ message() }}</div>
        }

        <div class="row">
          @if (loading()) {
            @for (item of [1,2,3,4,5,6]; track item) {
              <div class="col-lg-4 col-md-6 mb-4"><div class="skeleton-card"></div></div>
            }
          } @else {
            @for (meal of meals(); track meal.id) {
              <div class="col-lg-4 col-md-6 mb-4">
                <div class="card border-0 menu-card h-100 shadow-sm">
                  <a [routerLink]="['/menu', meal.id]">
                    <img [src]="image(meal)" class="card-img w-75 mx-auto pt-3" [alt]="meal.name">
                  </a>
                  <div class="card-body text-center d-flex flex-column">
                    <h5 class="card-title">{{ meal.name }}</h5>
                    <p class="card-text mb-1 text-muted flex-grow-1">{{ meal.description || meal.categoryName }}</p>
                    <h4 class="text-danger mt-2">{{ meal.price | currency }}</h4>
                    <div class="d-flex justify-content-center gap-2 mt-3">
                      <a [routerLink]="['/menu', meal.id]" class="btn btn-outline-secondary rounded-pill px-3">Details</a>
                      <button class="btn btn-danger rounded-pill px-3" type="button" (click)="addToCart(meal)">Add</button>
                      <button class="btn btn-outline-danger rounded-circle" type="button" (click)="toggleFavorite(meal)" aria-label="Favorite">
                        <i class="bi" [class.bi-heart-fill]="favoriteIds().has(meal.id)" [class.bi-heart]="!favoriteIds().has(meal.id)"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            } @empty {
              <div class="col-12 text-center text-muted py-5">No meals match your filters.</div>
            }
          }
        </div>
      </div>
    </section>
  `,
  styles: [`
    .page-hero {
      padding-top: 6rem;
      padding-bottom: 3rem;
    }
    .menu-card img {
      aspect-ratio: 1;
      object-fit: contain;
      transition: transform .3s ease;
    }
    .menu-card:hover img {
      transform: scale(1.04);
    }
    .skeleton-card {
      height: 360px;
      border-radius: 8px;
      background: linear-gradient(90deg, #f4f6f6, #fff, #f4f6f6);
      background-size: 200% 100%;
      animation: shimmer 1.3s infinite;
    }
    @keyframes shimmer {
      to { background-position: -200% 0; }
    }
  `]
})
export class MenuComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly categoryService = inject(CategoryService);
  private readonly mealService = inject(MealService);
  private readonly fileService = inject(FileService);
  private readonly cart = inject(CartService);
  private readonly favorites = inject(FavoriteService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly categories = signal<Category[]>([]);
  readonly meals = signal<Meal[]>([]);
  readonly selectedCategory = signal<number | null>(null);
  readonly favoriteIds = signal<Set<number>>(new Set());
  readonly loading = signal(false);
  readonly message = signal('');

  readonly filters = this.fb.group({
    name: [''],
    minPrice: [''],
    maxPrice: ['']
  });

  ngOnInit(): void {
    this.categoryService.getAll().subscribe((items) => this.categories.set(items));
    this.filters.valueChanges.pipe(
      debounceTime(250),
      map((value) => JSON.stringify(value)),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => this.loadMeals());
    this.loadMeals();
    if (this.auth.hasAnyRole(['CUSTOMER'])) {
      this.favorites.getFavorites(0, 100).subscribe((page) => {
        this.favoriteIds.set(new Set(page.content.map((item) => item.mealId)));
      });
    }
  }

  selectCategory(id: number | null): void {
    this.selectedCategory.set(id);
    this.loadMeals();
  }

  reset(): void {
    this.filters.reset({ name: '', minPrice: '', maxPrice: '' }, { emitEvent: false });
    this.selectedCategory.set(null);
    this.loadMeals();
  }

  loadMeals(): void {
    const value = this.filters.value;
    this.loading.set(true);
    this.message.set('');
    this.mealService.search({
      name: value.name?.trim() || undefined,
      categoryId: this.selectedCategory() ?? undefined,
      minPrice: value.minPrice ? Number(value.minPrice) : undefined,
      maxPrice: value.maxPrice ? Number(value.maxPrice) : undefined,
      available: true,
      size: 30
    }).subscribe({
      next: (page) => this.meals.set(page.content),
      error: (err) => {
        this.meals.set([]);
        this.loading.set(false);
        this.message.set(err?.error?.message ?? 'Backend is not reachable yet. Start Spring Boot and try again.');
      },
      complete: () => this.loading.set(false)
    });
  }

  image(meal: Meal): string {
    return this.fileService.imageUrl(meal.primaryImageUrl, meal.categoryName);
  }

  addToCart(meal: Meal): void {
    if (!this.auth.hasAnyRole(['CUSTOMER'])) {
      this.router.navigateByUrl('/auth/login');
      return;
    }
    this.message.set('');
    this.cart.addItem({ mealId: meal.id, quantity: 1 }).subscribe({
      next: () => this.message.set(`${meal.name} added to cart.`),
      error: (err) => this.message.set(err?.error?.message ?? 'Could not add this meal to cart.')
    });
  }

  toggleFavorite(meal: Meal): void {
    if (!this.auth.hasAnyRole(['CUSTOMER'])) {
      this.router.navigateByUrl('/auth/login');
      return;
    }
    const current = new Set(this.favoriteIds());
    const request = current.has(meal.id) ? this.favorites.remove(meal.id) : this.favorites.add(meal.id);
    request.subscribe({
      next: () => {
        const wasFavorite = current.has(meal.id);
        wasFavorite ? current.delete(meal.id) : current.add(meal.id);
        this.favoriteIds.set(current);
        this.message.set(wasFavorite ? `${meal.name} removed from favorites.` : `${meal.name} added to favorites.`);
      },
      error: (err) => this.message.set(err?.error?.message ?? 'Could not update favorites.')
    });
  }
}
