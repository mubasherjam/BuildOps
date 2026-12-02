
import { inject } from '@angular/core';

import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';

import { Router } from '@angular/router';

import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';

import { API_BASE_URL } from '../config/api.config';

export const authInterceptor: HttpInterceptorFn =
  (req, next) => {

    const authService = inject(AuthService);

    const router = inject(Router);

    const apiUrl = API_BASE_URL.replace(/\/+$/, '');

    const isApiRequest =
      req.url === apiUrl ||
      req.url.startsWith(`${apiUrl}/`);

    const isLoginRequest =
      req.url === `${apiUrl}/auth/login`;

    if (!isApiRequest || isLoginRequest) {
      return next(req);
    }

    const token = authService.getToken();

    const authenticatedRequest = token
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        })
      : req;

    return next(authenticatedRequest).pipe(

      catchError((error: HttpErrorResponse) => {

        if (error.status === 401) {

          if (token === authService.getToken()) {

            const returnUrl = router.url;

            authService.logout();

            router.navigate(['/login'], {
              queryParams: { returnUrl },
              replaceUrl: true
            });

          }

        } else if (error.status === 403) {

          router.navigate(['/access-denied']);

        }

        return throwError(() => error);

      })

    );

  };
