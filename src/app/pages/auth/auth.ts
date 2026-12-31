import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth.html',
  styleUrl: './auth.css'
})
export class AuthComponent {
  isLoginMode = true;
  email = '';
  password = '';
  errorMessage = '';
  loading = false;

  constructor(public authService: AuthService, private router: Router) {}

  toggleMode() {
    this.isLoginMode = !this.isLoginMode;
    this.errorMessage = '';
  }

  async onSubmit() {
    this.errorMessage = '';
    this.loading = true;
    try {
      if (this.isLoginMode) {
        await this.authService.login(this.email, this.password);
      } else {
        await this.authService.register(this.email, this.password);
      }
      this.redirectAfterLogin();
    } catch (err: any) {
      this.errorMessage = err.message || 'Authentication failed. Please try again.';
    } finally {
      this.loading = false;
    }
  }

  async onGoogleLogin() {
    this.errorMessage = '';
    try {
      await this.authService.loginWithGoogle();
      this.redirectAfterLogin();
    } catch (err: any) {
      this.errorMessage = err.message || 'Google sign-in failed.';
    }
  }

  async onLogout() {
    await this.authService.logout();
  }

  private redirectAfterLogin() {
    if (this.authService.isAdmin()) {
      this.router.navigate(['/admin']);
    } else {
      this.router.navigate(['/']);
    }
  }
}