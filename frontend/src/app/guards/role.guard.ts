import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const role = (auth.currentUser()?.role || 'guest').toLowerCase();

    if (allowedRoles.includes(role)) {
      return true;
    }

    if (role === 'admin') return router.createUrlTree(['/admin']);
    if (role === 'ops') return router.createUrlTree(['/ops']);
    if (role === 'delivery') return router.createUrlTree(['/delivery']);
    if (role === 'client') return router.createUrlTree(['/menu']);
    return router.createUrlTree(['/auth']);
  };
};
