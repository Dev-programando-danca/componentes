import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required]]
  });

  submit(): void {
    this.error.set('');
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.auth.login(this.form.getRawValue())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => { void this.router.navigateByUrl(this.auth.initialRoute()); },
        error: (error: unknown) => {
          if (error instanceof HttpErrorResponse) {
            this.error.set(error.status === 401 ? 'E-mail ou senha inválidos.' : error.status === 403
              ? 'Seu perfil não possui acesso à plataforma.' : error.status === 0
              ? 'Não foi possível conectar ao backend. Verifique se o Spring Boot está ativo na porta 8080.'
              : 'Não foi possível autenticar. Tente novamente.');
          } else {
            this.error.set('A resposta do servidor não corresponde ao contrato de autenticação esperado.');
          }
        }
      });
  }
}
