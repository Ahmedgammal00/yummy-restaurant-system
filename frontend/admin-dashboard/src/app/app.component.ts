import { AfterViewInit, Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { FooterComponent } from './shared/components/footer/footer.component';
import { AdminNavbarComponent } from './shared/components/admin-navbar/admin-navbar.component';

declare const AOS: any;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, AdminNavbarComponent, FooterComponent],
  template: `
    <app-admin-navbar />
    <router-outlet />
    <app-footer />
  `
})
export class AppComponent implements AfterViewInit {
  private readonly router = inject(Router);

  ngAfterViewInit(): void {
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      setTimeout(() => this.initAos(), 50);
    });
    setTimeout(() => this.initAos(), 100);
  }

  private initAos(): void {
    try {
      if (typeof AOS !== 'undefined') {
        AOS.init({ duration: 800, easing: 'ease-in-out', once: true, mirror: false });
      }
    } catch {
      // AOS is visual enhancement only.
    }
  }
}
