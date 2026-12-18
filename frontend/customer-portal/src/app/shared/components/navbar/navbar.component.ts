import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header>
      <nav class="navbar nav-desktop navbar-expand bg-white">
        <div class="container" data-aos="fade-down" data-aos-delay="100">
          <h1>
            <a class="navbar-brand ms-3 ms-md-0 fs-3" routerLink="/">
              Yummy<span class="text-danger">.</span>
            </a>
          </h1>
          <ul class="navbar-nav mx-auto column-gap-4">
            <li class="nav-item"><a class="nav-link px-0" routerLink="/" fragment="home">Home</a></li>
            <li class="nav-item"><a class="nav-link px-0" routerLink="/" fragment="about">About</a></li>
            <li class="nav-item"><a class="nav-link px-0" routerLink="/menu" routerLinkActive="active">Menu</a></li>
            <li class="nav-item"><a class="nav-link px-0" routerLink="/" fragment="events">Events</a></li>
            <li class="nav-item"><a class="nav-link px-0" routerLink="/" fragment="chef">Chef</a></li>
            <li class="nav-item"><a class="nav-link px-0" routerLink="/" fragment="gallery">Gallery</a></li>
            <li class="nav-item"><a class="nav-link px-0" routerLink="/" fragment="contact">Contact</a></li>
          </ul>
          <div class="d-flex align-items-center gap-2">
            <a class="btn position-relative rounded-circle nav-icon" routerLink="/cart" aria-label="Cart">
              <i class="bi bi-bag"></i>
              @if (cart.itemCount() > 0) {
                <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">{{ cart.itemCount() }}</span>
              }
            </a>
            @if (auth.currentUser(); as user) {
              <div class="nav-item dropdown account-menu">
                <a class="btn btn-outline-danger rounded-pill px-3 dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                  {{ user.name }}
                </a>
                <ul class="dropdown-menu dropdown-menu-end shadow border-0">
                  <li><a class="dropdown-item" routerLink="/profile">Profile</a></li>
                  <li><a class="dropdown-item" routerLink="/orders">Orders</a></li>
                  <li><a class="dropdown-item" routerLink="/favorites">Favorites</a></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><button class="dropdown-item" type="button" (click)="logout()">Logout</button></li>
                </ul>
              </div>
            } @else {
              <a class="btn btn-outline-danger rounded-pill px-3" routerLink="/auth/login">Login</a>
              <a class="btn btn-danger rounded-pill px-3" routerLink="/auth/register">Register</a>
            }
            <a routerLink="/reservations" class="btn btn-danger rounded-pill px-3 d-none d-lg-inline-flex">Book a Table</a>
            <button class="btn mobile-nav-toggle" type="button" (click)="mobileOpen.set(true)" aria-label="Open menu">
              <i class="bi bi-list"></i>
            </button>
          </div>
        </div>
      </nav>

      <nav class="navbar nav-mobile overflow-auto" [class.active]="mobileOpen()">
        <div class="text-end">
          <button class="btn" type="button" (click)="mobileOpen.set(false)" aria-label="Close menu">
            <i class="bi bi-x" style="font-size: 2rem"></i>
          </button>
        </div>
        <ul class="navbar-nav w-100">
          <li class="nav-item"><a class="nav-link" routerLink="/" fragment="home" (click)="close()">Home</a></li>
          <li class="nav-item"><a class="nav-link" routerLink="/menu" (click)="close()">Menu</a></li>
          <li class="nav-item"><a class="nav-link" routerLink="/cart" (click)="close()">Cart</a></li>
          <li class="nav-item"><a class="nav-link" routerLink="/orders" (click)="close()">Orders</a></li>
          <li class="nav-item"><a class="nav-link" routerLink="/reservations" (click)="close()">Reservations</a></li>
          <li class="nav-item"><a class="nav-link" routerLink="/favorites" (click)="close()">Favorites</a></li>
          @if (auth.currentUser()) {
            <li class="nav-item"><a class="nav-link" routerLink="/profile" (click)="close()">Profile</a></li>
            <li class="nav-item"><button class="btn nav-link text-start" type="button" (click)="logout()">Logout</button></li>
          } @else {
            <li class="nav-item"><a class="nav-link" routerLink="/auth/login" (click)="close()">Login</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/auth/register" (click)="close()">Register</a></li>
          }
        </ul>
      </nav>
      <div id="overlay" [class.active]="mobileOpen()" (click)="close()"></div>
    </header>
  `,
  styles: [`
    .nav-icon {
      width: 42px;
      height: 42px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 1px solid rgba(206, 18, 18, .2);
      color: var(--bs-danger);
    }
    .account-menu .dropdown-menu {
      min-width: 210px;
    }
    .mobile-nav-toggle {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
  `]
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly mobileOpen = signal(false);
  private readonly router = inject(Router);

  close(): void {
    this.mobileOpen.set(false);
  }

  logout(): void {
    this.auth.logout().subscribe(() => {
      this.close();
      this.router.navigateByUrl('/');
    });
  }
}
