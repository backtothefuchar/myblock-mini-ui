import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MessageItem } from '../models/message.models';
import { SendMessageRequest } from '../models/send-message.models';

@Injectable({
  providedIn: 'root',
})
export class MessageService {
  private http = inject(HttpClient);
  private apiUrl = '/api/messages';

  getMessagesByClientId(clientId: number): Observable<MessageItem[]> {
    return this.http.get<MessageItem[]>(`${this.apiUrl}/client/${clientId}`);
  }

  sendMessage(request: SendMessageRequest): Observable<MessageItem> {
    return this.http.post<MessageItem>(this.apiUrl, request);
  }
}