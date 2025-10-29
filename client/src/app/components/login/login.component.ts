import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  template: `
    <div class="login-container">
      <div class="login-card">
        <div class="card">
          <div class="card-header text-center">
            <h3><i class="fas fa-truck"></i> Smart Delivery Optimizer</h3>
            <p class="mb-0">Sign in to your account</p>
          </div>
          <div class="card-body">
            <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
              <div class="mb-3">
                <label for="email" class="form-label">Email Address</label>
                <input
                  type="email"
                  class="form-control"
                  id="email"
                  formControlName="email"
                  placeholder="Enter your email"
                  [class.is-invalid]="loginForm.get('email')?.invalid && loginForm.get('email')?.touched"
                >
                <div class="invalid-feedback" *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched">
                  Please enter a valid email address
                </div>
              </div>

              <div class="mb-3">
                <label for="password" class="form-label">Password</label>
                <input
                  type="password"
                  class="form-control"
                  id="password"
                  formControlName="password"
                  placeholder="Enter your password"
                  [class.is-invalid]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched"
                >
                <div class="invalid-feedback" *ngIf="loginForm.get('password')?.invalid && loginForm.get('password')?.touched">
                  Password is required
                </div>
              </div>

              <div class="d-grid">
                <button
                  type="submit"
                  class="btn btn-primary"
                  [disabled]="loginForm.invalid || isLoading"
                >
                  <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                  {{ isLoading ? 'Signing in...' : 'Sign In' }}
                </button>
              </div>

              <div class="text-center mt-3">
                <p class="mb-0">Don't have an account? 
                  <a href="#" (click)="toggleMode()" class="text-decoration-none">Sign up here</a>
                </p>
              </div>
            </form>

            <!-- Registration Form -->
            <form *ngIf="isRegisterMode" [formGroup]="registerForm" (ngSubmit)="onRegister()">
              <div class="mb-3">
                <label for="regName" class="form-label">Full Name</label>
                <input
                  type="text"
                  class="form-control"
                  id="regName"
                  formControlName="name"
                  placeholder="Enter your full name"
                  [class.is-invalid]="registerForm.get('name')?.invalid && registerForm.get('name')?.touched"
                >
                <div class="invalid-feedback" *ngIf="registerForm.get('name')?.invalid && registerForm.get('name')?.touched">
                  Name is required
                </div>
              </div>

              <div class="mb-3">
                <label for="regEmail" class="form-label">Email Address</label>
                <input
                  type="email"
                  class="form-control"
                  id="regEmail"
                  formControlName="email"
                  placeholder="Enter your email"
                  [class.is-invalid]="registerForm.get('email')?.invalid && registerForm.get('email')?.touched"
                >
                <div class="invalid-feedback" *ngIf="registerForm.get('email')?.invalid && registerForm.get('email')?.touched">
                  Please enter a valid email address
                </div>
              </div>

              <div class="mb-3">
                <label for="regPhone" class="form-label">Phone Number</label>
                <input
                  type="tel"
                  class="form-control"
                  id="regPhone"
                  formControlName="phone"
                  placeholder="Enter your phone number"
                  [class.is-invalid]="registerForm.get('phone')?.invalid && registerForm.get('phone')?.touched"
                >
                <div class="invalid-feedback" *ngIf="registerForm.get('phone')?.invalid && registerForm.get('phone')?.touched">
                  Phone number is required
                </div>
              </div>

              <div class="mb-3">
                <label for="regPassword" class="form-label">Password</label>
                <input
                  type="password"
                  class="form-control"
                  id="regPassword"
                  formControlName="password"
                  placeholder="Enter your password"
                  [class.is-invalid]="registerForm.get('password')?.invalid && registerForm.get('password')?.touched"
                >
                <div class="invalid-feedback" *ngIf="registerForm.get('password')?.invalid && registerForm.get('password')?.touched">
                  Password must be at least 6 characters
                </div>
              </div>

              <div class="mb-3">
                <label for="regRole" class="form-label">Role</label>
                <select class="form-control" id="regRole" formControlName="role">
                  <option value="dispatcher">Dispatcher</option>
                  <option value="driver">Driver</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div class="d-grid">
                <button
                  type="submit"
                  class="btn btn-success"
                  [disabled]="registerForm.invalid || isLoading"
                >
                  <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                  {{ isLoading ? 'Creating Account...' : 'Create Account' }}
                </button>
              </div>

              <div class="text-center mt-3">
                <p class="mb-0">Already have an account? 
                  <a href="#" (click)="toggleMode()" class="text-decoration-none">Sign in here</a>
                </p>
              </div>
            </form>

            <!-- Error Alert -->
            <div *ngIf="errorMessage" class="alert alert-danger mt-3" role="alert">
              <i class="fas fa-exclamation-triangle me-2"></i>
              {{ errorMessage }}
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .login-card {
      width: 100%;
      max-width: 400px;
    }

    .card {
      border: none;
      border-radius: 15px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }

    .card-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 15px 15px 0 0 !important;
      border: none;
      padding: 2rem;
    }

    .card-header h3 {
      margin-bottom: 0.5rem;
      font-weight: 700;
    }

    .card-body {
      padding: 2rem;
    }

    .form-control {
      border-radius: 8px;
      border: 1px solid #dee2e6;
      padding: 12px 16px;
      transition: all 0.3s ease;
    }

    .form-control:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
    }

    .btn {
      border-radius: 8px;
      padding: 12px;
      font-weight: 500;
      transition: all 0.3s ease;
    }

    .btn:hover {
      transform: translateY(-1px);
    }

    .text-decoration-none {
      color: #667eea;
      font-weight: 500;
    }

    .text-decoration-none:hover {
      color: #5a6fd8;
    }
  `]
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  registerForm: FormGroup;
  isRegisterMode = false;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.registerForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['dispatcher']
    });
  }

  ngOnInit() {
    // Check if user is already logged in
    this.authService.isAuthenticated$.subscribe(isAuth => {
      if (isAuth) {
        this.router.navigate(['/dashboard']);
      }
    });
  }

  toggleMode() {
    this.isRegisterMode = !this.isRegisterMode;
    this.errorMessage = '';
    this.loginForm.reset();
    this.registerForm.reset();
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      const { email, password } = this.loginForm.value;

      this.authService.login(email, password).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Login failed. Please try again.';
        }
      });
    }
  }

  onRegister() {
    if (this.registerForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      this.authService.register(this.registerForm.value).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Registration failed. Please try again.';
        }
      });
    }
  }
}

