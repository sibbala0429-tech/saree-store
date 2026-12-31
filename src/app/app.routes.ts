import { Routes } from '@angular/router';
import { StorefrontComponent } from './pages/storefront/storefront';
import { AuthComponent } from './pages/auth/auth';
import { AdminComponent } from './pages/admin/admin';

export const routes: Routes = [
  { path: '', component: StorefrontComponent },
  { path: 'login', component: AuthComponent },
  { path: 'admin', component: AdminComponent }
];