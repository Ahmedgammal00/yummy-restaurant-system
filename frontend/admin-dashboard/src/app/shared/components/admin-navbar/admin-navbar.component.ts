import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-navbar',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header>
      <nav class="navbar navbar-expand bg-white">
        <div class="container-fluid px-4" data-aos="fade-down" data-aos-delay="100">
          <h1 class="mb-0">
            <a class="navbar-brand fs-3" routerLink="/admin">
              Yummy<span class="text-danger">.</span> <span class="admin-word">Admin</span>
            </a>
          </h1>
          <div class="d-flex align-items-center gap-2">
            @if (auth.currentUser(); as user) {
              <span class="text-muted d-none d-md-inline">{{ user.name }} · {{ user.role }}</span>
              <button class="btn btn-outline-danger rounded-pill px-3" type="button" (click)="logout()">Logout</button>
            } @else {
              <a class="btn btn-danger rounded-pill px-3" routerLink="/auth/login">Login</a>
            }
          </div>
        </div>
      </nav>
    </header>
  `,
  styles: [`
    .admin-word {
      font-family: var(--font-secondary);
      font-size: 1rem;
      color: #7f7f90;
      vertical-align: middle;
    }
  `]
})
export class AdminNavbarComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  logout(): void {
    this.auth.logout().subscribe(() => this.router.navigateByUrl('/auth/login'));
  }
}
