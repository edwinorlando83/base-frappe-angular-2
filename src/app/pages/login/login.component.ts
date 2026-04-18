import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { AuthService } from '../../core/auth.service';
import { FrappeApiService } from '../../core/frappe.service';
import { AlertService } from '../../core/alert.service';
import { AppApiCustom } from '../../config/app.api_custom';
import { LoginRequest, LoginResponse, ApiResponse } from '../../interfaces';
import { LoadingService } from '../../core/loading.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  imports: [CommonModule, ReactiveFormsModule],
  standalone: true,
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  error = '';
  loading = false;
  hidePassword = true;

  constructor(
    private fb: FormBuilder,
    private api: FrappeApiService,
    private auth: AuthService,
    private router: Router,
    private alert: AlertService,
    private loadingService: LoadingService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    
    // Si ya está logueado, redirigir al dashboard
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }
  }

  private initializeForm(): void {
    this.loginForm = this.fb.group({
      username: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(50),
        Validators.pattern(/^[a-zA-Z0-9@._-]+$/)
      ]],
      password: ['', [
        Validators.required,
        Validators.minLength(4),
        Validators.maxLength(100)
      ]]
    });
  }

  get username() { return this.loginForm.get('username'); }
  get password() { return this.loginForm.get('password'); }

  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.markFormGroupTouched(this.loginForm);
      return;
    }

    this.error = '';
    this.loading = true;
    this.loadingService.show();

    const credentials: LoginRequest = {
      usr: this.loginForm.value.username!,
      pwd: this.loginForm.value.password!
    };

    this.auth.login(credentials).subscribe({
      next: (response: ApiResponse<LoginResponse> | null) => {
       console.log(response);
        if (response) {
      
          this.router.navigate(['/dashboard']);
        }
      },
      error: (error: any) => {
        console.error('Error en login:', error);
      },
      complete: () => {
        this.loading = false;
        this.loadingService.hide();
      }
    });
  }

  

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  // Método para mostrar mensajes de error de validación
  getErrorMessage(fieldName: string): string {
    const field = this.loginForm.get(fieldName);
    
    if (field?.hasError('required')) {
      return `${fieldName === 'username' ? 'Usuario' : 'Contraseña'} es requerido`;
    }
    
    if (field?.hasError('minlength')) {
      const minLength = field.errors?.['minlength'].requiredLength;
      return `Mínimo ${minLength} caracteres`;
    }
    
    if (field?.hasError('maxlength')) {
      const maxLength = field.errors?.['maxlength'].requiredLength;
      return `Máximo ${maxLength} caracteres`;
    }
    
    if (field?.hasError('pattern')) {
      return 'Caracteres inválidos';
    }
    
    return '';
  }
}