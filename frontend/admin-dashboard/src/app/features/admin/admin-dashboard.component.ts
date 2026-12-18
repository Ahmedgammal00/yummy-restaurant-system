import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable, forkJoin, map, of, switchMap } from 'rxjs';
import {
  Category,
  ContactMessage,
  DashboardStats,
  Meal,
  Order,
  OrderStatus,
  Reservation,
  RestaurantTable,
  Role,
  UserResponse
} from '../../core/models/api.models';
import { AdminService } from '../../core/services/admin.service';
import { CategoryService } from '../../core/services/category.service';
import { FileService } from '../../core/services/file.service';
import { MealService } from '../../core/services/meal.service';
import { OrderService } from '../../core/services/order.service';
import { ReservationService } from '../../core/services/reservation.service';
import { TableService } from '../../core/services/table.service';

type AdminTab = 'overview' | 'categories' | 'meals' | 'orders' | 'reservations' | 'users' | 'messages' | 'tables';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="admin-shell bg-body-gray py-5">
      <div class="container-fluid px-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h1 class="mb-1">Admin Dashboard</h1>
            <div class="text-muted">Restaurant operations connected to Spring Boot APIs.</div>
          </div>
          <div class="d-flex gap-2">
            <button class="btn btn-outline-danger rounded-pill px-4" type="button" (click)="seedDemoMenu()">Seed demo menu</button>
            <button class="btn btn-danger rounded-pill px-4" type="button" (click)="loadAll()">Refresh</button>
          </div>
        </div>

        @if (message()) {
          <div class="alert alert-info">{{ message() }}</div>
        }

        <div class="admin-tabs mb-4">
          @for (tab of tabs; track tab.id) {
            <button class="btn rounded-pill" [class.btn-danger]="activeTab() === tab.id" [class.btn-outline-danger]="activeTab() !== tab.id" type="button" (click)="activeTab.set(tab.id)">
              <i class="bi {{ tab.icon }}"></i> {{ tab.label }}
            </button>
          }
        </div>

        @if (activeTab() === 'overview') {
          <div class="row g-4">
            @for (stat of statCards(); track stat.label) {
              <div class="col-md-6 col-xl-3">
                <div class="bg-white shadow-sm p-4 stat-card">
                  <div class="text-muted">{{ stat.label }}</div>
                  <h2 class="mb-0">{{ stat.value }}</h2>
                </div>
              </div>
            }
            <div class="col-xl-6">
              <div class="bg-white shadow-sm p-4 h-100">
                <h4>Top meals</h4>
                @for (meal of stats()?.topMeals ?? []; track meal.id) {
                  <div class="d-flex justify-content-between border-top py-2">
                    <span>{{ meal.name }}</span>
                    <strong>{{ meal.totalRevenue | currency }}</strong>
                  </div>
                }
              </div>
            </div>
            <div class="col-xl-6">
              <div class="bg-white shadow-sm p-4 h-100">
                <h4>Top customers</h4>
                @for (customer of stats()?.topCustomers ?? []; track customer.id) {
                  <div class="d-flex justify-content-between border-top py-2">
                    <span>{{ customer.name }}</span>
                    <strong>{{ customer.totalSpent | currency }}</strong>
                  </div>
                }
              </div>
            </div>
          </div>
        }

        @if (activeTab() === 'categories') {
          <div class="row g-4">
            <div class="col-lg-4">
              <form class="bg-white shadow-sm p-4" [formGroup]="categoryForm" (ngSubmit)="saveCategory()">
                <h4>{{ editingCategoryId() ? 'Edit Category' : 'New Category' }}</h4>
                <input class="form-control rounded-0 mb-3" placeholder="Name" formControlName="name">
                <textarea class="form-control rounded-0 mb-3" rows="3" placeholder="Description" formControlName="description"></textarea>
                <input class="form-control rounded-0 mb-3" placeholder="Image URL" formControlName="imageUrl">
                <button class="btn btn-danger rounded-pill px-4" [disabled]="categoryForm.invalid" type="submit">Save</button>
                <button class="btn btn-outline-secondary rounded-pill px-4 ms-2" type="button" (click)="resetCategory()">Reset</button>
              </form>
            </div>
            <div class="col-lg-8">
              <div class="table-responsive bg-white shadow-sm p-3">
                <table class="table align-middle">
                  <thead><tr><th>Name</th><th>Description</th><th></th></tr></thead>
                  <tbody>
                    @for (category of categories(); track category.id) {
                      <tr>
                        <td>{{ category.name }}</td>
                        <td>{{ category.description }}</td>
                        <td class="text-end">
                          <button class="btn btn-sm btn-outline-secondary rounded-pill me-2" type="button" (click)="editCategory(category)">Edit</button>
                          <button class="btn btn-sm btn-outline-danger rounded-pill" type="button" (click)="deleteCategory(category.id)">Delete</button>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        }

        @if (activeTab() === 'meals') {
          <div class="row g-4">
            <div class="col-xl-4">
              <form class="bg-white shadow-sm p-4" [formGroup]="mealForm" (ngSubmit)="saveMeal()">
                <h4>{{ editingMealId() ? 'Edit Meal' : 'New Meal' }}</h4>
                <select class="form-control rounded-0 mb-3" formControlName="categoryId">
                  <option value="">Category</option>
                  @for (category of categories(); track category.id) {
                    <option [value]="category.id">{{ category.name }}</option>
                  }
                </select>
                <input class="form-control rounded-0 mb-3" placeholder="Name" formControlName="name">
                <textarea class="form-control rounded-0 mb-3" rows="3" placeholder="Description" formControlName="description"></textarea>
                <input class="form-control rounded-0 mb-3" type="number" placeholder="Price" formControlName="price">
                <input class="form-control rounded-0 mb-3" placeholder="Image URL or filename" formControlName="imageUrl">
                <label class="form-check mb-3">
                  <input class="form-check-input" type="checkbox" formControlName="available">
                  Available
                </label>
                <button class="btn btn-danger rounded-pill px-4" [disabled]="mealForm.invalid" type="submit">Save</button>
                <button class="btn btn-outline-secondary rounded-pill px-4 ms-2" type="button" (click)="resetMeal()">Reset</button>
              </form>
            </div>
            <div class="col-xl-8">
              <div class="row">
                @for (meal of meals(); track meal.id) {
                  <div class="col-md-6 col-xl-4 mb-4">
                    <div class="card border-0 shadow-sm h-100">
                      <img [src]="files.imageUrl(meal.primaryImageUrl, meal.categoryName)" class="card-img-top meal-admin-img" [alt]="meal.name">
                      <div class="card-body">
                        <h5>{{ meal.name }}</h5>
                        <div class="text-muted small">{{ meal.categoryName }}</div>
                        <strong class="text-danger">{{ meal.price | currency }}</strong>
                        <div class="d-flex gap-2 mt-3">
                          <button class="btn btn-sm btn-outline-secondary rounded-pill" type="button" (click)="editMeal(meal)">Edit</button>
                          <button class="btn btn-sm btn-outline-danger rounded-pill" type="button" (click)="deleteMeal(meal.id)">Delete</button>
                        </div>
                      </div>
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>
        }

        @if (activeTab() === 'orders') {
          <div class="table-responsive bg-white shadow-sm p-3">
            <table class="table align-middle">
              <thead><tr><th>Code</th><th>Status</th><th>Total</th><th>Payment</th><th>Created</th><th></th></tr></thead>
              <tbody>
                @for (order of orders(); track order.id) {
                  <tr>
                    <td>{{ order.orderCode }}</td>
                    <td><span class="badge text-bg-light">{{ order.status }}</span></td>
                    <td>{{ order.totalPrice | currency }}</td>
                    <td>{{ order.paymentMethod }}</td>
                    <td>{{ order.createdAt | date:'short' }}</td>
                    <td class="text-end">
                      <select class="form-select form-select-sm" (change)="updateOrderStatus(order.id, $event)">
                        @for (status of orderStatuses; track status) {
                          <option [value]="status" [selected]="order.status === status">{{ status }}</option>
                        }
                      </select>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }

        @if (activeTab() === 'reservations') {
          <div class="table-responsive bg-white shadow-sm p-3">
            <table class="table align-middle">
              <thead><tr><th>Table</th><th>Time</th><th>Guests</th><th>Status</th><th></th></tr></thead>
              <tbody>
                @for (reservation of reservations(); track reservation.id) {
                  <tr>
                    <td>Table {{ reservation.tableNumber }}</td>
                    <td>{{ reservation.reservationTime | date:'medium' }}</td>
                    <td>{{ reservation.guests }}</td>
                    <td>{{ reservation.status }}</td>
                    <td class="text-end">
                      @if (reservation.status !== 'CANCELLED') {
                        <button class="btn btn-sm btn-outline-danger rounded-pill" type="button" (click)="cancelReservation(reservation.id)">Cancel</button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }

        @if (activeTab() === 'users') {
          <div class="table-responsive bg-white shadow-sm p-3">
            <table class="table align-middle">
              <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Verified</th><th>Role</th></tr></thead>
              <tbody>
                @for (user of users(); track user.id) {
                  <tr>
                    <td>{{ user.name }}</td>
                    <td>{{ user.email }}</td>
                    <td>{{ user.phone || '-' }}</td>
                    <td>{{ user.emailVerified ? 'Yes' : 'No' }}</td>
                    <td>
                      <select class="form-select form-select-sm" (change)="updateRole(user.id, $event)">
                        @for (role of roles; track role) {
                          <option [value]="role" [selected]="user.role === role">{{ role }}</option>
                        }
                      </select>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }

        @if (activeTab() === 'messages') {
          <div class="table-responsive bg-white shadow-sm p-3">
            <table class="table align-middle">
              <thead><tr><th>Name</th><th>Email</th><th>Message</th><th>Sent at</th></tr></thead>
              <tbody>
                @for (contact of contactMessages(); track contact.id) {
                  <tr>
                    <td>{{ contact.name }}</td>
                    <td><a [href]="'mailto:' + contact.email">{{ contact.email }}</a></td>
                    <td class="message-cell">{{ contact.message }}</td>
                    <td>{{ contact.createdAt | date:'medium' }}</td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="4" class="text-center text-muted py-4">No contact messages yet.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }

        @if (activeTab() === 'tables') {
          <div class="row g-4">
            <div class="col-lg-4">
              <form class="bg-white shadow-sm p-4" [formGroup]="tableForm" (ngSubmit)="saveTable()">
                <h4>{{ editingTableId() ? 'Edit Table' : 'New Table' }}</h4>
                <input class="form-control rounded-0 mb-3" type="number" placeholder="Table number" formControlName="tableNumber">
                <input class="form-control rounded-0 mb-3" type="number" placeholder="Capacity" formControlName="capacity">
                <label class="form-check mb-3">
                  <input class="form-check-input" type="checkbox" formControlName="available">
                  Available
                </label>
                <button class="btn btn-danger rounded-pill px-4" [disabled]="tableForm.invalid" type="submit">Save</button>
                <button class="btn btn-outline-secondary rounded-pill px-4 ms-2" type="button" (click)="resetTable()">Reset</button>
              </form>
            </div>
            <div class="col-lg-8">
              <div class="row">
                @for (table of tablesList(); track table.id) {
                  <div class="col-md-4 mb-3">
                    <div class="bg-white shadow-sm p-4">
                      <h4>Table {{ table.tableNumber }}</h4>
                      <div class="text-muted">{{ table.capacity }} guests</div>
                      <div class="badge mt-2" [class.text-bg-success]="table.available" [class.text-bg-secondary]="!table.available">{{ table.available ? 'Available' : 'Unavailable' }}</div>
                      <div class="d-flex gap-2 mt-3">
                        <button class="btn btn-sm btn-outline-secondary rounded-pill" type="button" (click)="editTable(table)">Edit</button>
                        <button class="btn btn-sm btn-outline-danger rounded-pill" type="button" (click)="deleteTable(table.id)">Delete</button>
                      </div>
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .admin-shell {
      min-height: 80vh;
    }
    .admin-tabs {
      display: flex;
      gap: .75rem;
      overflow-x: auto;
      padding-bottom: .25rem;
    }
    .admin-tabs .btn {
      white-space: nowrap;
    }
    .stat-card {
      border-radius: 8px;
    }
    .meal-admin-img {
      height: 180px;
      object-fit: contain;
      padding: 1rem;
    }
    .message-cell {
      min-width: 320px;
      white-space: pre-wrap;
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly admin = inject(AdminService);
  private readonly categoryService = inject(CategoryService);
  private readonly mealService = inject(MealService);
  private readonly orderService = inject(OrderService);
  private readonly reservationService = inject(ReservationService);
  private readonly tableService = inject(TableService);
  readonly files = inject(FileService);

  readonly activeTab = signal<AdminTab>('overview');
  readonly stats = signal<DashboardStats | null>(null);
  readonly categories = signal<Category[]>([]);
  readonly meals = signal<Meal[]>([]);
  readonly orders = signal<Order[]>([]);
  readonly reservations = signal<Reservation[]>([]);
  readonly users = signal<UserResponse[]>([]);
  readonly contactMessages = signal<ContactMessage[]>([]);
  readonly tablesList = signal<RestaurantTable[]>([]);
  readonly message = signal('');

  readonly editingCategoryId = signal<number | null>(null);
  readonly editingMealId = signal<number | null>(null);
  readonly editingTableId = signal<number | null>(null);

  readonly orderStatuses: OrderStatus[] = ['PENDING', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED'];
  readonly roles: Role[] = ['CUSTOMER', 'MANAGER', 'ADMIN'];
  readonly tabs: { id: AdminTab; label: string; icon: string }[] = [
    { id: 'overview', label: 'Overview', icon: 'bi-speedometer2' },
    { id: 'categories', label: 'Categories', icon: 'bi-tags' },
    { id: 'meals', label: 'Meals', icon: 'bi-egg-fried' },
    { id: 'orders', label: 'Orders', icon: 'bi-receipt' },
    { id: 'reservations', label: 'Reservations', icon: 'bi-calendar2-check' },
    { id: 'users', label: 'Users', icon: 'bi-people' },
    { id: 'messages', label: 'Messages', icon: 'bi-envelope-paper' },
    { id: 'tables', label: 'Tables', icon: 'bi-grid' }
  ];

  private readonly demoCategories = [
    { name: 'Starters', description: 'Fresh appetizers and light bites.', imageUrl: '/assets/images/menu/menu-item-1.webp' },
    { name: 'Breakfast', description: 'Bright morning plates and warm comfort food.', imageUrl: '/assets/images/menu/menu-item-3.webp' },
    { name: 'Lunch', description: 'Balanced midday favorites.', imageUrl: '/assets/images/menu/menu-item-4.webp' },
    { name: 'Dinner', description: 'Evening classics made for sharing.', imageUrl: '/assets/images/menu/menu-item-5.webp' }
  ];

  private readonly demoMeals = [
    ['Starters', 'Lobster Bisque', 'Velvety seafood soup with herbs.', 8.95, 'menu-item-1.webp'],
    ['Starters', 'Bread Basket', 'Artisan breads served warm.', 5.95, 'menu-item-2.webp'],
    ['Starters', 'Fried Calamari', 'Crispy calamari with lemon aioli.', 9.95, 'menu-item-6.webp'],
    ['Breakfast', 'Full English Breakfast', 'Eggs, beans, tomato, mushrooms and toast.', 13.95, 'menu-item-3.webp'],
    ['Breakfast', 'Pancake Stack', 'Fluffy pancakes with berries.', 10.95, 'menu-item-2.webp'],
    ['Breakfast', 'Avocado Toast', 'Sourdough, avocado, herbs and egg.', 9.95, 'menu-item-4.webp'],
    ['Lunch', 'Grilled Salmon', 'Salmon with seasonal vegetables.', 18.95, 'menu-item-4.webp'],
    ['Lunch', 'Caesar Salad', 'Romaine, parmesan and house dressing.', 11.95, 'menu-item-5.webp'],
    ['Lunch', 'Club Sandwich', 'Triple-layer chicken club with fries.', 12.95, 'menu-item-3.webp'],
    ['Dinner', 'Ribeye Steak', 'Chargrilled ribeye with sauce.', 29.95, 'menu-item-5.webp'],
    ['Dinner', 'Pasta Carbonara', 'Creamy pasta with parmesan.', 16.95, 'menu-item-6.webp'],
    ['Dinner', 'Grilled Sea Bass', 'Sea bass with lemon butter.', 24.95, 'menu-item-1.webp']
  ] as const;

  readonly categoryForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    imageUrl: ['']
  });

  readonly mealForm = this.fb.group({
    categoryId: ['', Validators.required],
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    price: [0, [Validators.required, Validators.min(0)]],
    available: [true],
    imageUrl: ['']
  });

  readonly tableForm = this.fb.group({
    tableNumber: [1, [Validators.required, Validators.min(1)]],
    capacity: [2, [Validators.required, Validators.min(1)]],
    available: [true]
  });

  ngOnInit(): void {
    this.loadAll();
  }

  statCards(): { label: string; value: string | number }[] {
    const stats = this.stats();
    return [
      { label: 'Users', value: stats?.totalUsers ?? 0 },
      { label: 'Orders', value: stats?.totalOrders ?? 0 },
      { label: 'Revenue', value: `$${Number(stats?.totalRevenue ?? 0).toFixed(2)}` },
      { label: 'Reservations', value: stats?.totalReservations ?? 0 }
    ];
  }

  loadAll(): void {
    this.admin.stats().subscribe({ next: (stats) => this.stats.set(stats), error: (err) => this.setError(err) });
    this.categoryService.getAll().subscribe((categories) => this.categories.set(categories));
    this.mealService.search({ size: 100, available: undefined }).subscribe((page) => this.meals.set(page.content));
    this.orderService.getAll().subscribe((page) => this.orders.set(page.content));
    this.reservationService.getAll().subscribe({
      next: (page) => this.reservations.set(page.content),
      error: (err) => this.setError(err)
    });
    this.admin.users().subscribe((page) => this.users.set(page.content));
    this.admin.contactMessages().subscribe({
      next: (page) => this.contactMessages.set(page.content),
      error: (err) => this.setError(err)
    });
    this.tableService.getAll().subscribe((tables) => this.tablesList.set(tables));
  }

  saveCategory(): void {
    if (this.categoryForm.invalid) return;
    const value = this.categoryForm.value;
    const req = { name: value.name!, description: value.description ?? '', imageUrl: value.imageUrl ?? '' };
    const request = this.editingCategoryId()
      ? this.categoryService.update(this.editingCategoryId()!, req)
      : this.categoryService.create(req);
    request.subscribe(() => {
      this.resetCategory();
      this.categoryService.getAll().subscribe((items) => this.categories.set(items));
    });
  }

  editCategory(category: Category): void {
    this.editingCategoryId.set(category.id);
    this.categoryForm.patchValue(category);
  }

  deleteCategory(id: number): void {
    this.categoryService.delete(id).subscribe(() => this.categoryService.getAll().subscribe((items) => this.categories.set(items)));
  }

  resetCategory(): void {
    this.editingCategoryId.set(null);
    this.categoryForm.reset({ name: '', description: '', imageUrl: '' });
  }

  saveMeal(): void {
    if (this.mealForm.invalid) return;
    const value = this.mealForm.value;
    const req = {
      categoryId: Number(value.categoryId),
      name: value.name!,
      description: value.description ?? '',
      price: Number(value.price),
      available: !!value.available,
      imageUrl: value.imageUrl ?? ''
    };
    const request = this.editingMealId()
      ? this.mealService.update(this.editingMealId()!, req)
      : this.mealService.create(req);
    request.subscribe(() => {
      this.resetMeal();
      this.mealService.search({ size: 100, available: undefined }).subscribe((page) => this.meals.set(page.content));
    });
  }

  editMeal(meal: Meal): void {
    this.editingMealId.set(meal.id);
    this.mealForm.patchValue({
      categoryId: String(meal.categoryId),
      name: meal.name,
      description: meal.description ?? '',
      price: meal.price,
      available: meal.available,
      imageUrl: meal.primaryImageUrl ?? ''
    });
  }

  deleteMeal(id: number): void {
    this.mealService.delete(id).subscribe(() => this.mealService.search({ size: 100, available: undefined }).subscribe((page) => this.meals.set(page.content)));
  }

  resetMeal(): void {
    this.editingMealId.set(null);
    this.mealForm.reset({ categoryId: '', name: '', description: '', price: 0, available: true, imageUrl: '' });
  }

  seedDemoMenu(): void {
    this.message.set('Preparing demo menu...');
    this.categoryService.getAll().pipe(
      switchMap((categories) => this.createMissingDemoCategories(categories)),
      switchMap((categories) => this.mealService.search({ size: 100, available: undefined }).pipe(
        map((page) => ({ categories, existingMeals: page.content }))
      )),
      switchMap(({ categories, existingMeals }) => {
        const requests = this.buildMissingDemoMeals(categories, existingMeals);
        return requests.length ? forkJoin(requests) : of([]);
      })
    ).subscribe({
      next: () => {
        this.message.set('Demo menu is ready.');
        this.activeTab.set('meals');
        this.loadAll();
      },
      error: (err) => this.setError(err)
    });
  }

  private createMissingDemoCategories(existingCategories: Category[]): Observable<Category[]> {
    const existingNames = new Set(existingCategories.map((category) => category.name.toLowerCase()));
    const missing = this.demoCategories.filter((category) => !existingNames.has(category.name.toLowerCase()));
    if (!missing.length) {
      return of(existingCategories);
    }
    return forkJoin(missing.map((category) => this.categoryService.create(category))).pipe(
      map((created) => [...existingCategories, ...created])
    );
  }

  private buildMissingDemoMeals(categories: Category[], existingMeals: Meal[]): Observable<Meal>[] {
    const categoryIds = new Map(categories.map((category) => [category.name.toLowerCase(), category.id]));
    const existingNames = new Set(existingMeals.map((meal) => meal.name.toLowerCase()));
    return this.demoMeals
      .filter(([, name]) => !existingNames.has(name.toLowerCase()))
      .map(([categoryName, name, description, price, image]) => {
        const categoryId = categoryIds.get(categoryName.toLowerCase());
        if (!categoryId) return null;
        return this.mealService.create({
          categoryId,
          name,
          description,
          price,
          available: true,
          imageUrl: `/assets/images/menu/${image}`
        });
      })
      .filter((request): request is Observable<Meal> => !!request);
  }

  updateOrderStatus(id: number, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as OrderStatus;
    this.orderService.updateStatus(id, status).subscribe(() => this.orderService.getAll().subscribe((page) => this.orders.set(page.content)));
  }

  cancelReservation(id: number): void {
    this.reservationService.cancel(id).subscribe(() => this.reservationService.getAll().subscribe((page) => this.reservations.set(page.content)));
  }

  updateRole(id: number, event: Event): void {
    const role = (event.target as HTMLSelectElement).value as Role;
    this.admin.updateUserRole(id, role).subscribe({
      next: () => this.message.set('Role updated.'),
      error: (err) => this.setError(err)
    });
  }

  saveTable(): void {
    if (this.tableForm.invalid) return;
    const value = this.tableForm.value;
    const req = {
      tableNumber: Number(value.tableNumber),
      capacity: Number(value.capacity),
      available: !!value.available
    };
    const request = this.editingTableId()
      ? this.tableService.update(this.editingTableId()!, req)
      : this.tableService.create(req);
    request.subscribe(() => {
      this.resetTable();
      this.tableService.getAll().subscribe((tables) => this.tablesList.set(tables));
    });
  }

  editTable(table: RestaurantTable): void {
    this.editingTableId.set(table.id);
    this.tableForm.patchValue(table);
  }

  deleteTable(id: number): void {
    this.tableService.delete(id).subscribe(() => this.tableService.getAll().subscribe((tables) => this.tablesList.set(tables)));
  }

  resetTable(): void {
    this.editingTableId.set(null);
    this.tableForm.reset({ tableNumber: 1, capacity: 2, available: true });
  }

  private setError(err: any): void {
    this.message.set(err?.error?.message ?? 'Admin request failed.');
  }
}
