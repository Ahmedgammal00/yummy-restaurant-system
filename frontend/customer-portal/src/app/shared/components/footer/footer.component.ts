import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="bg-dark text-light py-4">
      <div class="container d-flex flex-wrap justify-content-between gap-3">
        <strong>Yummy · Restaurant &amp; kitchen</strong>
        <a class="text-light" href="https://github.com/Ahmedgammal00/yummy-restaurant-system">Project on GitHub</a>
      </div>
    </footer>
  `
})
export class FooterComponent {}
