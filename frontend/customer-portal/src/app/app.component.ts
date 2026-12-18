import { AfterViewInit, Component, inject } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { FooterComponent } from './shared/components/footer/footer.component';

declare const AOS: any;
declare const Swiper: any;
declare const GLightbox: any;
declare const PureCounter: any;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent],
  template: `
    <app-navbar />
    <router-outlet />
    <app-footer />
    <span id="gotop" class="opacity-0" (click)="toTop()"></span>
  `,
})
export class AppComponent implements AfterViewInit {
  private readonly router = inject(Router);

  ngAfterViewInit(): void {
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      setTimeout(() => this.initVendors(), 50);
    });
    setTimeout(() => this.initVendors(), 100);
    window.addEventListener('scroll', () => this.toggleScrollStyles());
  }

  toTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private initVendors(): void {
    try {
      if (typeof AOS !== 'undefined') {
        AOS.init({ duration: 800, easing: 'ease-in-out', once: true, mirror: false });
      }
      if (typeof PureCounter !== 'undefined') {
        new PureCounter();
      }
      if (typeof Swiper !== 'undefined') {
        new Swiper('.swiper-testimonials', {
          spaceBetween: 30,
          speed: 600,
          loop: true,
          centeredSlides: true,
          slidesPerView: 'auto',
          autoplay: { delay: 2500, disableOnInteraction: false, pauseOnMouseEnter: true },
          pagination: { el: '.swiper-pagination', clickable: true }
        });
        new Swiper('.swiper-events', {
          speed: 600,
          loop: true,
          autoplay: { delay: 5000, disableOnInteraction: false },
          slidesPerView: 'auto',
          pagination: { el: '.swiper-pagination', type: 'bullets', clickable: true },
          breakpoints: {
            320: { slidesPerView: 1, spaceBetween: 40 },
            1200: { slidesPerView: 3, spaceBetween: 1 }
          }
        });
        new Swiper('.swiper-gallery', {
          speed: 400,
          loop: true,
          centeredSlides: true,
          autoplay: { delay: 4000, disableOnInteraction: false },
          slidesPerView: 'auto',
          pagination: { el: '.swiper-pagination', type: 'bullets', clickable: true },
          breakpoints: {
            320: { slidesPerView: 1, spaceBetween: 20 },
            640: { slidesPerView: 3, spaceBetween: 20 },
            992: { slidesPerView: 5, spaceBetween: 20 }
          }
        });
      }
      if (typeof GLightbox !== 'undefined') {
        GLightbox({ selector: '.glightbox' });
      }
    } catch {
      // Vendor scripts are progressive enhancement.
    }
  }

  private toggleScrollStyles(): void {
    const toTop = document.getElementById('gotop');
    const nav = document.querySelector('nav');
    nav?.classList.toggle('shadow', window.scrollY > 80);
    toTop?.classList.toggle('opacity-100', window.scrollY > 450);
    toTop?.classList.toggle('opacity-0', window.scrollY <= 450);
  }
}
