import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Client } from '../../../core/models/client.models';
import { DocumentItem } from '../../../core/models/document.models';
import { MessageItem } from '../../../core/models/message.models';
import { Workflow } from '../../../core/models/workflow.models';
import { ClientService } from '../../../core/services/client.service';
import { DocumentService } from '../../../core/services/document.service';
import { MessageService } from '../../../core/services/message.service';
import { WorkflowService } from '../../../core/services/workflow.service';

@Component({
  selector: 'app-client-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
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

    this.workflowService.getWorkflowByClientId(clientId).subscribe({
      next: (workflow) => {
        console.log('Client detail workflow response:', workflow);
        this.workflow = workflow;
        this.checkIfFinishedLoading();
      },
      error: (err) => {
        console.error('Failed to load workflow:', err);
        this.errorMessage = 'Failed to load workflow.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });

    this.documentService.getDocumentsByClientId(clientId).subscribe({
      next: (documents) => {
        console.log('Client detail documents response:', documents);
        this.documents = documents;
        this.checkIfFinishedLoading();
      },
      error: (err) => {
        console.error('Failed to load documents:', err);
        this.errorMessage = 'Failed to load documents.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });

    this.messageService.getMessagesByClientId(clientId).subscribe({
      next: (messages) => {
        console.log('Client detail messages response:', messages);
        this.messages = messages;
        this.checkIfFinishedLoading();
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
}