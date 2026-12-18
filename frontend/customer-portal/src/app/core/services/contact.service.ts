import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ContactMessageRequest, ContactMessageResponse } from '../models/api.models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly api = inject(ApiService);

  sendMessage(request: ContactMessageRequest): Observable<ContactMessageResponse> {
    return this.api.post<ContactMessageResponse>('/contact/messages', request);
  }
}
