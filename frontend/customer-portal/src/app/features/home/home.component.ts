import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Category, Meal } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { CategoryService } from '../../core/services/category.service';
import { ContactService } from '../../core/services/contact.service';
import { FavoriteService } from '../../core/services/favorite.service';
import { FileService } from '../../core/services/file.service';
import { MealService } from '../../core/services/meal.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  template: `
    <section id="home" class="bg-body-gray">
      <div class="container">
        <div class="row flex-wrap-reverse align-items-center">
          <div class="col-md-6 text-center text-md-start" data-aos="fade-up" data-aos-delay="200">
            <h1 class="text-uppercase">Enjoy Your Healthy <br> Delicious Food</h1>
            <p class="text-muted my-4">
              Fresh plates, fast ordering, easy reservations, and a dining experience that stays beautifully simple.
            </p>
            <div class="d-flex align-items-center justify-content-center justify-content-md-start flex-wrap gap-3">
              <a routerLink="/reservations" class="btn btn-danger rounded-pill px-md-4 shadow">Book a Table</a>
              <a routerLink="/menu" class="watch btn rounded-pill d-flex align-items-center gap-2 px-0">
                <i class="bi bi-play-circle text-danger" style="font-size: 28px"></i>
                <span>Explore Menu</span>
              </a>
            </div>
          </div>
          <div class="col-md-6 text-center text-md-end mb-5 mb-md-0" data-aos="zoom-in" data-aos-delay="200">
            <img src="/assets/images/hero-img.webp" class="img-fluid" alt="Yummy signature dish">
          </div>
        </div>
      </div>
    </section>

    <section id="about" class="py-5">
      <div class="container" data-aos="fade-up">
        <div class="section-header">
          <h2 class="text-secondary">About Us</h2>
          <p>LEARN MORE <span class="text-danger">ABOUT US</span></p>
        </div>
        <div class="row">
          <div class="col-lg-7 mb-5 mb-lg-0">
            <div class="pb-5 px-4 px-md-5 d-flex flex-column justify-content-end about-us-book h-100">
              <div class="bg-white text-center py-4">
                <h4 class="fw-bold fs-4">Book a Table</h4>
                <a routerLink="/reservations" class="text-danger fw-bold fs-4">Choose a time</a>
              </div>
            </div>
          </div>
          <div class="col-lg-5 ps-lg-4" data-aos="fade-up" data-aos-delay="200">
            <p class="fst-italic">
              Yummy brings together vibrant recipes, thoughtful service, and a smooth digital ordering experience.
            </p>
            <ul class="ps-0">
              <li class="mb-2 d-flex gap-2"><i class="bi bi-check2-all text-danger"></i> Seasonal ingredients and consistently prepared meals.</li>
              <li class="mb-2 d-flex gap-2"><i class="bi bi-check2-all text-danger"></i> Online ordering, reservations, favorites, and order tracking.</li>
              <li class="mb-2 d-flex gap-2"><i class="bi bi-check2-all text-danger"></i> A connected admin dashboard for fast restaurant operations.</li>
            </ul>
            <p class="text-muted">
              Browse the menu, save a favourite and choose a table for your next visit.
            </p>
            <div class="glightboxContainer" data-aos="fade-up" data-aos-delay="300">
              <img loading="lazy" src="/assets/images/about-2.webp" class="img-fluid" alt="Restaurant kitchen">
              <a routerLink="/menu" aria-label="Open menu">
                <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 512 512">
                  <path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM384 256L176 384V128L384 256z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="py-5 bg-body-gray">
      <div class="container" data-aos="fade-up">
        <div class="row px-md-0 align-items-center">
          <div class="col-lg-4 mb-4 mb-lg-0" data-aos="fade-up" data-aos-delay="150">
            <div class="card text-bg-danger py-3 px-3 rounded-0 why-choose-card shadow">
              <div class="card-body">
                <h1 class="card-title mb-4">Why Choose Yummy?</h1>
                <p class="card-text">
                  Everything from the hero image to the menu cards stays faithful to the new frontend design, with real backend data powering the experience.
                </p>
                <div class="text-center mt-4">
                  <a routerLink="/menu" class="btn bg-white bg-opacity-25 text-white px-3 rounded-pill">Order Now</a>
                </div>
              </div>
            </div>
          </div>
          <div class="col-lg-8">
            <div class="row">
              <div class="col-lg-4 mb-4 mb-lg-0" data-aos="fade-up" data-aos-delay="250">
                <div class="bg-white shadow text-center px-4 py-5 why-choose-card h-100">
                  <div class="icon-box"><i class="bi bi-clipboard-data text-danger bg-danger-subtle rounded-circle"></i></div>
                  <h5 class="my-4">Live Menu</h5>
                  <p class="text-muted">Browse today’s dishes by category or find a favourite by name.</p>
                </div>
              </div>
              <div class="col-lg-4 mb-4 mb-lg-0" data-aos="fade-up" data-aos-delay="350">
                <div class="bg-white shadow text-center px-4 py-5 why-choose-card h-100">
                  <div class="icon-box"><i class="bi bi-bag-check text-danger bg-danger-subtle rounded-circle"></i></div>
                  <h5 class="my-4">Fast Checkout</h5>
                  <p class="text-muted">Cart, payment method, and order creation use secured customer endpoints.</p>
                </div>
              </div>
              <div class="col-lg-4 mb-4 mb-lg-0" data-aos="fade-up" data-aos-delay="450">
                <div class="bg-white shadow text-center px-4 py-5 why-choose-card h-100">
                  <div class="icon-box"><i class="bi bi-calendar2-check text-danger bg-danger-subtle rounded-circle"></i></div>
                  <h5 class="my-4">Reservations</h5>
                  <p class="text-muted">Available tables are loaded from the backend before booking.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="stats" class="py-5">
      <div class="container" data-aos="zoom-in">
        <div class="row py-2 py-md-5 text-light">
          <div class="text-center col-md-3 mb-4 mb-md-0"><h1 class="mb-2 display-5 fw-bold"><span class="purecounter" data-purecounter-start="0" data-purecounter-end="231">231</span></h1><p class="fw-bold text-white-50">Clients</p></div>
          <div class="text-center col-md-3 mb-4 mb-md-0"><h1 class="mb-2 display-5 fw-bold"><span class="purecounter" data-purecounter-start="0" data-purecounter-end="521">521</span></h1><p class="fw-bold text-white-50">Orders</p></div>
          <div class="text-center col-md-3 mb-4 mb-md-0"><h1 class="mb-2 display-5 fw-bold"><span class="purecounter" data-purecounter-start="0" data-purecounter-end="1453">1453</span></h1><p class="fw-bold text-white-50">Reservations</p></div>
          <div class="text-center col-md-3"><h1 class="mb-2 display-5 fw-bold"><span class="purecounter" data-purecounter-start="0" data-purecounter-end="32">32</span></h1><p class="fw-bold text-white-50">Workers</p></div>
        </div>
      </div>
    </section>

    <section class="py-5" id="menu">
      <div class="container" data-aos="fade-up">
        <div class="section-header">
          <h2>our menu</h2>
          <p>check our <span class="text-danger">yummy menu</span></p>
        </div>
        <ul class="nav nav-underline d-flex justify-content-center gap-3 gap-md-4" role="tablist">
          <li class="nav-item">
            <button class="nav-link" [class.active]="selectedCategory() === null" type="button" (click)="selectCategory(null)">All</button>
          </li>
          @for (category of categories(); track category.id) {
            <li class="nav-item">
              <button class="nav-link" [class.active]="selectedCategory() === category.id" type="button" (click)="selectCategory(category.id)">
                {{ category.name }}
              </button>
            </li>
          }
        </ul>
        <div class="mt-4 mb-5 text-center">
          <p class="text-uppercase mb-0 text-muted">Menu</p>
          <h1 class="text-danger">{{ selectedCategoryName() }}</h1>
        </div>
        @if (loadingMenu()) {
          <div class="row">
            @for (item of skeletons; track item) {
              <div class="col-md-4 mb-4"><div class="skeleton-card"></div></div>
            }
          </div>
        } @else {
          <div class="row">
            @for (meal of meals(); track meal.id) {
              <div class="col-md-4 mb-4">
                <div class="card border-0 menu-card h-100">
                  <a [routerLink]="['/menu', meal.id]">
                    <img [src]="image(meal)" class="card-img w-75 mx-auto" [alt]="meal.name">
                  </a>
                  <div class="card-body text-center">
                    <h5 class="card-title">{{ meal.name }}</h5>
                    <p class="card-text mb-1 text-muted">{{ meal.description || meal.categoryName }}</p>
                    <h4 class="text-danger mt-2">{{ meal.price | currency }}</h4>
                    <div class="d-flex justify-content-center gap-2 mt-3">
                      <button class="btn btn-danger rounded-pill px-3" type="button" (click)="addToCart(meal)">Add</button>
                      <button class="btn btn-outline-danger rounded-circle" type="button" (click)="toggleFavorite(meal)" aria-label="Favorite">
                        <i class="bi" [class.bi-heart-fill]="favoriteIds().has(meal.id)" [class.bi-heart]="!favoriteIds().has(meal.id)"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            } @empty {
              <div class="col-12 text-center text-muted py-5">No meals found yet.</div>
            }
          </div>
        }
        <div class="text-center mt-3">
          <a routerLink="/menu" class="btn btn-outline-danger rounded-pill px-4">View full menu</a>
        </div>
      </div>
    </section>

    <section class="py-5 bg-body-gray">
      <div class="container" data-aos="fade-up">
        <div class="section-header">
          <h2>TESTIMONIALS</h2>
          <p>WHAT ARE THEY <span class="text-danger">SAYING ABOUT US</span></p>
        </div>
        <div class="swiper swiper-testimonials">
          <div class="swiper-wrapper pb-5">
            @for (testimonial of testimonials; track testimonial.name) {
              <div class="swiper-slide">
                <div class="row align-items-center flex-wrap-reverse mx-auto">
                  <div class="border-start border-3 border-danger ps-4 col-md-8">
                    <p class="fst-italic"><i class="bi bi-quote text-danger fs-5"></i>{{ testimonial.text }}<i class="bi bi-quote quote-icon-right text-danger fs-5"></i></p>
                    <h4 class="mb-1">{{ testimonial.name }}</h4>
                    <h6 class="text-muted">{{ testimonial.title }}</h6>
                    <div>
                      @for (star of [1,2,3,4,5]; track star) {
                        <i class="bi bi-star-fill text-warning"></i>
                      }
                    </div>
                  </div>
                  <div class="col-md-3 mx-auto swiper-testimonials-img">
                    <img [src]="testimonial.image" class="img-fluid rounded-circle img-thumbnail" [alt]="testimonial.name">
                  </div>
                </div>
              </div>
            }
          </div>
          <div class="swiper-pagination"></div>
        </div>
      </div>
    </section>

    <section id="events" class="py-5">
      <div class="container-fluid px-0" data-aos="fade-up">
        <div class="section-header px-4 px-md-0">
          <h2>Events</h2>
          <p>SHARE <span class="text-danger">YOUR MOMENTS</span> IN OUR RESTAURANT</p>
        </div>
        <div class="swiper swiper-events">
          <div class="swiper-wrapper mb-5">
            @for (event of events; track event.id) {
              <div class="swiper-slide">
                <div class="d-flex flex-column justify-content-end text-white event-item" [id]="event.id">
                  <h3>{{ event.title }}</h3>
                  <h2 class="mb-3"><span class="border-bottom border-danger border-2 pb-1">{{ event.price | currency }}</span></h2>
                  <p class="mb-0">{{ event.text }}</p>
                </div>
              </div>
            }
          </div>
          <div class="swiper-pagination"></div>
        </div>
      </div>
    </section>

    <section id="chef" class="py-5 bg-body-gray">
      <div class="container" data-aos="fade-up">
        <div class="section-header">
          <h2>chefs</h2>
          <p>OUR <span class="text-danger">PROFESSIONAL</span> chefs</p>
        </div>
        <div class="chefs">
          <div class="row row-cols-1 row-cols-md-3 g-4">
            @for (chef of chefs; track chef.name) {
              <div class="col chef-member mb-4 mb-md-0" data-aos="fade-up">
                <div class="card border-0 shadow h-100 position-relative">
                  <div class="chef-member-img"><img loading="lazy" [src]="chef.image" class="card-img-top img-fluid" [alt]="chef.name"></div>
                  <div class="card-body text-center p-4">
                    <h4 class="card-title mb-1">{{ chef.name }}</h4>
                    <p class="chef-member-position">{{ chef.role }}</p>
                    <p class="card-text">{{ chef.text }}</p>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </section>

    <section id="gallery" class="py-5 bg-body-gray">
      <div class="container" data-aos="fade-up">
        <div class="section-header">
          <h2>GALLERY</h2>
          <p>Check <span class="text-danger">Our Gallery</span></p>
        </div>
        <div class="swiper swiper-gallery pt-5">
          <div class="swiper-wrapper mb-4 mb-lg-5 pb-4">
            @for (image of gallery; track image) {
              <div class="swiper-slide">
                <a [href]="image" class="glightbox" data-gallery="gallery1">
                  <img loading="lazy" [src]="image" class="img-fluid" alt="Restaurant gallery">
                </a>
              </div>
            }
          </div>
          <div class="swiper-pagination"></div>
        </div>
      </div>
    </section>

    <section id="contact" class="py-5">
      <div class="container" data-aos="fade-up">
        <div class="section-header">
          <h2>CONTACT</h2>
          <p>NEED HELP? <span class="text-danger">CONTACT Us</span></p>
        </div>
        <div class="row g-4" data-aos="fade-up" data-aos-delay="200">
          <div class="col-md-6"><h5>Reservations</h5><a routerLink="/reservations">Check table availability</a></div>
          <div class="col-md-6"><h5>Hours</h5><p>Saturday to Thursday · 11 am – 11 pm</p></div>


        </div>
        <form class="contact-form bg-white shadow p-4 mt-4" [formGroup]="contactForm" (ngSubmit)="sendContactMessage()" data-aos="fade-up" data-aos-delay="300" novalidate>
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label" for="contactName">Name</label>
              <input id="contactName" type="text" class="form-control" formControlName="name" placeholder="Your name">
              @if (contactForm.controls.name.touched && contactForm.controls.name.invalid) {
                <div class="text-danger small mt-1">Name is required.</div>
              }
            </div>
            <div class="col-md-6">
              <label class="form-label" for="contactEmail">Email</label>
              <input id="contactEmail" type="email" class="form-control" formControlName="email" placeholder="Your email">
              @if (contactForm.controls.email.touched && contactForm.controls.email.invalid) {
                <div class="text-danger small mt-1">Please enter a valid email.</div>
              }
            </div>
            <div class="col-12">
              <label class="form-label" for="contactMessage">Message</label>
              <textarea id="contactMessage" class="form-control" rows="6" formControlName="message" placeholder="Write your message"></textarea>
              @if (contactForm.controls.message.touched && contactForm.controls.message.invalid) {
                <div class="text-danger small mt-1">Message must be at least 10 characters.</div>
              }
            </div>
            @if (contactSuccess()) {
              <div class="col-12">
                <div class="alert alert-info mb-0">{{ contactSuccess() }}</div>
              </div>
            }
            @if (contactError()) {
              <div class="col-12">
                <div class="alert alert-danger mb-0">{{ contactError() }}</div>
              </div>
            }
            <div class="col-12 text-center">
              <button class="btn btn-danger rounded-pill px-5" type="submit" [disabled]="contactSubmitting()">
                {{ contactSubmitting() ? 'Sending...' : 'Send Message' }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  `,
  styles: [`
    .menu-card img {
      aspect-ratio: 1;
      object-fit: contain;
      transition: transform .3s ease;
    }
    .menu-card:hover img {
      transform: scale(1.04);
    }
    .skeleton-card {
      height: 340px;
      border-radius: 8px;
      background: linear-gradient(90deg, #f4f6f6, #fff, #f4f6f6);
      background-size: 200% 100%;
      animation: shimmer 1.3s infinite;
    }
    @keyframes shimmer {
      to { background-position: -200% 0; }
    }
    .contact-form .form-control {
      border-radius: 0;
      min-height: 52px;
    }
    .contact-form textarea.form-control {
      min-height: 150px;
      resize: vertical;
    }
  `]
})
export class HomeComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly categoriesService = inject(CategoryService);
  private readonly mealService = inject(MealService);
  private readonly cart = inject(CartService);
  private readonly contactService = inject(ContactService);
  private readonly favorites = inject(FavoriteService);
  private readonly files = inject(FileService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly categories = signal<Category[]>([]);
  readonly meals = signal<Meal[]>([]);
  readonly selectedCategory = signal<number | null>(null);
  readonly favoriteIds = signal<Set<number>>(new Set());
  readonly loadingMenu = signal(false);
  readonly skeletons = [1, 2, 3, 4, 5, 6];
  readonly contactSubmitting = signal(false);
  readonly contactSuccess = signal('');
  readonly contactError = signal('');

  readonly contactForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]]
  });

  readonly selectedCategoryName = computed(() => {
    const id = this.selectedCategory();
    return id ? this.categories().find((category) => category.id === id)?.name ?? 'Menu' : 'All Meals';
  });

  readonly testimonials = [
    { name: 'Saul Goodman', title: 'Customer', text: 'The menu is clear, fast, and the food arrived exactly as expected.', image: '/assets/images/testimonials/testimonials-1.webp' },
    { name: 'Sara Wilsson', title: 'Designer', text: 'A warm restaurant experience with a smooth ordering flow.', image: '/assets/images/testimonials/testimonials-2.webp' },
    { name: 'Jena Karlis', title: 'Store Owner', text: 'Reservations and favorites make repeat visits effortless.', image: '/assets/images/testimonials/testimonials-3.webp' }
  ];

  readonly events = [
    { id: 's1', title: 'Custom Parties', price: 99, text: 'Tailored menus and service for private celebrations.' },
    { id: 's2', title: 'Private Events', price: 289, text: 'Comfortable spaces and beautifully plated menus.' },
    { id: 's3', title: 'Birthday Parties', price: 499, text: 'Memorable dinners with a lively atmosphere.' }
  ];

  readonly chefs = [
    { name: 'Walter White', role: 'Master Chef', image: '/assets/images/chefs/chefs-1.webp', text: 'Focused on balanced flavor and careful execution.' },
    { name: 'Sarah Jhonson', role: 'Patissier', image: '/assets/images/chefs/chefs-2.webp', text: 'Creates elegant sweets and bright finishes.' },
    { name: 'William Anderson', role: 'Cook', image: '/assets/images/chefs/chefs-3.webp', text: 'Brings comfort classics to the table every day.' }
  ];

  readonly gallery = Array.from({ length: 8 }, (_, index) => `/assets/images/gallery/gallery-${index + 1}.webp`);

  ngOnInit(): void {
    this.categoriesService.getAll().subscribe((categories) => this.categories.set(categories));
    this.loadMeals();
  }

  selectCategory(id: number | null): void {
    this.selectedCategory.set(id);
    this.loadMeals();
  }

  loadMeals(): void {
    this.loadingMenu.set(true);
    this.mealService.search({ categoryId: this.selectedCategory() ?? undefined, available: true, size: 6 }).subscribe({
      next: (page) => this.meals.set(page.content),
      error: () => this.meals.set([]),
      complete: () => this.loadingMenu.set(false)
    });
  }

  image(meal: Meal): string {
    return this.files.imageUrl(meal.primaryImageUrl, meal.categoryName);
  }

  addToCart(meal: Meal): void {
    if (!this.auth.hasAnyRole(['CUSTOMER'])) {
      this.router.navigateByUrl('/auth/login');
      return;
    }
    this.cart.addItem({ mealId: meal.id, quantity: 1 }).subscribe();
  }

  toggleFavorite(meal: Meal): void {
    if (!this.auth.hasAnyRole(['CUSTOMER'])) {
      this.router.navigateByUrl('/auth/login');
      return;
    }
    const current = new Set(this.favoriteIds());
    const action = current.has(meal.id) ? this.favorites.remove(meal.id) : this.favorites.add(meal.id);
    action.subscribe(() => {
      current.has(meal.id) ? current.delete(meal.id) : current.add(meal.id);
      this.favoriteIds.set(current);
    });
  }

  sendContactMessage(): void {
    this.contactSuccess.set('');
    this.contactError.set('');

    if (this.contactForm.invalid || this.contactSubmitting()) {
      this.contactForm.markAllAsTouched();
      return;
    }

    const value = this.contactForm.getRawValue();
    this.contactSubmitting.set(true);
    this.contactService.sendMessage({
      name: value.name.trim(),
      email: value.email.trim(),
      message: value.message.trim()
    }).subscribe({
      next: () => {
        this.contactSuccess.set('Message sent successfully. We will contact you soon.');
        this.contactForm.reset();
      },
      error: (err) => {
        this.contactSubmitting.set(false);
        this.contactError.set(err?.error?.message ?? err?.message ?? 'Could not send message now. Please try again.');
      },
      complete: () => this.contactSubmitting.set(false)
    });
  }

}
