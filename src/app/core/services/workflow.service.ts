import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Workflow } from '../models/workflow.models';
import { UpdateWorkflowRequest } from '../models/update-workflow.models';

@Injectable({
  providedIn: 'root',
})
export class WorkflowService {
  private http = inject(HttpClient);
  private apiUrl = '/api/workflow';

  getWorkflowByClientId(clientId: number): Observable<Workflow> {
    return this.http.get<Workflow>(`${this.apiUrl}/client/${clientId}`);
  }

  updateWorkflowByClientId(
    clientId: number,
    request: UpdateWorkflowRequest
  ): Observable<Workflow> {
    return this.http.put<Workflow>(`${this.apiUrl}/client/${clientId}`, request);
  }
}