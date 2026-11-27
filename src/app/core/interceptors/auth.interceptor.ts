import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token();
  const isBackendRequest = req.url.startsWith(`${environment.apiBaseUrl}/`);
  const isLogin = req.url === `${environment.apiBaseUrl}/auth/login`;
  const request = isBackendRequest && !isLogin && token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(request).pipe(catchError((error: unknown) => {
    // Em 401 de rotas protegidas, limpar credenciais inválidas.
    if (!isLogin && isBackendRequest && error instanceof HttpErrorResponse && error.status === 401) {
      auth.clearSession();
    }
    return throwError(() => error);
  }));
};
