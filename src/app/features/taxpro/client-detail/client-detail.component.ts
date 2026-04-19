import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Client } from '../../../core/models/client.models';
import { DocumentItem } from '../../../core/models/document.models';
import { MessageItem } from '../../../core/models/message.models';
import { Workflow } from '../../../core/models/workflow.models';
import { SendMessageRequest } from '../../../core/models/send-message.models';
import { UpdateWorkflowRequest } from '../../../core/models/update-workflow.models';
import { AddDocumentRequest } from '../../../core/models/add-document.models';
import { ClientService } from '../../../core/services/client.service';
import { DocumentService } from '../../../core/services/document.service';
import { MessageService } from '../../../core/services/message.service';
import { WorkflowService } from '../../../core/services/workflow.service';

@Component({
  selector: 'app-client-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './client-detail.component.html',
  styleUrl: './client-detail.component.css',
})
export class ClientDetailComponent implements OnInit {
  clientId: number | null = null;
  client: Client | null = null;
  workflow: Workflow | null = null;
  documents: DocumentItem[] = [];
  messages: MessageItem[] = [];
  errorMessage = '';
  loading = true;

  newMessageContent = '';
  messageSubmitting = false;

  workflowStatus = '';
  workflowW2Received = false;
  workflowIdVerified = false;
  workflowReturnReviewed = false;
  workflowReadyToFile = false;
  workflowSubmitting = false;

  newDocumentFileName = '';
  newDocumentType = '';
  newDocumentStatus = 'Received';
  documentSubmitting = false;

  constructor(
    private route: ActivatedRoute,
    private clientService: ClientService,
    private documentService: DocumentService,
    private messageService: MessageService,
    private workflowService: WorkflowService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    console.log('Client detail route param:', idParam);

    if (!idParam) {
      this.errorMessage = 'Client ID not found in route.';
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    this.clientId = Number(idParam);

    if (isNaN(this.clientId)) {
      this.errorMessage = 'Invalid client ID.';
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    this.loadClientData(this.clientId);
  }

  private loadClientData(clientId: number): void {
    this.clientService.getClientById(clientId).subscribe({
      next: (client) => {
        console.log('Client detail client response:', client);
        this.client = client;
        this.checkIfFinishedLoading();
      },
      error: (err) => {
        console.error('Failed to load client:', err);
        this.errorMessage = 'Failed to load client.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });

    this.loadWorkflow(clientId);
    this.loadDocuments(clientId);
    this.loadMessages(clientId);
  }

  private loadWorkflow(clientId: number): void {
    this.workflowService.getWorkflowByClientId(clientId).subscribe({
      next: (workflow) => {
        console.log('Client detail workflow response:', workflow);
        this.workflow = workflow;

        this.workflowStatus = workflow.status;
        this.workflowW2Received = workflow.w2Received;
        this.workflowIdVerified = workflow.idVerified;
        this.workflowReturnReviewed = workflow.returnReviewed;
        this.workflowReadyToFile = workflow.readyToFile;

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
        console.log('Client detail documents response:', documents);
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
        console.log('Client detail messages response:', messages);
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

  onSendMessage(): void {
    if (!this.clientId || !this.newMessageContent.trim()) {
      return;
    }

    const messageToSend = this.newMessageContent.trim();
    this.messageSubmitting = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    const request: SendMessageRequest = {
      clientId: this.clientId,
      senderUserId: 3,
      senderRole: 'TaxPro',
      content: messageToSend,
    };

    this.messageService.sendMessage(request).subscribe({
      next: () => {
        this.newMessageContent = '';
        this.loadMessages(this.clientId!);
        this.messageSubmitting = false;

        setTimeout(() => {
          this.cdr.detectChanges();
        });
      },
      error: (err) => {
        console.error('Failed to send message:', err);
        this.errorMessage = 'Failed to send message.';
        this.messageSubmitting = false;

        setTimeout(() => {
          this.cdr.detectChanges();
        });
      },
    });
  }

  onUpdateWorkflow(): void {
    if (!this.clientId || !this.workflowStatus.trim()) {
      return;
    }

    const request: UpdateWorkflowRequest = {
      status: this.workflowStatus.trim(),
      w2Received: this.workflowW2Received,
      idVerified: this.workflowIdVerified,
      returnReviewed: this.workflowReturnReviewed,
      readyToFile: this.workflowReadyToFile,
    };

    this.workflowSubmitting = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.workflowService.updateWorkflowByClientId(this.clientId, request).subscribe({
      next: () => {
        this.loadWorkflow(this.clientId!);
        this.workflowSubmitting = false;

        setTimeout(() => {
          this.cdr.detectChanges();
        });
      },
      error: (err) => {
        console.error('Failed to update workflow:', err);
        this.errorMessage = 'Failed to update workflow.';
        this.workflowSubmitting = false;

        setTimeout(() => {
          this.cdr.detectChanges();
        });
      },
    });
  }

  onAddDocument(): void {
    if (!this.clientId || !this.newDocumentFileName.trim() || !this.newDocumentType.trim()) {
      return;
    }

    const request: AddDocumentRequest = {
      clientId: this.clientId,
      fileName: this.newDocumentFileName.trim(),
      documentType: this.newDocumentType.trim(),
      status: this.newDocumentStatus.trim(),
    };

    this.documentSubmitting = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.documentService.addDocument(request).subscribe({
      next: () => {
        this.newDocumentFileName = '';
        this.newDocumentType = '';
        this.newDocumentStatus = 'Received';

        this.loadDocuments(this.clientId!);
        this.documentSubmitting = false;

        setTimeout(() => {
          this.cdr.detectChanges();
        });
      },
      error: (err) => {
        console.error('Failed to add document:', err);
        this.errorMessage = 'Failed to add document.';
        this.documentSubmitting = false;

        setTimeout(() => {
          this.cdr.detectChanges();
        });
      },
    });
  }
}