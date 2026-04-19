import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';

import { Client } from '../../../core/models/client.models';
import { DocumentItem } from '../../../core/models/document.models';
import { MessageItem } from '../../../core/models/message.models';
import { Workflow } from '../../../core/models/workflow.models';
import { LoginResponse } from '../../../core/models/auth.models';

import { ClientService } from '../../../core/services/client.service';
import { DocumentService } from '../../../core/services/document.service';
import { MessageService } from '../../../core/services/message.service';
import { WorkflowService } from '../../../core/services/workflow.service';

@Component({
  selector: 'app-client-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './client-dashboard.component.html',
  styleUrl: './client-dashboard.component.css',
})
export class ClientDashboardComponent implements OnInit {
  currentUser: LoginResponse | null = null;
  client: Client | null = null;
  workflow: Workflow | null = null;
  documents: DocumentItem[] = [];
  messages: MessageItem[] = [];
  errorMessage = '';
  loading = true;

  constructor(
    private clientService: ClientService,
    private documentService: DocumentService,
    private messageService: MessageService,
    private workflowService: WorkflowService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const storedUser = localStorage.getItem('currentUser');
    console.log('storedUser:', storedUser);

    if (!storedUser) {
      this.errorMessage = 'No logged-in user found.';
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    this.currentUser = JSON.parse(storedUser) as LoginResponse;
    console.log('currentUser:', this.currentUser);

    this.clientService.getAllClients().subscribe({
      next: (clients) => {
        console.log('clients response:', clients);

        const matchedClient = clients.find(
          (c) => c.userId === this.currentUser?.userId
        );

        console.log('matchedClient:', matchedClient);

        if (!matchedClient) {
          this.errorMessage = 'Client record not found.';
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }

        this.client = matchedClient;

        forkJoin({
          workflow: this.workflowService.getWorkflowByClientId(matchedClient.id),
          documents: this.documentService.getDocumentsByClientId(matchedClient.id),
          messages: this.messageService.getMessagesByClientId(matchedClient.id),
        }).subscribe({
          next: ({ workflow, documents, messages }) => {
            console.log('workflow response:', workflow);
            console.log('documents response:', documents);
            console.log('messages response:', messages);

            this.workflow = workflow;
            this.documents = documents;
            this.messages = messages;
            this.loading = false;

            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Failed to load dashboard data:', err);
            this.errorMessage = 'Failed to load dashboard data.';
            this.loading = false;
            this.cdr.detectChanges();
          },
        });
      },
      error: (err) => {
        console.error('Failed to load client record:', err);
        this.errorMessage = 'Failed to load client record.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }
}