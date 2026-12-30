import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AUTH_TOKEN_KEY } from './core/auth.interceptor';

interface LoginResponse {
  token: string;
  role: string;
}

interface RegistrationVerification {
  registered: boolean;
  message: string;
}

@Component({
  imports: [FormsModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  isLoggedIn = signal(Boolean(sessionStorage.getItem(AUTH_TOKEN_KEY)));
  isBusy = signal(false);
  errorMessage = signal('');
  verification = signal<RegistrationVerification | null>(null);

  loginForm = { username: '', password: '' };
  registrationForm = {
    firstName: '',
    lastName: '',
    indexNumber: '',
    examTermId: 0,
    groupId: 0,
  };

  constructor(private readonly http: HttpClient) {}

  login(): void {
    this.errorMessage.set('');
    this.isBusy.set(true);

    this.http.post<LoginResponse>('/api/auth/login', this.loginForm).subscribe({
      next: (response) => {
        this.isBusy.set(false);
        if (response.role !== 'STUDENT') {
          sessionStorage.removeItem(AUTH_TOKEN_KEY);
          this.isLoggedIn.set(false);
          this.errorMessage.set('Ovaj ekran je namenjen studentima.');
          return;
        }

        sessionStorage.setItem(AUTH_TOKEN_KEY, response.token);
        this.loginForm.password = '';
        this.isLoggedIn.set(true);
      },
      error: (error: HttpErrorResponse) => {
        this.isBusy.set(false);
        this.errorMessage.set(this.getErrorMessage(
          error,
          'Prijava nije uspela. Proverite korisničko ime i lozinku.',
        ));
      },
    });
  }

  verifyRegistration(): void {
    this.errorMessage.set('');
    this.verification.set(null);
    this.isBusy.set(true);

    this.http
      .post<RegistrationVerification>(
        '/api/student/registrations/verify',
        this.registrationForm,
      )
      .subscribe({
        next: (response) => {
          this.verification.set(response);
          this.isBusy.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.isBusy.set(false);
          this.errorMessage.set(this.getErrorMessage(
            error,
            'Provera nije uspela. Pokušajte ponovo.',
          ));
        },
      });
  }

  logout(): void {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    this.isLoggedIn.set(false);
    this.verification.set(null);
    this.errorMessage.set('');
    this.loginForm = { username: '', password: '' };
    this.registrationForm = {
      firstName: '',
      lastName: '',
      indexNumber: '',
      examTermId: 0,
      groupId: 0,
    };
  }

  private getErrorMessage(error: HttpErrorResponse, fallback: string): string {
    if (error.status === 0) {
      return 'Nije moguće povezati se sa serverom. Proverite da li je backend pokrenut.';
    }
    if (typeof error.error?.detail === 'string') {
      return error.error.detail;
    }
    if (typeof error.error?.message === 'string') {
      return error.error.message;
    }
    return fallback;
  }
}
