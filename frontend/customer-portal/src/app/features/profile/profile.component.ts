import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <section class="py-5 bg-body-gray">
      <div class="container">
        <div class="section-header">
          <h2>Profile</h2>
          <p>Your <span class="text-danger">account</span></p>
        </div>
        <div class="row g-4">
          <div class="col-lg-5">
            <div class="shadow bg-white p-4 h-100">
              @if (auth.currentUser(); as user) {
                <h4>{{ user.name }}</h4>
                <div class="text-muted mb-3">{{ user.email }}</div>
                <div class="d-flex justify-content-between border-top py-3">
                  <span>Role</span>
                  <strong>{{ user.role }}</strong>
                </div>
                <div class="d-flex justify-content-between border-top py-3">
                  <span>User ID</span>
                  <strong>{{ user.userId }}</strong>
                </div>
              }
            </div>
          </div>
          <div class="col-lg-7">
            <form class="shadow bg-white p-4" [formGroup]="form" (ngSubmit)="changePassword()">
              <h4 class="mb-3">Change password</h4>
              <label class="form-label">Old password</label>
              <input type="password" class="form-control rounded-0 mb-3" formControlName="oldPassword">
              <label class="form-label">New password</label>
              <input type="password" class="form-control rounded-0 mb-2" formControlName="newPassword">
              <div class="small text-muted mb-3">At least 8 characters.</div>
              @if (message()) {
                <div class="alert" [class.alert-success]="ok()" [class.alert-danger]="!ok()">{{ message() }}</div>
              }
              <button class="btn btn-danger rounded-pill px-4" [disabled]="form.invalid || loading()" type="submit">
                @if (loading()) { Saving... } @else { Change Password }
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  `
})
export class ProfileComponent {
  readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(false);
  readonly message = signal('');
  readonly ok = signal(false);
  readonly form = this.fb.group({
    oldPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]]
  });

  changePassword(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.auth.changePassword(this.form.value.oldPassword!, this.form.value.newPassword!).subscribe({
      next: () => {
        this.ok.set(true);
        this.message.set('Password changed successfully.');
        this.form.reset();
        this.loading.set(false);
      },
      error: (err) => {
        this.ok.set(false);
        this.message.set(err?.error?.message ?? 'Could not change password.');
        this.loading.set(false);
      }
    });
  }
}
