import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-page bg-body-gray">
      <div class="container">
        <div class="auth-card shadow bg-white">
          <div class="section-header pb-3">
            <h2>Register</h2>
            <p>Create <span class="text-danger">account</span></p>
          </div>
          @if (message()) {
            <div class="alert alert-danger">{{ message() }}</div>
          }
          <form [formGroup]="form" (ngSubmit)="submit()">
            <label class="form-label">Name</label>
            <input class="form-control rounded-0 mb-3" formControlName="name">
            <label class="form-label">Email</label>
            <input class="form-control rounded-0 mb-3" type="email" formControlName="email">
            <label class="form-label">Phone</label>
            <input class="form-control rounded-0 mb-3" formControlName="phone">
            <label class="form-label">Password</label>
            <input class="form-control rounded-0 mb-2" type="password" formControlName="password">
            <div class="login-help small text-muted mb-3">
              <div class="fw-semibold text-dark mb-1">Password rules</div>
              <ul class="mb-0 ps-3">
                @for (rule of passwordRules; track rule) {
                  <li>{{ rule }}</li>
                }
              </ul>
            </div>
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <div class="text-danger small mb-3">Password does not match the required rules.</div>
            }
            <button class="btn btn-danger rounded-pill w-100 py-2" [disabled]="form.invalid || loading()" type="submit">
              @if (loading()) { Creating... } @else { Register }
            </button>
          </form>
          <div class="text-center mt-4">
            <span class="text-muted">Already have an account?</span>
            <a routerLink="/auth/login" class="text-danger text-decoration-none ms-1">Login</a>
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
      max-width: 520px;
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
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly message = signal('');
  readonly passwordRules = [
    'At least 8 characters.',
    'At least one uppercase letter.',
    'At least one lowercase letter.',
    'At least one number.',
    'At least one special character.'
  ];
  readonly passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    password: ['', [Validators.required, Validators.pattern(this.passwordPattern)]]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.message.set('');
    this.auth.register({
      name: this.form.value.name!,
      email: this.form.value.email!,
      phone: this.form.value.phone ?? '',
      password: this.form.value.password!
    }).subscribe({
      next: () => this.router.navigateByUrl('/'),
      error: (err) => {
        const fields = err?.error?.fieldErrors;
        this.message.set(fields ? Object.values(fields).join(' ') : err?.error?.message ?? 'Registration failed.');
        this.loading.set(false);
      }
    });
  }
}
