import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole, HOME_BY_ROLE } from '../models/auth.model';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) return router.parseUrl('/login');
  const allowed = route.data['roles'] as UserRole[] | undefined;
  const role = auth.role();
  if (role && allowed?.includes(role)) return true;
  return router.parseUrl(role ? HOME_BY_ROLE[role] : '/login');
};
