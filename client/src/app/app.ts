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

interface StudentTask {
  taskId: number;
  title: string;
  groupId: number;
  groupName: string;
  examTermId: number;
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
  availableTasks = signal<StudentTask[]>([]);
  taskLoadFailed = signal(false);
  downloadingTaskId = signal<number | null>(null);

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
    this.availableTasks.set([]);
    this.taskLoadFailed.set(false);
    this.isBusy.set(true);

    const request = {
      ...this.registrationForm,
      examTermId: Number(this.registrationForm.examTermId),
      groupId: Number(this.registrationForm.groupId),
    };

    this.http
      .post<RegistrationVerification>(
        '/api/student/registrations/verify',
        request,
      )
      .subscribe({
        next: (response) => {
          this.verification.set(response);
          if (!response.registered) {
            this.isBusy.set(false);
            return;
          }

          this.http.get<StudentTask[]>('/api/student/tasks').subscribe({
            next: (tasks) => {
              this.availableTasks.set(
                tasks.filter(
                  (task) =>
                    task.groupId === request.groupId &&
                    task.examTermId === request.examTermId,
                ),
              );
              this.isBusy.set(false);
            },
            error: (error: HttpErrorResponse) => {
              this.isBusy.set(false);
              this.taskLoadFailed.set(true);
              this.errorMessage.set(
                this.getErrorMessage(error, 'Prijava je potvrđena, ali zadaci nisu mogli da se učitaju.'),
              );
            },
          });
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

  downloadTask(task: StudentTask): void {
    this.errorMessage.set('');
    this.downloadingTaskId.set(task.taskId);

    this.http
      .get(`/api/student/tasks/${task.taskId}/download`, { responseType: 'blob' })
      .subscribe({
        next: (archive) => {
          const downloadUrl = URL.createObjectURL(archive);
          const link = document.createElement('a');
          link.href = downloadUrl;
          link.download = `task-${task.taskId}.zip`;
          link.click();
          setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
          this.downloadingTaskId.set(null);
        },
        error: (error: HttpErrorResponse) => {
          this.downloadingTaskId.set(null);
          this.errorMessage.set(
            this.getErrorMessage(
              error,
              'Zadatak nije mogao da se preuzme. Proverite da li je termin polaganja počeo i da li još traje.',
            ),
          );
        },
      });
  }

  logout(): void {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    this.isLoggedIn.set(false);
    this.verification.set(null);
    this.availableTasks.set([]);
    this.taskLoadFailed.set(false);
    this.downloadingTaskId.set(null);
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
