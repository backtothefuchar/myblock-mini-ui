import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Client } from '../../../core/models/client.models';
import { ClientService } from '../../../core/services/client.service';

@Component({
  selector: 'app-taxpro-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './taxpro-dashboard.component.html',
  styleUrl: './taxpro-dashboard.component.css',
})
export class TaxProDashboardComponent implements OnInit {
  clients: Client[] = [];
  errorMessage = '';
  loading = true;

  constructor(
    private clientService: ClientService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('Tax Pro dashboard init started');

    this.clientService.getAllClients().subscribe({
      next: (data) => {
        console.log('Tax Pro clients response:', data);
        this.clients = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Tax Pro failed to load clients:', err);
        this.errorMessage = 'Failed to load clients.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }
}