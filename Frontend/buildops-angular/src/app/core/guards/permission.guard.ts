import { inject } from '@angular/core';

import {
  CanActivateFn,
  Router
} from '@angular/router';

import { AuthService } from
  '../services/auth.service';

export const permissionGuard: CanActivateFn =
  (route, state) => {

    const authService = inject(AuthService);

    const router = inject(Router);

    if (!authService.isAuthenticated()) {

      return router.createUrlTree(['/login'], {

        queryParams: {

          returnUrl: state.url

        }

      });

    }

    const permission =
      route.data['permission'] as string | undefined;

    if (
      permission &&
      authService.hasPermission(permission)
    ) {

      return true;

    }

    return router.createUrlTree(
      ['/access-denied']
    );

  };