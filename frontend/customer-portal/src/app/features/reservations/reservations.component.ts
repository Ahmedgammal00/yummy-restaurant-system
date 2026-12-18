import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Reservation, RestaurantTable } from '../../core/models/api.models';
import { ReservationService } from '../../core/services/reservation.service';

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="py-5 bg-body-gray">
      <div class="container">
        <div class="section-header">
          <h2>Reservations</h2>
          <p>Book <span class="text-danger">a table</span></p>
        </div>
        <div class="row g-4">
          <div class="col-lg-5">
            <form class="shadow bg-white p-4" [formGroup]="form" (ngSubmit)="create()">
              <h4 class="mb-3">New reservation</h4>
              <label class="form-label">Table</label>
              <select class="form-control rounded-0 mb-3" formControlName="tableId">
                <option value="">Select table</option>
                @for (table of tables(); track table.id) {
                  <option [value]="table.id">Table {{ table.tableNumber }}</option>
                }
              </select>
              @if (!tables().length) {
                <div class="alert alert-warning py-2">
                  No tables are available yet. Please try again after the restaurant tables are added.
                </div>
              }
              <label class="form-label">Date</label>
              <input type="date" class="form-control rounded-0 mb-3" formControlName="date">
              <label class="form-label">Time</label>
              <input type="time" class="form-control rounded-0 mb-3" formControlName="time">
              <label class="form-label">Guests</label>
              <input
                type="number"
                min="1"
                class="form-control rounded-0 mb-3"
                formControlName="guests"
              >
              @if (message()) {
                <div class="alert alert-info">{{ message() }}</div>
              }
              <button
                class="btn rounded-pill w-100"
                [class.btn-danger]="form.valid && tables().length"
                [class.btn-secondary]="form.invalid || !tables().length"
                [disabled]="form.invalid || !tables().length"
                type="submit"
              >Book</button>
            </form>
          </div>
          <div class="col-lg-7">
            @for (reservation of reservations(); track reservation.id) {
              <div class="shadow-sm bg-white p-4 mb-3 d-flex justify-content-between gap-3 align-items-center">
                <div>
                  <h5>Table {{ reservation.tableNumber }}</h5>
                  <div class="text-muted">{{ reservation.reservationTime | date:'medium' }} - {{ reservation.guests }} guests</div>
                </div>
                <div class="text-end">
                  <span class="badge rounded-pill {{ reservation.status === 'CANCELLED' ? 'text-bg-secondary' : 'text-bg-success' }}">{{ reservation.status }}</span>
                  @if (reservation.status !== 'CANCELLED') {
                    <button class="btn btn-outline-danger btn-sm rounded-pill d-block mt-2" type="button" (click)="cancel(reservation.id)">Cancel</button>
                  }
                </div>
              </div>
            } @empty {
              <div class="text-center text-muted py-5">No reservations yet.</div>
            }
          </div>
        </div>
      </div>
    </section>
  `
})
export class ReservationsComponent implements OnInit {
  private readonly service = inject(ReservationService);
  private readonly fb = inject(FormBuilder);

  readonly tables = signal<RestaurantTable[]>([]);
  readonly reservations = signal<Reservation[]>([]);
  readonly message = signal('');
  readonly form = this.fb.group({
    tableId: ['', Validators.required],
    date: ['', Validators.required],
    time: ['', Validators.required],
    guests: [2, [Validators.required, Validators.min(1)]]
  });

  ngOnInit(): void {
    this.refreshAvailableTables();
    this.form.get('date')?.valueChanges.subscribe(() => this.refreshAvailableTables());
    this.form.get('time')?.valueChanges.subscribe(() => this.refreshAvailableTables());
    this.load();
  }

  refreshAvailableTables(): void {
    const { date, time, tableId } = this.form.value;
    const reservationTime = date && time ? `${date}T${time}:00` : undefined;
    this.service.availableTables(reservationTime).subscribe({
      next: (tables) => {
        this.tables.set(tables);
        if (tableId && !tables.some((table) => String(table.id) === String(tableId))) {
          this.form.patchValue({ tableId: '' }, { emitEvent: false });
          if (reservationTime) {
            this.message.set('The selected table is already reserved for this time slot.');
          }
        }
      },
      error: (err) => this.message.set(err?.error?.message ?? 'Could not load tables.')
    });
  }

  load(): void {
    this.service.myReservations().subscribe({
      next: (page) => this.reservations.set(page.content),
      error: (err) => this.message.set(err?.error?.message ?? 'Could not load reservations.')
    });
  }

  create(): void {
    if (this.form.invalid || !this.tables().length) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.value;
    this.service.create(Number(value.tableId), `${value.date}T${value.time}:00`, Number(value.guests)).subscribe({
      next: () => {
        this.message.set('Reservation submitted.');
        this.form.reset({ tableId: '', date: '', time: '', guests: 2 });
        this.refreshAvailableTables();
        this.load();
      },
      error: (err) => this.message.set(err?.error?.message ?? 'Could not create reservation.')
    });
  }

  cancel(id: number): void {
    this.service.cancel(id).subscribe(() => this.load());
  }
}
