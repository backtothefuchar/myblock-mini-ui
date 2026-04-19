import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LoginRequest, LoginResponse } from '../../../core/models/auth.models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  email = 'client1@demo.com';
  role = 'Client';
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    this.errorMessage = '';

    const request: LoginRequest = {
      email: this.email,
      role: this.role,
    };

    this.authService.login(request).subscribe({
      next: (response: LoginResponse) => {
        localStorage.setItem('currentUser', JSON.stringify(response));

        if (response.role === 'Client') {
          this.router.navigate(['/client-dashboard']);
        } else if (response.role === 'TaxPro') {
          this.router.navigate(['/taxpro-dashboard']);
        }
      },
      error: () => {
        this.errorMessage = 'Login failed. Please check the email and role.';
      },
    });
  }
}