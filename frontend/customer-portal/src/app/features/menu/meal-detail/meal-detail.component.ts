import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Meal, Review } from '../../../core/models/api.models';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { FavoriteService } from '../../../core/services/favorite.service';
import { FileService } from '../../../core/services/file.service';
import { MealService } from '../../../core/services/meal.service';
import { ReviewService } from '../../../core/services/review.service';

@Component({
  selector: 'app-meal-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="py-5 bg-body-gray">
      <div class="container">
        @if (meal(); as item) {
          <div class="row align-items-center g-5">
            <div class="col-lg-6 text-center" data-aos="zoom-in">
              <img [src]="image(item)" class="img-fluid detail-image" [alt]="item.name">
            </div>
            <div class="col-lg-6" data-aos="fade-up">
              <a routerLink="/menu" class="text-danger text-decoration-none mb-3 d-inline-flex gap-2 align-items-center">
                <i class="bi bi-arrow-left"></i> Back to menu
              </a>
              <h1 class="display-5">{{ item.name }}</h1>
              <p class="text-muted fs-5">{{ item.description || item.categoryName }}</p>
              <h2 class="text-danger mb-4">{{ item.price | currency }}</h2>
              <div class="d-flex align-items-center gap-3 flex-wrap">
                <div class="input-group quantity">
                  <button class="btn btn-outline-secondary" type="button" (click)="quantity.set(Math.max(1, quantity() - 1))">-</button>
                  <input class="form-control text-center" [value]="quantity()" readonly>
                  <button class="btn btn-outline-secondary" type="button" (click)="quantity.set(quantity() + 1)">+</button>
                </div>
                <button class="btn btn-danger rounded-pill px-4" type="button" (click)="addToCart(item)">Add to Cart</button>
                <button class="btn btn-outline-danger rounded-pill px-4" type="button" (click)="toggleFavorite(item)">
                  <i class="bi" [class.bi-heart-fill]="favorited()" [class.bi-heart]="!favorited()"></i>
                  Favorite
                </button>
              </div>
            </div>
          </div>
        } @else {
          <div class="text-center py-5 text-muted">Loading meal...</div>
        }
      </div>
    </section>

    <section class="py-5">
      <div class="container">
        <div class="section-header">
          <h2>Reviews</h2>
          <p>Guest <span class="text-danger">feedback</span></p>
        </div>
        @if (message()) {
          <div class="alert alert-info">{{ message() }}</div>
        }
        <div class="row g-4">
          <div class="col-lg-7">
            @for (review of reviews(); track review.id) {
              <div class="border-bottom py-3">
                <div class="d-flex justify-content-between gap-3">
                  <div>
                    <h5 class="mb-1">{{ review.userName }}</h5>
                    <div class="text-warning">
                      @for (star of stars(review.rating); track star) {
                        <i class="bi bi-star-fill"></i>
                      }
                    </div>
                  </div>
                  <small class="text-muted">{{ review.createdAt | date:'mediumDate' }}</small>
                </div>
                <p class="mb-0 mt-2 text-muted">{{ review.comment || 'No comment provided.' }}</p>
              </div>
            } @empty {
              <div class="text-muted text-center py-4">No reviews yet.</div>
            }
          </div>
          <div class="col-lg-5">
            <div class="shadow-sm p-4">
              <h4 class="mb-3">Write a review</h4>
              <form [formGroup]="reviewForm" (ngSubmit)="submitReview()">
                <label class="form-label">Rating</label>
                <select class="form-control rounded-0 mb-3" formControlName="rating">
                  @for (rating of [5,4,3,2,1]; track rating) {
                    <option [value]="rating">{{ rating }}</option>
                  }
                </select>
                <label class="form-label">Comment</label>
                <textarea class="form-control rounded-0" rows="4" formControlName="comment"></textarea>
                <button class="btn btn-danger rounded-pill px-4 mt-3" type="submit" [disabled]="reviewForm.invalid">Submit Review</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .detail-image {
      max-height: 520px;
      object-fit: contain;
    }
    .quantity {
      width: 150px;
    }
  `]
})
export class MealDetailComponent implements OnInit {
  protected readonly Math = Math;
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly meals = inject(MealService);
  private readonly files = inject(FileService);
  private readonly cart = inject(CartService);
  private readonly favorites = inject(FavoriteService);
  private readonly reviewsService = inject(ReviewService);
  private readonly auth = inject(AuthService);

  readonly meal = signal<Meal | null>(null);
  readonly reviews = signal<Review[]>([]);
  readonly quantity = signal(1);
  readonly favorited = signal(false);
  readonly message = signal('');

  readonly reviewForm = this.fb.group({
    rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    comment: ['']
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.meals.getById(id).subscribe((meal) => this.meal.set(meal));
    this.loadReviews(id);
    if (this.auth.hasAnyRole(['CUSTOMER'])) {
      this.favorites.check(id).subscribe((res) => this.favorited.set(res.favorited));
    }
  }

  image(meal: Meal): string {
    return this.files.imageUrl(meal.primaryImageUrl, meal.categoryName);
  }

  addToCart(meal: Meal): void {
    if (!this.auth.hasAnyRole(['CUSTOMER'])) {
      this.router.navigateByUrl('/auth/login');
      return;
    }
    this.cart.addItem({ mealId: meal.id, quantity: this.quantity() }).subscribe(() => this.message.set('Added to cart.'));
  }

  toggleFavorite(meal: Meal): void {
    if (!this.auth.hasAnyRole(['CUSTOMER'])) {
      this.router.navigateByUrl('/auth/login');
      return;
    }
    const request = this.favorited() ? this.favorites.remove(meal.id) : this.favorites.add(meal.id);
    request.subscribe(() => this.favorited.update((value) => !value));
  }

  submitReview(): void {
    const meal = this.meal();
    if (!meal) return;
    if (!this.auth.hasAnyRole(['CUSTOMER'])) {
      this.router.navigateByUrl('/auth/login');
      return;
    }
    const value = this.reviewForm.value;
    this.reviewsService.create(meal.id, Number(value.rating), value.comment ?? '').subscribe({
      next: () => {
        this.message.set('Review submitted.');
        this.reviewForm.reset({ rating: 5, comment: '' });
        this.loadReviews(meal.id);
      },
      error: (err) => this.message.set(err?.error?.message ?? 'Could not submit review.')
    });
  }

  stars(rating: number): number[] {
    return Array.from({ length: rating }, (_, index) => index + 1);
  }

  private loadReviews(mealId: number): void {
    this.reviewsService.byMeal(mealId).subscribe((page) => this.reviews.set(page.content));
  }
}
