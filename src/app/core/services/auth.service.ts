import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import {
  AuthSession, HOME_BY_ROLE, isUserRole, LoginRequest, LoginResponse, UserRole
} from '../models/auth.model';

const SESSION_KEY = 'sinergia.auth.session';

function readStoredSession(): AuthSession | null {
  try {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (!stored) return null;
    const session: AuthSession = JSON.parse(stored) as AuthSession;
    return session.accessToken && isUserRole(session.usuarioTipo) ? session : null;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly sessionState = signal<AuthSession | null>(readStoredSession());
  readonly session = this.sessionState.asReadonly();
  readonly isAuthenticated = computed(() => !!this.sessionState()?.accessToken);

  constructor(private readonly http: HttpClient, private readonly router: Router) {}

  login(data: LoginRequest): Observable<AuthSession> {
    return this.http.post<LoginResponse>(`${environment.apiBaseUrl}/auth/login`, data).pipe(
      map((response) => {
        const role = response.usuarioTipo?.trim().toUpperCase();
        if (!role || !isUserRole(role) || !response.accessToken) {
          throw new Error('Resposta de autenticação inválida ou perfil não reconhecido.');
        }
        return {
          accessToken: response.accessToken,
          tokenType: response.tokenType,
          usuarioTipo: role,
          usuarioId: response.usuarioId,
          clienteId: response.clienteId
        };
      }),
      tap((session) => {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
        this.sessionState.set(session);
      })
    );
  }

  token(): string | null { return this.sessionState()?.accessToken ?? null; }
  role(): UserRole | null { return this.sessionState()?.usuarioTipo ?? null; }
  initialRoute(): string { return this.role() ? HOME_BY_ROLE[this.role()!] : '/login'; }

  clearSession(): void {
    sessionStorage.removeItem(SESSION_KEY);
    this.sessionState.set(null);
  }

  logout(): void {
    this.clearSession();
    void this.router.navigateByUrl('/login');
  }
}
