import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-page bg-body-gray">
      <div class="container">
        <div class="auth-card shadow bg-white">
          <div class="section-header pb-3">
            <h2>Login</h2>
            <p>Welcome <span class="text-danger">back</span></p>
          </div>
          @if (message()) {
            <div class="alert alert-danger">
              <strong>{{ message() }}</strong>
              <div class="small mt-2">Check these login instructions:</div>
              <ul class="small mb-0 ps-3">
                @for (rule of loginInstructions; track rule) {
                  <li>{{ rule }}</li>
                }
              </ul>
            </div>
          }
          <form [formGroup]="form" (ngSubmit)="submit()">
            <label class="form-label">Email</label>
            <input class="form-control rounded-0 mb-3" type="email" formControlName="email">
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <div class="text-danger small mb-3">Enter a valid registered email address.</div>
            }
            <label class="form-label">Password</label>
            <input class="form-control rounded-0 mb-2" type="password" formControlName="password">
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <div class="text-danger small mb-2">Password is required.</div>
            }
            <div class="login-help small text-muted mb-3">
              <div class="fw-semibold text-dark mb-1">Login instructions</div>
              <ul class="mb-0 ps-3">
                @for (rule of loginInstructions; track rule) {
                  <li>{{ rule }}</li>
                }
              </ul>
            </div>
            <button class="btn btn-danger rounded-pill w-100 py-2" [disabled]="form.invalid || loading()" type="submit">
              @if (loading()) { Signing in... } @else { Login }
            </button>
          </form>
          <div class="text-center mt-4">
            <span class="text-muted">New here?</span>
            <a routerLink="/auth/register" class="text-danger text-decoration-none ms-1">Create an account</a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .auth-page {
      min-height: 72vh;
      display: grid;
      place-items: center;
      padding: 5rem 0;
    }
    .auth-card {
      max-width: 460px;
      margin: auto;
      padding: 2rem;
    }
    .login-help {
      background: #f8f9fa;
      border: 1px solid #e9ecef;
      padding: .75rem 1rem;
    }
  `]
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly message = signal('');
  readonly loginInstructions = [
    'Use the email address you registered with.',
    'Password is case-sensitive.',
    'New passwords must be at least 8 characters.',
    'New passwords must include uppercase, lowercase, number, and special character.'
  ];
  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.message.set('');
    this.auth.login({ email: this.form.value.email!, password: this.form.value.password! }).subscribe({
      next: (user) => {
        if (user.role !== 'CUSTOMER') {
          this.auth.clearSession();
          this.message.set('Please use the admin dashboard to sign in with this account.');
          this.loading.set(false);
          return;
        }
        this.router.navigateByUrl('/');
      },
      error: (err) => {
        this.message.set(err?.error?.message ?? 'Invalid email or password. Please review the login instructions below.');
        this.loading.set(false);
      }
    });
  }
}
