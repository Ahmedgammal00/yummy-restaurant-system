import { Routes } from '@angular/router';
import { authGuard, customerGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent)
  },
  {
    path: 'menu',
    loadComponent: () => import('./features/menu/menu.component').then((m) => m.MenuComponent)
  },
  {
    path: 'menu/:id',
    loadComponent: () => import('./features/menu/meal-detail/meal-detail.component').then((m) => m.MealDetailComponent)
  },
  {
    path: 'cart',
    canActivate: [customerGuard],
    loadComponent: () => import('./features/cart/cart.component').then((m) => m.CartComponent)
  },
  {
    path: 'checkout',
    canActivate: [customerGuard],
    loadComponent: () => import('./features/checkout/checkout.component').then((m) => m.CheckoutComponent)
  },
  {
    path: 'orders',
    canActivate: [customerGuard],
    loadComponent: () => import('./features/orders/orders.component').then((m) => m.OrdersComponent)
  },
  {
    path: 'reservations',
    canActivate: [customerGuard],
    loadComponent: () => import('./features/reservations/reservations.component').then((m) => m.ReservationsComponent)
  },
  {
    path: 'favorites',
    canActivate: [customerGuard],
    loadComponent: () => import('./features/favorites/favorites.component').then((m) => m.FavoritesComponent)
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./features/profile/profile.component').then((m) => m.ProfileComponent)
  },
  {
    path: 'auth/login',
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: 'auth/register',
    loadComponent: () => import('./features/auth/register/register.component').then((m) => m.RegisterComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
