import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { ClientDashboardComponent } from './features/client/client-dashboard/client-dashboard.component';
import { TaxProDashboardComponent } from './features/taxpro/taxpro-dashboard/taxpro-dashboard.component';
import { ClientDetailComponent } from './features/taxpro/client-detail/client-detail.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'client-dashboard', component: ClientDashboardComponent },
  { path: 'taxpro-dashboard', component: TaxProDashboardComponent },
  { path: 'taxpro/clients/:id', component: ClientDetailComponent },
];