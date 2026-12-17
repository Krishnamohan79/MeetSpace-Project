import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const allowedRoles = route.data['roles'] as string[] | undefined;

  if (!allowedRoles?.length) {
    return true;
  }

  if (allowedRoles.some((role) => authService.hasRole(role))) {
    return true;
  }

  const redirectPath = authService.getRedirectPath();
  return redirectPath
    ? router.createUrlTree([redirectPath])
    : router.createUrlTree(['/']);
};
