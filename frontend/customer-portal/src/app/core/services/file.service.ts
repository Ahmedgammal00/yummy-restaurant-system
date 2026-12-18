import { Injectable, inject } from '@angular/core';
import { Category } from '../models/api.models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class FileService {
  private readonly api = inject(ApiService);

  private readonly categoryFallbacks: Record<string, string> = {
    starters: '/assets/images/menu/menu-item-1.webp',
    breakfast: '/assets/images/menu/menu-item-3.webp',
    lunch: '/assets/images/menu/menu-item-4.webp',
    dinner: '/assets/images/menu/menu-item-5.webp'
  };

  imageUrl(value?: string | null, category?: string | Category | null): string {
    if (value?.startsWith('http') || value?.startsWith('/assets')) {
      return value;
    }
    if (value) {
      return this.api.fileUrl(value);
    }
    const name = typeof category === 'string' ? category : category?.name;
    return this.fallbackForCategory(name);
  }

  fallbackForCategory(categoryName?: string | null): string {
    const key = (categoryName ?? '').toLowerCase();
    return this.categoryFallbacks[key] ?? '/assets/images/menu/menu-item-2.webp';
  }
}
