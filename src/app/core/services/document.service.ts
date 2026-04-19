import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DocumentItem } from '../models/document.models';
import { AddDocumentRequest } from '../models/add-document.models';

@Injectable({
  providedIn: 'root',
})
export class DocumentService {
  private http = inject(HttpClient);
  private apiUrl = '/api/documents';

  getDocumentsByClientId(clientId: number): Observable<DocumentItem[]> {
    return this.http.get<DocumentItem[]>(`${this.apiUrl}/client/${clientId}`);
  }

  addDocument(request: AddDocumentRequest): Observable<DocumentItem> {
    return this.http.post<DocumentItem>(this.apiUrl, request);
  }
}