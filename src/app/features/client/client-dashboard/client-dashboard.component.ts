import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Client } from '../../../core/models/client.models';
import { DocumentItem } from '../../../core/models/document.models';
import { MessageItem } from '../../../core/models/message.models';
import { Workflow } from '../../../core/models/workflow.models';
import { LoginResponse } from '../../../core/models/auth.models';
import { AddDocumentRequest } from '../../../core/models/add-document.models';
import { ClientService } from '../../../core/services/client.service';
import { DocumentService } from '../../../core/services/document.service';
import { MessageService } from '../../../core/services/message.service';
import { WorkflowService } from '../../../core/services/workflow.service';

@Component({
  selector: 'app-client-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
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

  newDocumentFileName = '';
  newDocumentType = '';
  documentSubmitting = false;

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
        this.loadClientData(matchedClient.id);
      },
      error: (err) => {
        console.error('Failed to load client record:', err);
        this.errorMessage = 'Failed to load client record.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  private loadClientData(clientId: number): void {
    this.loadWorkflow(clientId);
    this.loadDocuments(clientId);
    this.loadMessages(clientId);
  }

  private loadWorkflow(clientId: number): void {
    this.workflowService.getWorkflowByClientId(clientId).subscribe({
      next: (workflow) => {
        console.log('workflow response:', workflow);
        this.workflow = workflow;
        this.checkIfFinishedLoading();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load workflow:', err);
        this.errorMessage = 'Failed to load workflow.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  private loadDocuments(clientId: number): void {
    this.documentService.getDocumentsByClientId(clientId).subscribe({
      next: (documents) => {
        console.log('documents response:', documents);
        this.documents = documents;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load documents:', err);
        this.errorMessage = 'Failed to load documents.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  private loadMessages(clientId: number): void {
    this.messageService.getMessagesByClientId(clientId).subscribe({
      next: (messages) => {
        console.log('messages response:', messages);
        this.messages = messages;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load messages:', err);
        this.errorMessage = 'Failed to load messages.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  private checkIfFinishedLoading(): void {
    if (this.client && this.workflow) {
      this.loading = false;
      this.cdr.detectChanges();
    }
  }

  onSubmitDocument(): void {
    if (!this.client || !this.newDocumentFileName.trim() || !this.newDocumentType.trim()) {
      return;
    }

    const request: AddDocumentRequest = {
      clientId: this.client.id,
      fileName: this.newDocumentFileName.trim(),
      documentType: this.newDocumentType.trim(),
      status: 'Pending Review',
    };

    this.documentSubmitting = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.documentService.addDocument(request).subscribe({
      next: () => {
        this.newDocumentFileName = '';
        this.newDocumentType = '';
        this.loadDocuments(this.client!.id);
        this.documentSubmitting = false;

        setTimeout(() => {
          this.cdr.detectChanges();
        });
      },
      error: (err) => {
        console.error('Failed to submit document:', err);
        this.errorMessage = 'Failed to submit document.';
        this.documentSubmitting = false;

        setTimeout(() => {
          this.cdr.detectChanges();
        });
      },
    });
  }
}